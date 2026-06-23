import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function SettingsPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <div className="space-y-6">
        <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--muted)]">
          <h2 className="font-semibold mb-2">Profile</h2>
          <p className="text-sm text-[var(--muted-foreground)] mb-4">
            Signed in as <strong>{session.user.email}</strong>
          </p>
          <p className="text-sm text-[var(--muted-foreground)]">
            Name: {session.user.name ?? "Not set"}
          </p>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--muted)]">
          <h2 className="font-semibold mb-2">Preferences</h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            Theme, editor settings, and language preferences coming soon.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--muted)]">
          <h2 className="font-semibold mb-2">AI Configuration</h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            Groq API model selection and hint granularity coming soon.
          </p>
        </div>
      </div>
    </div>
  )
}
