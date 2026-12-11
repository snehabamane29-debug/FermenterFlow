"use client";

import { useState } from "react";

type Message = {
  role: "user" | "model";
  text: string;
};

export default function Assistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage() {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    const updated = [...messages, { role: "user" as const, text: userMessage }];

    setMessages(updated);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          history: messages.map((m) => ({
            role: m.role,
            parts: [{ text: m.text }]
          }))
        })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setMessages([
        ...updated,
        { role: "model", text: data.reply }
      ]);
    } catch (error) {
      setMessages([
        ...updated,
        {
          role: "model",
          text: error instanceof Error ? error.message : "Something went wrong."
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      maxWidth: "850px",
      margin: "40px auto",
      padding: "20px",
      fontFamily: "Arial"
    }}>
      <h1 style={{ fontSize: "30px", fontWeight: "bold" }}>
        FermenterFlow AI Assistant
      </h1>

      <p style={{ color: "#777", marginTop: "10px" }}>
        Your AI partner for manufacturing project management.
      </p>

      <div style={{
        marginTop: "25px",
        height: "450px",
        overflowY: "auto",
        border: "1px solid #ddd",
        borderRadius: "12px",
        padding: "20px"
      }}>
        {messages.length === 0 && (
          <p style={{ color: "#888" }}>
            Ask me about production planning, project delays or manufacturing.
          </p>
        )}

        {messages.map((msg, index) => (
          <div key={index} style={{
            padding: "12px",
            marginBottom: "12px",
            borderRadius: "10px",
            background: msg.role === "user" ? "#e0edff" : "#f1f1f1",
            whiteSpace: "pre-wrap"
          }}>
            <strong>{msg.role === "user" ? "You" : "FermenterFlow AI"}</strong>
            <p style={{ marginTop: "8px" }}>{msg.text}</p>
          </div>
        ))}

        {loading && <p>AI is thinking...</p>}
      </div>

      <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") sendMessage();
          }}
          placeholder="Ask your manufacturing question..."
          style={{
            flex: 1,
            padding: "14px",
            border: "1px solid #ccc",
            borderRadius: "8px"
          }}
        />

        <button
          onClick={sendMessage}
          disabled={loading}
          style={{
            padding: "14px 22px",
            background: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer"
          }}
        >
          Send
        </button>
      </div>
    </main>
  );
}