import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { NextResponse } from "next/server"

export async function GET(req: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const url = new URL(req.url)
    const problemId = url.searchParams.get("problemId")

    const where: any = { userId: session.user.id }
    if (problemId) where.problemId = problemId

    const notes = await prisma.note.findMany({
      where,
      orderBy: { updatedAt: "desc" },
    })

    return NextResponse.json({ notes })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { title, content, problemId } = await req.json()
    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 })
    }

    const note = await prisma.note.create({
      data: {
        userId: session.user.id,
        title: title.trim(),
        content: content.trim(),
        problemId: problemId || null,
      },
    })

    return NextResponse.json({ note })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
