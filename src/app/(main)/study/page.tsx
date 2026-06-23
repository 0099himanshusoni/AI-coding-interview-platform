import Link from "next/link"

interface StudyMaterial {
  id: string
  title: string
  slug: string
  subject: string
  createdAt: string
}

export default async function StudyPage() {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3008"
  let materials: StudyMaterial[] = []
  try {
    const res = await fetch(`${base}/api/study`, { cache: "no-store" })
    if (res.ok) {
      const data = await res.json()
      materials = data.materials || []
    }
  } catch {}

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Study Materials</h1>
      <p className="text-[var(--muted-foreground)] mb-8">
        Theory notes for college exams. Read online or download as PDF.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {materials.map((m) => (
          <Link
            key={m.id}
            href={`/study/${m.slug}`}
            className="p-5 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] hover:shadow-sm transition-all"
          >
            <h2 className="font-semibold text-lg mb-1">{m.title}</h2>
            <p className="text-xs text-[var(--muted-foreground)]">{m.subject}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
