import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { NextResponse } from "next/server"
import { PEER_QUESTIONS, getQuestionById } from "@/lib/peer/questions"

function generateShareCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let code = ""
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
    if (i === 2) code += "-"
  }
  return code
}

export async function POST(req: Request) {
  try {
    const userSession = await auth()
    if (!userSession?.user?.id) {
      return NextResponse.json({ error: "Not logged in. Please sign in first." }, { status: 401 })
    }

    const body = await req.json().catch(() => ({}))
    const problemId = body?.problemId
    const questionId = body?.questionId
    const customQuestion = body?.customQuestion

    let selectedQuestion
    if (customQuestion?.title?.trim()) {
      selectedQuestion = {
        id: "custom",
        title: customQuestion.title.trim(),
        description: customQuestion.description?.trim() || customQuestion.title.trim(),
        examples: customQuestion.examples || [],
      }
    } else if (questionId) {
      selectedQuestion = getQuestionById(questionId)
    } else {
      selectedQuestion = PEER_QUESTIONS[Math.floor(Math.random() * PEER_QUESTIONS.length)]
    }

    if (!selectedQuestion) {
      return NextResponse.json({ error: "Invalid question selected" }, { status: 400 })
    }

    let shareCode
    let attempts = 0
    while (attempts < 50) {
      shareCode = generateShareCode()
      const existing = await prisma.interviewSession.findUnique({ where: { shareCode } })
      if (!existing) break
      attempts++
    }
    if (attempts >= 50) {
      return NextResponse.json({ error: "Failed to generate unique room code. Try again." }, { status: 500 })
    }

    const session = await prisma.interviewSession.create({
      data: {
        userId: userSession.user.id,
        problemId: problemId || undefined,
        type: "PEER",
        timeLimit: 1800,
        shareCode,
        peerQuestion: JSON.stringify(selectedQuestion),
      },
    })

    return NextResponse.json({ sessionId: session.id, shareCode, question: selectedQuestion })
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Failed to create room" }, { status: 500 })
  }
}
