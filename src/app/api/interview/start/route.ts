import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { problemId, timeLimit = 1800, difficulty = "BEGINNER" } = await req.json()

  const problem = await prisma.problem.findUnique({ where: { id: problemId } })
  if (!problem) {
    return NextResponse.json({ error: "Problem not found" }, { status: 404 })
  }

  const interviewSession = await prisma.interviewSession.create({
    data: {
      userId: session.user.id,
      problemId,
      difficulty,
      timeLimit,
      status: "IN_PROGRESS",
    },
  })

  return NextResponse.json({
    sessionId: interviewSession.id,
    timeLimit: interviewSession.timeLimit,
    difficulty: interviewSession.difficulty,
    title: problem.title,
    description: problem.description,
  })
}
