import { groq, FAST_MODEL } from "@/lib/ai/client"
import { hintSchema } from "@/lib/ai/schemas"
import { HINT_SYSTEM } from "@/lib/ai/prompts"
import { safeParseJSON } from "@/lib/ai/utils"

export async function POST(request: Request) {
  try {
    const { code, language, problemTitle, problemDescription, level } = await request.json()

    const prompt = `Problem: ${problemTitle}\nDescription: ${problemDescription}\n\nCurrent solution (${language}):\n${code}\n\nProvide hint level ${level} (1=gentle, 2=moderate, 3=strong). Return valid JSON with "hint" (string) and "level" (number) fields.`

    const completion = await groq.chat.completions.create({
      model: FAST_MODEL,
      messages: [
        { role: "system", content: HINT_SYSTEM },
        { role: "user", content: prompt },
      ],
      temperature: 0.5,
      max_tokens: 1000,
    })

    const content = completion.choices[0]?.message?.content
    if (!content) throw new Error("No response from Groq")

    const result = hintSchema.parse(safeParseJSON(content) || {})
    return Response.json(result)
  } catch (error) {
    return Response.json({ error: String(error) }, { status: 500 })
  }
}
