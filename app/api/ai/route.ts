import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { message, history = [] } = await request.json();

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is missing" },
        { status: 500 }
      );
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are FermenterFlow AI, an assistant for customised fermenter manufacturing projects. Help users with production planning, project delays, task coordination, progress tracking, manufacturing workflows and general project management. Give clear, practical and beginner-friendly answers. Do not invent project data."
            }]
          },
          contents: [
            ...history,
            {
              role: "user",
              parts: [{ text: message }]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error?.message || "AI request failed" },
        { status: response.status }
      );
    }

    const reply =
      data.candidates?.[0]?.content?.parts
        ?.map((part: { text?: string }) => part.text || "")
        .join("") || "Sorry, I couldn't generate a response.";

    return NextResponse.json({ reply });

  } catch {
    return NextResponse.json(
      { error: "Something went wrong with the AI assistant" },
      { status: 500 }
    );
  }
}