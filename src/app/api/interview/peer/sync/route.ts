import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const userSession = await auth()
  if (!userSession?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { sessionId, code, isPlayer2 } = await req.json()

  const session = await prisma.interviewSession.findUnique({ where: { id: sessionId } })
  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 })
  }

  if (session.userId !== userSession.user.id && session.player2Id !== userSession.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const data: any = {}
  if (isPlayer2) {
    data.player2Code = code
  } else {
    data.timeline = code // reuse timeline field for player 1's live code
  }

  await prisma.interviewSession.update({ where: { id: sessionId }, data })

  const updated = await prisma.interviewSession.findUnique({
    where: { id: sessionId },
    select: { timeline: true, player2Code: true },
  })

  return NextResponse.json({
    player1Code: updated?.timeline || "",
    player2Code: updated?.player2Code || "",
  })
}
