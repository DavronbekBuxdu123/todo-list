import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { message: "Royxatdan otmagan user!" },
        { status: 401 }
      );
    }
    const User = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!User) {
      await prisma.user.create({
        data: { id: userId },
      });
    }

    const body = await req.json();
    const { title, description, status, date, time } = body;

    const todo = await prisma.todo.create({
      data: {
        title,
        description,
        status,
        date,
        time,
        authorId: userId,
      },
    });

    return NextResponse.json(todo, { status: 201 });
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { message: "Royxatdan otmagan user!" },
        { status: 401 }
      );
    }
    const todos = await prisma.todo.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(todos);
  } catch (error) {
    return NextResponse.json(
      { message: "Interval server error" },
      { status: 500 }
    );
  }
}
export async function DELETE(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { message: "Royxatdan otmagan user!" },
        { status: 401 }
      );
    }
    const body = req.json();
    const { id } = await body;
    console.log(id);
    const deleted = await prisma.todo.deleteMany({
      where: { id: parseInt(id), authorId: userId },
    });
    return NextResponse.json(deleted, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: "Internal server error!" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { id, title, description, status, date, time } = await req.json();
    const updatedTodo = await prisma.todo.update({
      where: { id: Number(id) },
      data: { title, description, status, date, time },
    });
    return NextResponse.json(updatedTodo, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
