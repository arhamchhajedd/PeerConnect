import { ArrowLeftRight, LayoutDashboard, LogOut } from "lucide-react";
import Link from "next/link";

import { signOutAction } from "@/app/auth/actions";
import { hasSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

async function getIsAuthenticated(): Promise<boolean> {
  if (!hasSupabasePublicEnv()) {
    return false;
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    return !error && Boolean(data?.claims?.sub);
  } catch {
    return false;
  }
}

export async function Navbar() {
  const isAuthenticated = await getIsAuthenticated();

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-18 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 text-lg font-extrabold tracking-[-0.03em] text-ink"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-[14px] border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414] transition-transform group-hover:-rotate-6"
          >
            <ArrowLeftRight className="h-5 w-5 stroke-[2.5]" />
          </span>
          <span>PeerConnect</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1.5 md:flex"
        >
          <Link
            href="/#subjects"
            className="rounded-full px-3.5 py-1.5 text-sm font-bold text-muted-foreground transition-colors hover:bg-cream hover:text-ink"
          >
            Skills
          </Link>
          <Link
            href="/#how-it-works"
            className="rounded-full px-3.5 py-1.5 text-sm font-bold text-muted-foreground transition-colors hover:bg-cream hover:text-ink"
          >
            How it works
          </Link>
          <Link
            href="/#safety"
            className="rounded-full px-3.5 py-1.5 text-sm font-bold text-muted-foreground transition-colors hover:bg-cream hover:text-ink"
          >
            Safety
          </Link>
          <Link
            href="/#faq"
            className="rounded-full px-3.5 py-1.5 text-sm font-bold text-muted-foreground transition-colors hover:bg-cream hover:text-ink"
          >
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          {isAuthenticated ? (
            <>
              <Link
                href="/dashboard"
                className="sticker-pill inline-flex h-10 items-center gap-2 bg-cream px-4 text-xs font-extrabold text-ink"
              >
                <LayoutDashboard className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>Dashboard</span>
              </Link>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="sticker-pill inline-flex h-10 items-center gap-1.5 bg-surface px-3.5 text-xs font-bold text-ink cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5 stroke-[2.5]" />
                  <span className="hidden sm:inline">Log out</span>
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="sticker-pill inline-flex h-10 items-center bg-surface px-4 text-xs font-extrabold text-ink"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="sticker-pill inline-flex h-10 items-center bg-charcoal px-4 text-xs font-extrabold text-white"
              >
                Join free
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
