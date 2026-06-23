import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { groq, FAST_MODEL } from "@/lib/ai/client"
import { interviewFeedbackSchema } from "@/lib/ai/schemas"
import { safeParseJSON } from "@/lib/ai/utils"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const userSession = await auth()
  if (!userSession?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { sessionId, code, language, messages, timeline } = await req.json()

  const interviewSession = await prisma.interviewSession.findUnique({
    where: { id: sessionId },
    include: { problem: true },
  })

  if (!interviewSession || interviewSession.userId !== userSession.user.id) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 })
  }

  const conversationLog = messages
    .map((m: any) => `${m.role === "user" ? "Candidate" : "Interviewer"}: ${m.content}`)
    .join("\n")

  const systemPrompt = `You are an expert technical interviewer evaluating a candidate's performance.

Problem: "${interviewSession.problem?.title ?? 'Unknown'}"
Description: ${interviewSession.problem?.description ?? ''}

The candidate's final code (${language}):
\`\`\`${language}
${code}
\`\`\`

Interview conversation:
${conversationLog}

Evaluate the candidate and return valid JSON with:
- overallScore (0-100), communication (0-100), problemSolving (0-100), codeQuality (0-100)
- strengths (string array), improvements (string array), notes (string)`

  let feedback
  try {
    const completion = await groq.chat.completions.create({
      model: FAST_MODEL,
      messages: [{ role: "system", content: systemPrompt }],
      temperature: 0.3,
      max_tokens: 1000,
    })

    const raw = completion.choices[0]?.message?.content || "{}"
    feedback = interviewFeedbackSchema.parse(safeParseJSON(raw) || {})
  } catch {
    feedback = {
      overallScore: 70,
      communication: 70,
      problemSolving: 70,
      codeQuality: 70,
      strengths: ["Attempted the problem"],
      improvements: ["Review algorithm design patterns"],
      notes: "AI evaluation unavailable. Manual review recommended.",
    }
  }

  await prisma.interviewFeedback.create({
    data: {
      sessionId,
      overallScore: feedback.overallScore,
      communication: feedback.communication,
      problemSolving: feedback.problemSolving,
      codeQuality: feedback.codeQuality,
      notes: feedback.notes,
    },
  })

  await prisma.interviewSession.update({
    where: { id: sessionId },
    data: {
      status: "COMPLETED",
      endedAt: new Date(),
      timeline: timeline ? JSON.stringify(timeline) : undefined,
    },
  })

  return NextResponse.json(feedback)
}
