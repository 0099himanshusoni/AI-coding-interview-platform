"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"

interface StudyMaterial {
  id: string
  title: string
  slug: string
  subject: string
  content: string
}

export default function StudyDetailPage() {
  const params = useParams()
  const slug = params.slug as string
  const [material, setMaterial] = useState<StudyMaterial | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/study/${slug}`)
      .then((r) => r.json())
      .then((d) => setMaterial(d.material || null))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [slug])

  const handleDownloadPDF = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-[var(--muted-foreground)]">Loading...</p>
      </div>
    )
  }

  if (!material) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-[var(--muted-foreground)] mb-4">Study material not found</p>
          <Link href="/study" className="text-[var(--primary)] hover:underline">Back to topics</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link href="/study" className="text-sm text-[var(--muted-foreground)] hover:text-[var(--primary)]">
            &larr; Back to topics
          </Link>
          <h1 className="text-2xl font-bold mt-1">{material.title}</h1>
          <p className="text-sm text-[var(--muted-foreground)]">{material.subject}</p>
        </div>
        <button
          onClick={handleDownloadPDF}
          className="px-5 py-2.5 rounded-lg bg-[var(--primary)] text-white font-medium hover:opacity-90 transition-opacity print:hidden"
        >
          Download PDF
        </button>
      </div>

      <div className="prose prose-sm max-w-none">
        {material.content.split("\n").map((line, i) => {
          if (line.startsWith("# ")) return <h1 key={i} className="text-2xl font-bold mt-6 mb-3">{line.slice(2)}</h1>
          if (line.startsWith("## ")) return <h2 key={i} className="text-xl font-semibold mt-5 mb-2">{line.slice(3)}</h2>
          if (line.startsWith("### ")) return <h3 key={i} className="text-lg font-medium mt-4 mb-1">{line.slice(4)}</h3>
          if (line.startsWith("**")) return <p key={i} className="font-semibold mt-3 mb-1">{line.replace(/\*\*/g, "")}</p>
          if (line.startsWith("- ")) return <li key={i} className="ml-4 text-sm">{line.slice(2)}</li>
          if (line.trim() === "") return <div key={i} className="h-2" />
          return <p key={i} className="text-sm leading-relaxed">{line}</p>
        })}
      </div>

      <div className="mt-8 pt-6 border-t border-[var(--border)] text-center print:hidden">
        <Link href="/study" className="text-sm text-[var(--muted-foreground)] hover:text-[var(--primary)]">
          &larr; Back to all topics
        </Link>
      </div>
    </div>
  )
}
