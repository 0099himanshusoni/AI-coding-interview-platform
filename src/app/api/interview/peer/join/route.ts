import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const userSession = await auth()
    if (!userSession?.user?.id) {
      return NextResponse.json({ error: "Not logged in. Please sign in first." }, { status: 401 })
    }

    const { shareCode } = await req.json()

    const session = await prisma.interviewSession.findUnique({
      where: { shareCode },
      include: { problem: true },
    })

    if (!session) {
      return NextResponse.json({ error: "Room not found — check the share code" }, { status: 404 })
    }

    if (session.userId === userSession.user.id) {
      return NextResponse.json({ error: "You cannot join your own room" }, { status: 400 })
    }

    if (session.player2Id) {
      return NextResponse.json({ error: "Room is full" }, { status: 400 })
    }

    await prisma.interviewSession.update({
      where: { id: session.id },
      data: { player2Id: userSession.user.id, player2User: userSession.user.name || "Player 2" },
    })

    const question = session.peerQuestion ? JSON.parse(session.peerQuestion) : null

    return NextResponse.json({ sessionId: session.id, problem: session.problem, question })
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Failed to join room" }, { status: 500 })
  }
}
