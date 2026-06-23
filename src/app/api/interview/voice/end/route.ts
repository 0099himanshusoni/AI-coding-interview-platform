import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { groq, FAST_MODEL } from "@/lib/ai/client"
import { safeParseJSON } from "@/lib/ai/utils"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const userSession = await auth()
  if (!userSession?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { sessionId, messages } = await req.json()

  const interviewSession = await prisma.interviewSession.findUnique({
    where: { id: sessionId },
  })

  if (!interviewSession || interviewSession.userId !== userSession.user.id) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 })
  }

  const conversationLog = messages
    .map((m: any) => `${m.role === "user" ? "Candidate" : "Interviewer"}: ${m.content}`)
    .join("\n")

  const systemPrompt = `Evaluate this interview conversation and return a JSON object with:
- overallScore (0-100)
- communication (0-100)
- technicalSkills (0-100)
- strengths (array of strings)
- improvements (array of strings)
- notes (paragraph summarizing performance)

Conversation:
${conversationLog}

Return valid JSON only.`

  type VoiceFeedback = {
    overallScore: number
    communication: number
    technicalSkills: number
    strengths: string[]
    improvements: string[]
    notes: string
  }

  let feedback: VoiceFeedback
  try {
    const completion = await groq.chat.completions.create({
      model: FAST_MODEL,
      messages: [{ role: "system", content: systemPrompt }],
      temperature: 0.3,
      max_tokens: 1000,
    })

    const raw = completion.choices[0]?.message?.content || "{}"
    feedback = safeParseJSON<VoiceFeedback>(raw) || {} as VoiceFeedback
    feedback.overallScore ??= 70
    feedback.communication ??= 70
    feedback.technicalSkills ??= 70
    feedback.strengths ??= []
    feedback.improvements ??= []
    feedback.notes ??= ""
  } catch {
    feedback = {
      overallScore: 70,
      communication: 70,
      technicalSkills: 70,
      strengths: ["Attempted the interview"],
      improvements: ["Practice more technical questions"],
      notes: "Interview completed.",
    }
  }

  await prisma.interviewFeedback.create({
    data: {
      sessionId,
      overallScore: feedback.overallScore,
      communication: feedback.communication,
      problemSolving: feedback.technicalSkills,
      notes: feedback.notes,
    },
  })

  await prisma.interviewSession.update({
    where: { id: sessionId },
    data: { status: "COMPLETED", endedAt: new Date() },
  })

  return NextResponse.json(feedback)
}
