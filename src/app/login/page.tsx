import { auth, signIn } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const session = await auth()
  if (session?.user?.id) redirect("/problems")

  const { error: errorParam } = await searchParams
  const errorMessages: Record<string, string> = {
    CredentialsSignin: "Invalid email or password",
    OAuthSignin: "OAuth sign-in failed. Please try again.",
    OAuthCallback: "OAuth callback failed. Please try again.",
    default: "Sign-in failed. Please try again.",
  }
  const errorMessage = errorParam ? errorMessages[errorParam] || errorMessages.default : null

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm p-8">
        <div className="text-center mb-8">
          <div className="size-12 rounded-xl bg-[var(--primary)] flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">C</div>
          <h1 className="text-2xl font-bold">Welcome to CodeAI</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-2">Sign in to start practicing</p>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
            {errorMessage}
          </div>
        )}

        <div className="space-y-3">
          <form action={async () => {
            "use server"
            await signIn("github", { redirectTo: "/problems" })
          }}>
            <button type="submit" className="w-full px-4 py-2.5 rounded-lg border border-[var(--border)] font-medium text-sm hover:bg-[var(--muted)] transition-colors">
              Sign in with GitHub
            </button>
          </form>

          <form action={async () => {
            "use server"
            await signIn("google", { redirectTo: "/problems" })
          }}>
            <button type="submit" className="w-full px-4 py-2.5 rounded-lg border border-[var(--border)] font-medium text-sm hover:bg-[var(--muted)] transition-colors">
              Sign in with Google
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[var(--muted-foreground)] mt-6">
          Don&apos;t have an account?{" "}
          <a href="/signup" className="text-[var(--primary)] hover:underline">Sign up</a>
        </p>

        <div className="mt-6 pt-6 border-t border-[var(--border)]">
          <p className="text-xs text-[var(--muted-foreground)] text-center mb-3">Or sign in with email</p>
          <form action={async (formData: FormData) => {
            "use server"
            const email = formData.get("email") as string
            const password = formData.get("password") as string
            await signIn("credentials", { email, password, redirectTo: "/problems" })
          }}>
            <div className="space-y-3">
              <input
                name="email"
                type="email"
                placeholder="Email"
                required
                className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
              <input
                name="password"
                type="password"
                placeholder="Password"
                required
                className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
              <button type="submit" className="w-full px-4 py-2.5 rounded-lg bg-[var(--primary)] text-white font-medium text-sm hover:opacity-90 transition-colors">
                Sign in
              </button>
            </div>
          </form>
        </div>

        <p className="text-center text-xs text-[var(--muted-foreground)] mt-4">
          By signing in, you agree to our Terms and Privacy Policy.
        </p>
      </div>
    </div>
  )
}
