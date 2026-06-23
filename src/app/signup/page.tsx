"use client"

import { useState } from "react"
import { signup } from "@/lib/actions/auth"

export default function SignupPage() {
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

  async function handleSubmit(formData: FormData) {
    setPending(true)
    setError("")
    try {
      const result = await signup(formData)
      if (result?.error) setError(result.error)
    } catch {
      setError("Something went wrong. Please try again.")
    }
    setPending(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm p-8">
        <div className="text-center mb-8">
          <div className="size-12 rounded-xl bg-[var(--primary)] flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">C</div>
          <h1 className="text-2xl font-bold">Create Account</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-2">Start practicing for free</p>
        </div>

        <form action={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}
          <div>
            <label className="text-sm font-medium block mb-1">Name</label>
            <input
              name="name"
              required
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Email</label>
            <input
              name="email"
              type="email"
              required
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Password</label>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Confirm Password</label>
            <input
              name="confirmPassword"
              type="password"
              required
              minLength={6}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="w-full px-4 py-2.5 rounded-lg bg-[var(--primary)] text-white font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {pending ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-sm text-[var(--muted-foreground)] mt-6">
          Already have an account?{" "}
          <a href="/login" className="text-[var(--primary)] hover:underline">Sign in</a>
        </p>
      </div>
    </div>
  )
}
