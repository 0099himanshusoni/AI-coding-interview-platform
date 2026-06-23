import { auth } from "@/lib/auth"
import { groq, FAST_MODEL } from "@/lib/ai/client"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const userSession = await auth()
  if (!userSession?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { messages, code, language, problemTitle, problemDescription } = await req.json()

  const systemPrompt = `You are a technical interviewer at a top tech company. 
The problem is: "${problemTitle}" - ${problemDescription}

The candidate is working in ${language}. Here is their current code:
\`\`\`${language}
${code}
\`\`\`

Rules:
- Be supportive but rigorous. Ask one question at a time.
- If the code has clear bugs, gently point them out.
- If the code looks complete, ask about edge cases or complexity.
- First try to guide the candidate with hints. If they explicitly ask for the full solution, provide it.
- If the candidate asks for the full code directly, write the complete working solution.
- Keep responses concise (2-4 sentences) unless writing code.`

  try {
    const completion = await groq.chat.completions.create({
      model: FAST_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m: any) => ({ role: m.role, content: m.content })),
      ],
      temperature: 0.7,
      max_tokens: 1500,
    })

    const reply = completion.choices[0]?.message?.content || "I'm thinking... Let me review your code."

    return NextResponse.json({
      message: reply,
      role: "assistant",
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: "AI interview service unavailable. Set GROQ_API_KEY to enable." },
      { status: 503 }
    )
  }
}
