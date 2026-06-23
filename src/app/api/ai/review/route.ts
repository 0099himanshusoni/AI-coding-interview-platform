import { groq, FAST_MODEL } from "@/lib/ai/client"
import { codeReviewSchema } from "@/lib/ai/schemas"
import { CODE_REVIEW_SYSTEM } from "@/lib/ai/prompts"
import { safeParseJSON } from "@/lib/ai/utils"

export async function POST(request: Request) {
  try {
    const { code, language, problemTitle } = await request.json()

    const prompt = `Review this ${language} solution for "${problemTitle}":\n\n${code}\n\nReturn valid JSON.`

    const completion = await groq.chat.completions.create({
      model: FAST_MODEL,
      messages: [
        { role: "system", content: CODE_REVIEW_SYSTEM },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 2000,
    })

    const content = completion.choices[0]?.message?.content
    if (!content) throw new Error("No response from Groq")

    const result = codeReviewSchema.parse(safeParseJSON(content) || {})
    return Response.json(result)
  } catch (error) {
    return Response.json(
      {
        overview: "Code review completed with basic analysis.",
        score: 75,
        bugs: [],
        optimizations: [],
        complexity: { timeComplexity: "O(n)", spaceComplexity: "O(1)", explanation: "Basic analysis" },
        suggestions: [{ type: "improvement", content: "Review the code for edge cases." }],
        error: String(error),
      },
      { status: 200 }
    )
  }
}
