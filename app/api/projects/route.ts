import { NextResponse } from "next/server";
import { prisma } from "../../lib/prisma";

// Get all projects
export async function GET() {
  try {
    const projects = await prisma.project.findMany();
    return NextResponse.json(projects);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

// Add a project
export async function POST(request: Request) {
  try {
    const data = await request.json();

    const project = await prisma.project.create({
      data: {
        name: data.name,
        client: data.client,
        progress: Number(data.progress),
        status: data.status,
        deadline: data.deadline,
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to add project" },
      { status: 500 }
    );
  }
}

// Delete a project
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    await prisma.project.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ message: "Project deleted" });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 }
    );
  }
}

// Update a project
export async function PUT(request: Request) {
  try {
    const data = await request.json();

    const project = await prisma.project.update({
      where: { id: Number(data.id) },
      data: {
        progress: Number(data.progress),
        status: data.status,
      },
    });

    return NextResponse.json(project);
  } catch {
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
}