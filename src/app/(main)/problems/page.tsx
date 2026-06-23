import { prisma } from "@/lib/db/prisma"
import Link from "next/link"

export const dynamic = "force-dynamic"

const difficultyColors: Record<string, string> = {
  EASY: "text-green-600 dark:text-green-400",
  MEDIUM: "text-yellow-600 dark:text-yellow-400",
  HARD: "text-red-600 dark:text-red-400",
}

export default async function ProblemsPage({
  searchParams,
}: {
  searchParams: Promise<{ difficulty?: string; topic?: string; q?: string }>
}) {
  const params = await searchParams
  const where: Record<string, unknown> = {}

  if (params.difficulty) {
    where.difficulty = params.difficulty.toUpperCase()
  }
  if (params.topic) {
    where.topics = { some: { name: params.topic } }
  }
  if (params.q) {
    where.title = { contains: params.q, mode: "insensitive" }
  }

  const [problems, topics] = await Promise.all([
    prisma.problem.findMany({
      where,
      include: { topics: true, _count: { select: { submissions: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.topic.findMany({ orderBy: { name: "asc" } }),
  ])

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Problems</h1>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        <form className="flex gap-2 flex-wrap items-center">
          <input
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Search problems..."
            className="px-3 py-1.5 text-sm rounded-lg border border-[var(--border)] bg-transparent focus:outline-none focus:ring-2 focus:ring-[var(--primary)] w-48"
          />
          <select
            name="difficulty"
            defaultValue={params.difficulty ?? ""}
            className="px-3 py-1.5 text-sm rounded-lg border border-[var(--border)] bg-transparent focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            <option value="">All Difficulties</option>
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </select>
          <select
            name="topic"
            defaultValue={params.topic ?? ""}
            className="px-3 py-1.5 text-sm rounded-lg border border-[var(--border)] bg-transparent focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            <option value="">All Topics</option>
            {topics.map((t) => (
              <option key={t.id} value={t.name}>{t.name}</option>
            ))}
          </select>
          <button type="submit" className="px-3 py-1.5 text-sm rounded-lg bg-[var(--primary)] text-white font-medium">
            Filter
          </button>
          <Link href="/generate" className="px-3 py-1.5 text-sm rounded-lg bg-orange-600 text-white font-medium hover:opacity-90 transition-opacity">
            + Generate
          </Link>
        </form>
      </div>

      <div className="rounded-lg border border-[var(--border)] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[var(--muted)]">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Title</th>
              <th className="text-left px-4 py-3 font-medium">Difficulty</th>
              <th className="text-left px-4 py-3 font-medium">Topics</th>
              <th className="text-right px-4 py-3 font-medium">Submissions</th>
            </tr>
          </thead>
          <tbody>
            {problems.map((p) => (
              <tr key={p.id} className="border-t border-[var(--border)] hover:bg-[var(--muted)] transition-colors">
                <td className="px-4 py-3">
                  <Link href={`/problems/${p.slug}`} className="font-medium hover:text-[var(--primary)] transition-colors">
                    {p.title}
                  </Link>
                </td>
                <td className={`px-4 py-3 font-medium ${difficultyColors[p.difficulty]}`}>
                  {p.difficulty}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 flex-wrap">
                    {p.topics.map((t) => (
                      <span key={t.id} className="px-2 py-0.5 text-xs rounded-full bg-[var(--accent)] text-[var(--primary)]">
                        {t.name}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-right text-[var(--muted-foreground)]">
                  {p._count.submissions}
                </td>
              </tr>
            ))}
            {problems.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-[var(--muted-foreground)]">
                  No problems found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
