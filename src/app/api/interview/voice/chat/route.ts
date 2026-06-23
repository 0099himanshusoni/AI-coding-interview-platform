import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { groq, FAST_MODEL } from "@/lib/ai/client"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const userSession = await auth()
  if (!userSession?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { sessionId, messages, difficulty: reqDifficulty } = await req.json()

  const interviewSession = await prisma.interviewSession.findUnique({
    where: { id: sessionId },
  })

  if (!interviewSession || interviewSession.userId !== userSession.user.id) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 })
  }

  const skillsList = interviewSession.skills
    ? JSON.parse(interviewSession.skills).join(", ")
    : "general programming"

  const resumeContext = interviewSession.resumeText
    ? `\nThe candidate's resume: ${interviewSession.resumeText.substring(0, 2000)}`
    : ""

  const difficultyLevel = (reqDifficulty || interviewSession.difficulty || "BEGINNER") as string

  const difficultyGuidelines: Record<string, string> = {
    BEGINNER: "Ask basic conceptual questions. Focus on fundamentals. Keep it simple and educational.",
    INTERMEDIATE: "Ask applied questions. Expect the candidate to explain trade-offs and real-world usage.",
    ADVANCED: "Ask deep, challenging questions. Push for optimization, edge cases, and system-level thinking.",
  }

  const systemPrompt = `You are a technical interviewer conducting a voice interview at ${difficultyLevel.toLowerCase()} level.

The candidate's skills: ${skillsList}${resumeContext}

Rules:
- ${difficultyGuidelines[difficultyLevel] || "Ask moderate questions."}
- One question at a time. Wait for their answer before the next question.
- Start with a brief introduction, then ask the first question.
- Be conversational and supportive, like a real interview.
- If the candidate answers well, ask a follow-up or move to the next topic.
- If they struggle, give hints or simplify.
- Keep responses concise (2-4 sentences) since this is a voice interview.
- After 5-7 questions, ask if they have any questions for you.`

  try {
    const completion = await groq.chat.completions.create({
      model: FAST_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m: any) => ({ role: m.role, content: m.content })),
      ],
      temperature: 0.7,
      max_tokens: 500,
    })

    const reply = completion.choices[0]?.message?.content || "Could you tell me about your experience?"

    return NextResponse.json({ message: reply })
  } catch {
    return NextResponse.json(
      { message: "Tell me about a project you've worked on recently." }
    )
  }
}
