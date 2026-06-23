import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const submissions = await prisma.submission.findMany({
      where: { userId: session.user.id },
      include: { problem: { include: { topics: true } } },
    })

    const topicStats: Record<string, { total: number; passed: number }> = {}

    for (const sub of submissions) {
      for (const topic of sub.problem.topics) {
        if (!topicStats[topic.name]) topicStats[topic.name] = { total: 0, passed: 0 }
        topicStats[topic.name].total++
        if (sub.status === "ACCEPTED") topicStats[topic.name].passed++
      }
    }

    const weakTopics = Object.entries(topicStats)
      .map(([name, stats]) => ({
        name,
        passRate: stats.total > 0 ? stats.passed / stats.total : 0,
        total: stats.total,
        passed: stats.passed,
      }))
      .filter((t) => t.passRate < 0.7)
      .sort((a, b) => a.passRate - b.passRate)
      .map((t) => t.name)

    return NextResponse.json({ weakTopics, allTopics: topicStats })
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
