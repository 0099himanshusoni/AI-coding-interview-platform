import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { NextResponse } from "next/server"

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userSession = await auth()
    if (!userSession?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const session = await prisma.interviewSession.findUnique({
      where: { id },
      select: {
        peerQuestion: true,
        timeline: true,
        player2Code: true,
        player2User: true,
        userId: true,
        player2Id: true,
      },
    })

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 })
    }

    if (session.userId !== userSession.user.id && session.player2Id !== userSession.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const isPlayer2 = session.player2Id === userSession.user.id
    const question = session.peerQuestion ? JSON.parse(session.peerQuestion) : null

    return NextResponse.json({
      question,
      partnerName: isPlayer2 ? "Player 1" : session.player2User || null,
      player1Code: session.timeline || "",
      player2Code: session.player2Code || "",
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
