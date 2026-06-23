import { groq, FAST_MODEL } from "@/lib/ai/client"
import { safeParseJSON } from "@/lib/ai/utils"

const STUDY_PLAN_SYSTEM = `You are an expert coding interview coach. Create a 4-week study plan for someone weak at [topics]. Return JSON with 4 weeks of study plans.`

export async function POST(request: Request) {
  try {
    const { weakTopics } = await request.json()

    if (!Array.isArray(weakTopics) || weakTopics.length === 0) {
      return Response.json(
        { error: "weakTopics must be a non-empty array of strings" },
        { status: 400 }
      )
    }

    const topicsStr = weakTopics.join(", ")
    const prompt = `Create a 4-week study plan for someone weak at these topics: ${topicsStr}. 
Each week should have a focus area, an array of 4-6 practice problem titles, and practical tips.
Return valid JSON with keys: week1, week2, week3, week4. Each week object: { focus: string, problems: string[], tips: string }`

    const completion = await groq.chat.completions.create({
      model: FAST_MODEL,
      messages: [
        { role: "system", content: STUDY_PLAN_SYSTEM },
        { role: "user", content: prompt },
      ],
      temperature: 0.5,
      max_tokens: 3000,
    })

    const content = completion.choices[0]?.message?.content
    if (!content) throw new Error("No response from Groq")

    const raw = safeParseJSON<{
      week1: { focus: string; problems: string[]; tips: string }
      week2: { focus: string; problems: string[]; tips: string }
      week3: { focus: string; problems: string[]; tips: string }
      week4: { focus: string; problems: string[]; tips: string }
    }>(content)

    if (!raw) throw new Error("Failed to parse study plan")

    const plan = {
      week1: { focus: raw.week1.focus, problems: raw.week1.problems, tips: raw.week1.tips },
      week2: { focus: raw.week2.focus, problems: raw.week2.problems, tips: raw.week2.tips },
      week3: { focus: raw.week3.focus, problems: raw.week3.problems, tips: raw.week3.tips },
      week4: { focus: raw.week4.focus, problems: raw.week4.problems, tips: raw.week4.tips },
    }

    return Response.json({ plan })
  } catch (error) {
    return Response.json(
      {
        error: String(error),
        plan: {
          week1: { focus: "Foundations", problems: ["Review basics"], tips: "Start with fundamentals." },
          week2: { focus: "Core Concepts", problems: ["Practice medium problems"], tips: "Focus on understanding patterns." },
          week3: { focus: "Advanced Topics", problems: ["Tackle hard problems"], tips: "Time yourself." },
          week4: { focus: "Final Review", problems: ["Mock interviews"], tips: "Review mistakes." },
        },
      },
      { status: 200 }
    )
  }
}
