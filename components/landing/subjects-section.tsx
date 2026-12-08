/**
 * Landing page skill categories showcase section.
 */

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import { SUBJECT_CHIPS } from "@/components/landing/landing-data";

/**
 * Renders the 8 campus skill category pills linking to signup.
 */
export function SubjectsSection(): ReactElement {
  return (
    <section
      id="subjects"
      className="mx-auto w-full max-w-6xl px-4 pt-12 pb-10 sm:px-6 lg:px-8 lg:pt-16"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            8 Campus Skill Categories
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
            Swap academic, tech &amp; creative skills
          </h2>
        </div>
        <Link
          href="/signup"
          className="inline-flex items-center gap-1 text-xs font-extrabold text-ink underline decoration-2 underline-offset-4 hover:text-lavender-deep sm:text-sm"
        >
          <span>Add your skills</span>
          <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
        </Link>
      </div>

      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 md:grid md:grid-cols-4 md:overflow-visible md:pb-0">
        {SUBJECT_CHIPS.map((subject) => {
          const Icon = subject.icon;
          return (
            <Link
              key={subject.name}
              href="/signup"
              className={`sticker-pill snap-start inline-flex shrink-0 items-center justify-center gap-2.5 ${subject.bg} px-4 py-3 text-sm font-extrabold text-ink md:w-full`}
            >
              <Icon
                className="h-4 w-4 shrink-0 stroke-[2.5]"
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">{subject.name}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
