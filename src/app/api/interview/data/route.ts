import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET() {
  const userSession = await auth()
  if (!userSession?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const [problems, pastSessions] = await Promise.all([
    prisma.problem.findMany({
      select: { id: true, title: true, slug: true, difficulty: true },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.interviewSession.findMany({
      where: { userId: userSession.user.id, status: "COMPLETED" },
      select: {
        id: true,
        type: true,
        status: true,
        startedAt: true,
        problem: { select: { title: true } },
      },
      orderBy: { startedAt: "desc" },
      take: 10,
    }),
  ])

  return NextResponse.json({
    problems: problems.map((p) => ({
      ...p,
      difficulty: p.difficulty as string,
    })),
    pastSessions: pastSessions.map((s) => ({
      ...s,
      startedAt: s.startedAt.toISOString(),
    })),
  })
}
