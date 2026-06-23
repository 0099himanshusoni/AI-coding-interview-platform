import Link from "next/link"
import { auth } from "@/lib/auth"
import DarkModeToggle from "@/components/DarkModeToggle"

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  return (
    <div className="flex h-screen">
      <aside className="w-56 border-r border-[var(--border)] bg-[var(--sidebar)] flex flex-col shrink-0">
        <div className="flex items-center gap-2 px-4 py-4 border-b border-[var(--border)]">
          <div className="size-7 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white font-bold text-xs">C</div>
          <span className="font-semibold">CodeAI</span>
        </div>

        <nav className="flex-1 p-2 space-y-1">
          <NavItem href="/problems" label="Problems" />
          <NavItem href="/generate" label="Generate" />
          <NavItem href="/study" label="Study" />
          <NavItem href="/notes" label="Notes" />
          <NavItem href="/dashboard" label="Dashboard" />
          <NavItem href="/interview" label="Interview" />
          <NavItem href="/settings" label="Settings" />
        </nav>

        <div className="border-t border-[var(--border)]" />
        <DarkModeToggle />

        <div className="p-4 border-t border-[var(--border)]">
          <div className="flex items-center gap-3">
            <div className="size-8 rounded-full bg-[var(--muted)] flex items-center justify-center text-sm font-medium">
              {session?.user?.name?.[0] ?? "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{session?.user?.name ?? "Guest"}</p>
              <p className="text-xs text-[var(--muted-foreground)] truncate">{session?.user?.email ?? ""}</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}

function NavItem({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center px-3 py-2 text-sm rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors"
    >
      {label}
    </Link>
  )
}
