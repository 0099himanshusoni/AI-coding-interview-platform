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

  const { sessionId, messages, code, language, problemTitle, problemDescription, forcedNext, difficulty: reqDifficulty, problem: currentProblem } = await req.json()

  const interviewSession = await prisma.interviewSession.findUnique({
    where: { id: sessionId },
  })

  if (!interviewSession || interviewSession.userId !== userSession.user.id) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 })
  }

  const skillsList = interviewSession.skills
    ? JSON.parse(interviewSession.skills).join(", ")
    : "general programming"

  const difficultyLevel = (reqDifficulty || interviewSession.difficulty || "INTERMEDIATE") as string
  const difficultyGuidelines: Record<string, string> = {
    BEGINNER: "Ask basic conceptual questions. Focus on fundamentals. Keep coding tasks simple (e.g., reverse a string, find max in array).",
    INTERMEDIATE: "Ask applied questions with trade-offs. Coding tasks should be medium difficulty (e.g., two-sum, valid parentheses).",
    ADVANCED: "Ask deep, challenging questions. Coding tasks should be hard (e.g., LRU cache, merge K sorted lists). Push for optimization.",
  }

  const lastMsg = messages[messages.length - 1]
  const isUserResponse = lastMsg?.role === "user"
  const isTimeout = forcedNext === true

  const codingKeywords = ["code", "implement", "write a function", "solve", "algorithm", "data structure", "complexity"]
  const isCodingQuestion = codingKeywords.some(k => (lastMsg?.content || "").toLowerCase().includes(k))
  const wasLastPhaseCoding = currentProblem || (isCodingQuestion && isTimeout)

  const conversationCount = messages.filter((m: { role: string }) => m.role === "user").length

  let systemPrompt: string

  if (messages.length <= 1) {
    systemPrompt = `You are a technical interviewer conducting a hybrid voice + coding interview at ${difficultyLevel.toLowerCase()} level.

The candidate's skills: ${skillsList}
Topic: ${problemTitle || "arrays"}

Rules:
- ${difficultyGuidelines[difficultyLevel] || "Ask moderate questions."}
- This is the FIRST message. Generate a welcoming intro AND a concrete coding problem for the candidate.
- Return valid JSON with two fields:
  1. "message": a friendly 2-3 sentence intro + first theory question about the topic
  2. "problem": an object with "title" (string), "description" (string), and "examples" (array of {input, output}) for a ${difficultyLevel.toLowerCase()} level coding problem related to this topic

Example response format:
{"message": "Welcome! Let's start...", "problem": {"title": "Two Sum", "description": "Given an array...", "examples": [{"input": "[1,2,3], target=5", "output": "[1,2]"}]}}

Return valid JSON only.`
  } else {
    let questionType = ""
    if (isTimeout && wasLastPhaseCoding) {
      questionType = "The candidate didn't respond during a coding phase. First provide a brief 2-3 sentence code review of their current code (what's good, what could improve, edge cases). Then ask a follow-up theory question."
    } else if (isTimeout) {
      questionType = "The candidate didn't respond in time. Move to the next topic naturally."
    } else if (isUserResponse && isCodingQuestion) {
      questionType = "The candidate responded to a coding question. Evaluate their answer briefly, then ask a follow-up theory question to test depth."
    } else if (isUserResponse) {
      questionType = "The candidate answered a theory question. Acknowledge briefly, then ask a CODING question where they must write code. Use the topic provided."
    } else {
      questionType = "Alternate between theory and coding questions. If the last question was theory, ask a coding question. If it was coding, ask a theory question."
    }

    if (conversationCount >= 6) {
      questionType += " You've asked enough questions. Ask the candidate if they'd like to wrap up, then end the interview."
    }

    const problemContext = currentProblem
      ? `\nCurrent problem: "${currentProblem.title}"\nDescription: ${currentProblem.description}\n`
      : ""

    systemPrompt = `You are a technical interviewer conducting a hybrid voice + coding interview at ${difficultyLevel.toLowerCase()} level.

The candidate's skills: ${skillsList}
Topic: ${problemTitle || "arrays"}${problemContext}

Rules:
- ${difficultyGuidelines[difficultyLevel] || "Ask moderate questions."}
- Alternate between THEORY questions and CODING questions.
- When asking coding questions, tell them to write the code in the editor.
- Keep each response to 2-4 sentences (voice-friendly).
- Be conversational and supportive.

Current context:
${questionType}

The candidate's current code (${language}):
\`\`\`${language}
${code || "No code yet"}
\`\`\`

Previous conversation:
${messages.slice(-4).map((m: any) => `${m.role === "user" ? "Candidate" : "Interviewer"}: ${m.content.substring(0, 200)}`).join("\n")}

Return a JSON object with a "message" field containing your response. If asking a coding question, also include "isCodingQuestion": true.`
  }

  const userContent = messages.length <= 1
    ? `Start the ${difficultyLevel.toLowerCase()} level hybrid interview on ${problemTitle || "arrays"}. Generate welcome message and a concrete problem.`
    : isTimeout
      ? "The candidate didn't respond. Move to the next question."
      : "Continue the interview. Ask the appropriate next question."

  try {
    const completion = await groq.chat.completions.create({
      model: FAST_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
      temperature: 0.7,
      max_tokens: 800,
    })

    const raw = completion.choices[0]?.message?.content || "{}"
    let parsed: any
    parsed = safeParseJSON(raw) || { message: raw }

    const reply = parsed.message || raw
    const isCoding = parsed.isCodingQuestion === true ||
      reply.toLowerCase().includes("code") ||
      reply.toLowerCase().includes("implement") ||
      reply.toLowerCase().includes("write")

    return NextResponse.json({
      message: reply,
      isCodingQuestion: isCoding,
      problem: parsed.problem || null,
    })
  } catch {
    return NextResponse.json(
      { message: "Let's move to a different topic. What do you know about time complexity?", isCodingQuestion: false, problem: null }
    )
  }
}
