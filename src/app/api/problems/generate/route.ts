import { groq, QUALITY_MODEL } from "@/lib/ai/client"
import { prisma } from "@/lib/db/prisma"
import { safeParseJSON } from "@/lib/ai/utils"
import { z } from "zod"

const generatedProblemSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().min(1),
  difficulty: z.string(),
  examples: z.array(z.object({ input: z.string(), output: z.string(), explanation: z.string().optional() })).min(1),
  constraints: z.array(z.string()).default([]),
  starterCode: z.string().default(""),
  topics: z.array(z.string()).min(1),
})

export async function POST(request: Request) {
  try {
    const { topic, difficulty } = await request.json()
    if (!topic) return Response.json({ error: "Topic is required" }, { status: 400 })

    const prompt = `Generate a LeetCode-style coding problem about "${topic}" at ${difficulty || "MEDIUM"} difficulty. It must be a real, solvable problem.

Respond with ONLY valid JSON, no markdown, no code fences, no extra text — just raw JSON:

{
  "title": "Problem title (max 60 chars)",
  "slug": "url-friendly-kebab-case",
  "description": "Detailed problem description including background, goal, input/output format, and edge cases",
  "difficulty": "${difficulty || "MEDIUM"}",
  "examples": [
    { "input": "nums = [2,7,11,15], target = 9", "output": "[0,1]", "explanation": "Because nums[0] + nums[1] == 9" }
  ],
  "constraints": ["2 <= nums.length <= 10^4", "-10^9 <= nums[i] <= 10^9"],
  "starterCode": "function solve(nums, target) {\\n  // Write your code here\\n}",
  "topics": ["${topic}", "algorithms"]
}

Rules:
- At least 3 examples with realistic-looking inputs/outputs
- The slug must be unique — use a specific descriptive kebab-case name (e.g., "kth-largest-element-in-stream" not just "kth-largest")
- Constraints must be specific with ranges and types
- Description must be 3-5 paragraphs covering the problem thoroughly
- starterCode should be a function signature matching the examples`

    const completion = await groq.chat.completions.create({
      model: QUALITY_MODEL,
      messages: [
        { role: "system", content: "You are an expert competitive programmer. You output ONLY valid JSON — no markdown, no code fences, no extra text." },
        { role: "user", content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 4000,
    })

    const content = completion.choices[0]?.message?.content
    if (!content) throw new Error("No response from Groq")

    const raw = safeParseJSON(content)
    if (!raw) throw new Error("AI returned invalid JSON")
    const parsed = generatedProblemSchema.parse(raw)

    let slug = parsed.slug.toLowerCase().replace(/[^a-z0-9-]/g, "")
    if (!slug) slug = `problem-${Date.now().toString(36)}`
    const existing = await prisma.problem.findUnique({ where: { slug } })
    if (existing) {
      slug = `${slug}-${Date.now().toString(36)}`
    }

    const topics = await Promise.all(
      parsed.topics.map((name: string) =>
        prisma.topic.upsert({ where: { name }, update: {}, create: { name } })
      )
    )

    const problem = await prisma.problem.create({
      data: {
        title: parsed.title,
        slug,
        difficulty: (["EASY", "MEDIUM", "HARD"].includes(parsed.difficulty) ? parsed.difficulty : "MEDIUM") as any,
        description: parsed.description,
        constraints: JSON.stringify(parsed.constraints || []),
        starterCode: parsed.starterCode || "",
        examples: {
          create: (parsed.examples || []).map((ex) => ({
            input: ex.input,
            output: ex.output,
            explanation: ex.explanation || null,
          })),
        },
        topics: {
          connect: topics.map((t) => ({ id: t.id })),
        },
      },
      include: { examples: true, topics: true },
    })

    return Response.json({ problem })
  } catch (error) {
    return Response.json({ error: String(error) }, { status: 500 })
  }
}
