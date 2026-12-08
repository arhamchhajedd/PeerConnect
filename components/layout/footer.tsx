/**
 * Public site footer rendered across landing and authentication routes.
 */

import { ArrowLeftRight } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

/**
 * Renders the PeerConnect footer with quick anchor links and copyright year.
 */
export function Footer(): ReactElement {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t-2 border-ink bg-cream">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-[12px] border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414]"
          >
            <ArrowLeftRight className="h-4 w-4 stroke-[2.5]" />
          </span>
          <div>
            <p className="text-sm font-extrabold tracking-[-0.02em] text-ink">
              PeerConnect
            </p>
            <p className="text-xs font-medium text-muted-foreground">
              Free campus-only peer skill exchange.
            </p>
          </div>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-5 text-xs font-bold text-ink"
        >
          <Link href="/#subjects" className="hover:underline">
            Subjects
          </Link>
          <Link href="/#how-it-works" className="hover:underline">
            How it works
          </Link>
          <Link href="/#faq" className="hover:underline">
            FAQ
          </Link>
          <Link href="/login" className="hover:underline">
            Log in
          </Link>
          <Link href="/signup" className="hover:underline">
            Sign up
          </Link>
          <span className="text-muted-foreground">© {currentYear}</span>
        </nav>
      </div>
    </footer>
  );
}
