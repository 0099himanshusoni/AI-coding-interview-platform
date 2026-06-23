"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface Note {
  id: string
  title: string
  content: string
  problemId: string | null
  createdAt: string
  updatedAt: string
}

export default function NotesPage() {
  const router = useRouter()
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Note | null>(null)
  const [creatingNew, setCreatingNew] = useState(false)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchNotes()
  }, [])

  async function fetchNotes() {
    try {
      const res = await fetch("/api/notes")
      if (res.status === 401) { router.push("/login"); return }
      const data = await res.json()
      if (data.notes) setNotes(data.notes)
    } catch {} finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    if (!title.trim() || !content.trim()) return
    setSaving(true)
    setError("")
    try {
      const isNew = creatingNew || !editing
      const res = await fetch(isNew ? "/api/notes" : `/api/notes/${editing!.id}`, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      })
      const data = await res.json()
      if (data.error) { setError(data.error); return }
      setEditing(null)
      setCreatingNew(false)
      setTitle("")
      setContent("")
      fetchNotes()
    } catch { setError("Failed to save note") }
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this note?")) return
    try {
      await fetch(`/api/notes/${id}`, { method: "DELETE" })
      if (editing?.id === id) { setEditing(null); setCreatingNew(false); setTitle(""); setContent("") }
      fetchNotes()
    } catch {}
  }

  function startEdit(note: Note) {
    setEditing(note)
    setCreatingNew(false)
    setTitle(note.title)
    setContent(note.content)
    setError("")
  }

  function startNew() {
    setEditing(null)
    setCreatingNew(true)
    setTitle("")
    setContent("")
    setError("")
  }

  return (
    <div className="flex h-full">
      <div className="w-80 border-r border-[var(--border)] flex flex-col">
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
          <h1 className="font-bold">Notes</h1>
          <button onClick={startNew} className="px-3 py-1 text-sm rounded-lg bg-[var(--primary)] text-white hover:opacity-90">
            + New
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {loading ? (
            <p className="text-sm text-[var(--muted-foreground)] p-2">Loading...</p>
          ) : notes.length === 0 ? (
            <p className="text-sm text-[var(--muted-foreground)] p-2">No notes yet</p>
          ) : (
            notes.map((note) => (
              <button
                key={note.id}
                onClick={() => startEdit(note)}
                className={`w-full text-left p-3 rounded-lg text-sm transition-colors ${
                  editing?.id === note.id
                    ? "bg-[var(--primary)] text-white"
                    : "hover:bg-[var(--muted)]"
                }`}
              >
                <div className="font-medium truncate">{note.title}</div>
                <div className="text-xs opacity-70 mt-0.5 flex items-center gap-2">
                  <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                  {note.problemId && <span className="opacity-50">• linked to problem</span>}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        {editing !== null || creatingNew ? (
          <div className="flex-1 flex flex-col p-4 space-y-3">
            <div className="flex items-center justify-between">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title..."
                className="flex-1 text-lg font-bold bg-transparent border-none outline-none"
              />
              <div className="flex gap-2">
                {editing && (
                  <button onClick={() => handleDelete(editing.id)} className="px-3 py-1 text-sm rounded-lg border border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                    Delete
                  </button>
                )}
                <button onClick={handleSave} disabled={saving || !title.trim() || !content.trim()} className="px-4 py-1 text-sm rounded-lg bg-[var(--primary)] text-white hover:opacity-90 disabled:opacity-50">
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your notes here..."
              className="flex-1 w-full p-4 rounded-lg border border-[var(--border)] bg-transparent focus:outline-none focus:ring-1 focus:ring-[var(--primary)] resize-none"
            />
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-[var(--muted-foreground)]">
            Select a note or create a new one
          </div>
        )}
      </div>
    </div>
  )
}
