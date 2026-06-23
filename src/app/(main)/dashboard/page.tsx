import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { redirect } from "next/navigation"
import { Suspense } from "react"
import DashboardClient from "./DashboardClient"

export const dynamic = "force-dynamic"

async function getStreakDays(dates: Date[]) {
  const uniqueDates = [...new Set(dates.map(d => d.toISOString().split("T")[0]))].sort().reverse()
  if (uniqueDates.length === 0) return 0
  const today = new Date().toISOString().split("T")[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0]
  if (uniqueDates[0] !== today && uniqueDates[0] !== yesterday) return 0
  let streak = 1
  for (let i = 1; i < uniqueDates.length; i++) {
    const prev = new Date(uniqueDates[i - 1])
    const curr = new Date(uniqueDates[i])
    const diff = (prev.getTime() - curr.getTime()) / 86400000
    if (Math.round(diff) === 1) streak++
    else break
  }
  return streak
}

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const [acceptedSubmissions, recentSubmissions, achievements, sessionsWithFeedback, totalSubmissions] =
    await Promise.all([
      prisma.submission.findMany({
        where: { userId: session.user.id, status: "ACCEPTED" },
        include: { problem: { include: { topics: true } } },
      }),
      prisma.submission.findMany({
        where: { userId: session.user.id },
        include: { problem: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.achievement.findMany({ where: { userId: session.user.id } }),
      prisma.interviewSession.findMany({
        where: { userId: session.user.id, feedback: { isNot: null } },
        include: { feedback: true },
      }),
      prisma.submission.count({ where: { userId: session.user.id } }),
    ])

  const uniqueProblems = new Map<string, { title: string; difficulty: string; topics: string[] }>()
  for (const s of acceptedSubmissions) {
    if (!uniqueProblems.has(s.problemId)) {
      uniqueProblems.set(s.problemId, {
        title: s.problem.title,
        difficulty: s.problem.difficulty,
        topics: s.problem.topics.map((t) => t.name),
      })
    }
  }

  const totalSolved = uniqueProblems.size
  const difficultyCounts = { EASY: 0, MEDIUM: 0, HARD: 0 }
  const allTopics = new Set<string>()
  for (const p of uniqueProblems.values()) {
    difficultyCounts[p.difficulty as keyof typeof difficultyCounts]++
    p.topics.forEach((t) => allTopics.add(t))
  }

  const streak = await getStreakDays(acceptedSubmissions.map((s) => s.createdAt))

  const scores = sessionsWithFeedback
    .map((s) => s.feedback?.overallScore)
    .filter((s): s is number => s !== null && s !== undefined)
  const avgScore = scores.length > 0
    ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
    : null

  const maxCount = Math.max(...Object.values(difficultyCounts), 1)
  const difficultyColors: Record<string, string> = {
    EASY: "#22c55e",
    MEDIUM: "#eab308",
    HARD: "#ef4444",
  }

  const acceptanceRate = totalSubmissions > 0 ? Math.round((acceptedSubmissions.length / totalSubmissions) * 100) : 0

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Problems Solved" value={totalSolved} />
        <StatCard
          label="Avg Interview Score"
          value={avgScore !== null ? `${avgScore}/10` : "—"}
        />
        <StatCard label="Day Streak" value={`${streak} day${streak !== 1 ? "s" : ""}`} />
        <StatCard label="Acceptance Rate" value={`${acceptanceRate}%`} />
      </div>

      {/* Bar Chart + Topics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Difficulty Bar Chart */}
        <div className="rounded-xl border border-[var(--border)] p-5">
          <h2 className="text-base font-semibold mb-4">Solved by Difficulty</h2>
          <div className="space-y-4">
            {(["EASY", "MEDIUM", "HARD"] as const).map((key) => {
              const count = difficultyCounts[key]
              const pct = maxCount > 0 ? (count / maxCount) * 100 : 0
              return (
                <div key={key}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{key.charAt(0) + key.slice(1).toLowerCase()}</span>
                    <span className="font-semibold">{count}</span>
                  </div>
                  <div className="h-3 rounded-full bg-[var(--muted)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: difficultyColors[key] }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Topics Mastered */}
        <div className="rounded-xl border border-[var(--border)] p-5">
          <h2 className="text-base font-semibold mb-4">Topics Mastered</h2>
          {allTopics.size > 0 ? (
            <div className="flex flex-wrap gap-2">
              {[...allTopics].sort().map((topic) => (
                <span
                  key={topic}
                  className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-[var(--primary)/0.1] text-[var(--primary)] border border-[var(--primary)/0.2]"
                >
                  {topic}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--muted-foreground)]">
              Solve problems to master topics.
            </p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <QuickActionButton href="/problems" label="Practice Now" variant="primary" />
        <QuickActionButton href="/generate" label="Generate Problem" variant="secondary" />
        <QuickActionButton href="/interview" label="Start Interview" variant="outline" />
      </div>

      {/* Recent Submissions */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Recent Submissions</h2>
        <div className="rounded-lg border border-[var(--border)] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[var(--muted)]">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Problem</th>
                <th className="text-left px-4 py-3 font-medium w-28">Difficulty</th>
                <th className="text-left px-4 py-3 font-medium w-28">Status</th>
                <th className="text-right px-4 py-3 font-medium w-32">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentSubmissions.map((s) => (
                <tr key={s.id} className="border-t border-[var(--border)] hover:bg-[var(--muted)/0.5]">
                  <td className="px-4 py-3 font-medium">{s.problem.title}</td>
                  <td className="px-4 py-3">
                    <DifficultyBadge difficulty={s.problem.difficulty} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-4 py-3 text-right text-[var(--muted-foreground)] whitespace-nowrap">
                    {s.createdAt.toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {recentSubmissions.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-[var(--muted-foreground)]">
                    No submissions yet. Start solving problems!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Achievements */}
      {achievements.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">Achievements</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {achievements.map((a) => (
              <div
                key={a.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--muted)] p-4 text-center"
              >
                <p className="text-sm font-semibold">{a.title}</p>
                <p className="text-xs text-[var(--muted-foreground)] mt-1">{a.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Study Plan */}
      <Suspense fallback={null}>
        <DashboardClient />
      </Suspense>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--muted)]">
      <p className="text-xs uppercase tracking-wider text-[var(--muted-foreground)]">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  )
}

function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const colors: Record<string, string> = {
    EASY: "text-green-600 bg-green-100 dark:bg-green-950",
    MEDIUM: "text-yellow-600 bg-yellow-100 dark:bg-yellow-950",
    HARD: "text-red-600 bg-red-100 dark:bg-red-950",
  }
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${colors[difficulty] || ""}`}>
      {difficulty}
    </span>
  )
}

function StatusBadge({ status }: { status: string }) {
  const ok = status === "ACCEPTED"
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
        ok
          ? "text-green-600 bg-green-100 dark:bg-green-950"
          : "text-red-600 bg-red-100 dark:bg-red-950"
      }`}
    >
      {ok ? "Accepted" : status.replace(/_/g, " ")}
    </span>
  )
}

function QuickActionButton({
  href,
  label,
  variant,
}: {
  href: string
  label: string
  variant: "primary" | "secondary" | "outline"
}) {
  const base = "inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-colors"
  const styles: Record<string, string> = {
    primary: "bg-[var(--primary)] text-white hover:opacity-90",
    secondary: "bg-[var(--muted)] text-[var(--foreground)] hover:bg-[var(--border)]",
    outline: "border border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--muted)]",
  }
  return (
    <a href={href} className={`${base} ${styles[variant]}`}>
      {label}
    </a>
  )
}
