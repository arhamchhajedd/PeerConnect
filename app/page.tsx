import {
  ArrowLeftRight,
  ArrowRight,
  Atom,
  BookOpen,
  Briefcase,
  Calculator,
  CheckCircle2,
  Code2,
  Compass,
  Globe,
  GraduationCap,
  Lock,
  MessageCircle,
  Mic,
  Music,
  Palette,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import Link from "next/link";

import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getSiteUrl } from "@/lib/env";

const SUBJECT_CHIPS = [
  { name: "Coding & Tech", icon: Code2, bg: "bg-lavender-soft" },
  { name: "Math & Science", icon: Calculator, bg: "bg-cream" },
  { name: "Languages", icon: Globe, bg: "bg-peach" },
  { name: "Design & Creative", icon: Palette, bg: "bg-coral-soft" },
  { name: "Communication", icon: Mic, bg: "bg-teal-soft" },
  { name: "Business & Finance", icon: Briefcase, bg: "bg-cream" },
  { name: "Physics & Core", icon: Atom, bg: "bg-lavender-soft" },
  { name: "Music & Arts", icon: Music, bg: "bg-peach" },
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Build your campus profile",
    description:
      "Sign up in seconds, add your college & private student ID, and list the skills you can teach plus what you want to learn.",
    bg: "bg-cream",
    badgeBg: "bg-mustard text-ink",
    icon: Sparkles,
  },
  {
    step: "02",
    title: "Flip Learning ⇄ Teaching",
    description:
      "Switch discovery modes anytime. Filter peers by skill category, your own campus, and your personal gender safety preference.",
    bg: "bg-peach",
    badgeBg: "bg-coral text-ink",
    icon: Compass,
  },
  {
    step: "03",
    title: "Send a swap + cover letter",
    description:
      "Pick exact skills from both profiles and attach a short cover letter. A 5-request/day cap keeps every invite thoughtful.",
    bg: "bg-teal-soft",
    badgeBg: "bg-mint text-ink",
    icon: Send,
  },
  {
    step: "04",
    title: "Chat live & leave a 5★ review",
    description:
      "Real-time messaging unlocks strictly after acceptance. Finish your swap and rate each other to build campus trust.",
    bg: "bg-lavender-soft",
    badgeBg: "bg-lavender text-ink",
    icon: Star,
  },
] as const;

const FAQ_ITEMS = [
  {
    question: "What is PeerConnect?",
    answer:
      "PeerConnect is a free, campus-only platform where students trade skills directly with each other. You teach what you are strong at and learn what you struggle with from peers on your campus.",
  },
  {
    question: "How does a skill swap work?",
    answer:
      "You list the subjects you can teach and the subjects you want to learn. For example, if Student A is strong in English and needs help with Maths, and Student B is strong in Maths and needs help with English, PeerConnect pairs them so they can send a swap request, chat once accepted, and trade sessions for free.",
  },
  {
    question: "How does PeerConnect keep students safe?",
    answer:
      "Messaging is locked at the database level until a swap request is accepted—preventing unsolicited DMs. Students can also set gender discovery preferences (Everyone, Female only, or Male only), send at most 5 swap requests per day, and keep personal PII (email, phone, DOB, address, and ID card) strictly private.",
  },
  {
    question: "Is PeerConnect really free for students?",
    answer:
      "Yes. PeerConnect is built around 100% free peer-to-peer skill bartering — there are no hourly tutor fees, subscriptions, or paywalls.",
  },
  {
    question: "Who can join?",
    answer:
      "College and university students who want to exchange academic, technical, language, or creative skills with peers on campus.",
  },
] as const;

export default function HomePage() {
  const siteUrl = getSiteUrl();

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "PeerConnect",
        url: siteUrl,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Web",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        description:
          "A campus-only platform where students trade skills with each other — teach what you are good at and learn what you are weak at for free.",
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Hero Section with Subtle Notebook Dot-Grid Canvas */}
        <section className="relative border-b-2 border-ink/10 bg-[radial-gradient(#14141418_1px,transparent_1px)] [background-size:22px_22px]">
          <div className="mx-auto w-full max-w-6xl px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-18 lg:px-8 lg:pt-18 lg:pb-22">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Hero Copy */}
              <div className="animate-fade-up space-y-6 lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink shadow-[3px_3px_0_#141414] sm:px-4 sm:text-xs sm:tracking-[0.08em]">
                  <GraduationCap
                    className="h-4 w-4 shrink-0 stroke-[2.5]"
                    aria-hidden="true"
                  />
                  <span>
                    Campus-only · 100% free
                    <span className="hidden sm:inline"> · Zero tutor bills</span>
                  </span>
                </div>

                <h1 className="text-[34px] leading-[1.08] font-extrabold tracking-[-0.04em] text-ink sm:text-5xl sm:leading-[1.06] lg:text-[60px] lg:leading-[1.03]">
                  Teach what you&apos;re good at.{" "}
                  <span className="mt-2 inline-block rounded-[18px] border-2 border-ink bg-lavender px-3 py-1 text-ink shadow-[4px_4px_0_#141414] sm:mt-1.5 sm:rounded-2xl sm:px-3.5">
                    Learn what you need.
                  </span>
                </h1>

                <p className="max-w-xl text-base font-medium leading-relaxed text-muted-foreground sm:text-lg">
                  Every student is strong in some subjects and stuck in others.
                  PeerConnect matches you with complementary peers on your own
                  campus so you can swap skills directly—with accepted-only
                  real-time chat and 5-star peer reviews.
                </p>

                {/* Responsive CTA Group */}
                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                  <Link
                    href="/signup"
                    className="sticker-pill inline-flex h-13 w-full items-center justify-center gap-2 bg-charcoal px-7 text-sm font-extrabold text-white hover:bg-primary-hover sm:w-auto"
                  >
                    <span>Start swapping free</span>
                    <ArrowRight
                      className="h-4 w-4 stroke-[2.5]"
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    href="/login"
                    className="sticker-pill inline-flex h-13 w-full items-center justify-center bg-surface px-6 text-sm font-extrabold text-ink hover:bg-surface-muted sm:w-auto"
                  >
                    Log in
                  </Link>
                </div>

                {/* Real Product Capability Highlights */}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3 py-1 text-xs font-bold text-ink shadow-[2px_2px_0_#141414]">
                    <Lock
                      className="h-3.5 w-3.5 stroke-[2.5] text-teal"
                      aria-hidden="true"
                    />
                    Accepted-only chat
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3 py-1 text-xs font-bold text-ink shadow-[2px_2px_0_#141414]">
                    <ShieldCheck
                      className="h-3.5 w-3.5 stroke-[2.5] text-lavender-deep"
                      aria-hidden="true"
                    />
                    Safety filters
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3 py-1 text-xs font-bold text-ink shadow-[2px_2px_0_#141414]">
                    <Star
                      className="h-3.5 w-3.5 fill-mustard stroke-[2.2] text-ink"
                      aria-hidden="true"
                    />
                    5-star peer reviews
                  </span>
                </div>
              </div>

              {/* Right Hero Illustrative Swap Card */}
              <div className="animate-fade-up lg:col-span-5">
                <div className="sticker-card sticker-press overflow-hidden bg-lavender">
                  <div className="p-5 sm:p-6">
                    {/* Card Top Badges */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mint px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink">
                        <span
                          aria-hidden="true"
                          className="animate-soft-pulse h-2 w-2 rounded-full bg-teal"
                        />
                        Example swap
                      </span>
                      <span className="rounded-full border-2 border-ink bg-cream px-3 py-1 text-[11px] font-extrabold text-ink">
                        Same campus
                      </span>
                    </div>

                    <h2 className="mt-4 text-xl font-extrabold tracking-[-0.03em] text-ink sm:text-2xl">
                      English ⇄ Maths Swap
                    </h2>

                    {/* Reciprocal Student Pair with Center Connector */}
                    <div className="relative mt-4 space-y-2.5">
                      {/* Student A */}
                      <div className="flex items-center gap-3 rounded-[20px] border-2 border-ink bg-surface p-3.5 shadow-[3px_3px_0_#141414]">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border-2 border-ink bg-coral text-sm font-extrabold text-ink sm:h-12 sm:w-12 sm:rounded-[16px]">
                          A
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-extrabold text-ink">
                              Student A
                            </p>
                            <span className="font-mono text-[11px] font-bold text-muted-foreground">
                              CS · Yr 3
                            </span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] font-bold">
                            <span className="rounded-full border border-ink bg-teal-soft px-2 py-0.5 text-ink">
                              Teaches: English
                            </span>
                            <span className="rounded-full border border-ink bg-peach px-2 py-0.5 text-ink">
                              Learns: Maths
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Reciprocal Connector Pill */}
                      <div className="flex justify-center">
                        <span
                          aria-hidden="true"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-cream text-ink shadow-[2px_2px_0_#141414]"
                        >
                          <ArrowLeftRight className="h-4 w-4 stroke-[2.5]" />
                        </span>
                      </div>

                      {/* Student B */}
                      <div className="flex items-center gap-3 rounded-[20px] border-2 border-ink bg-surface p-3.5 shadow-[3px_3px_0_#141414]">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border-2 border-ink bg-mustard text-sm font-extrabold text-ink sm:h-12 sm:w-12 sm:rounded-[16px]">
                          B
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-extrabold text-ink">
                              Student B
                            </p>
                            <span className="font-mono text-[11px] font-bold text-muted-foreground">
                              Design · Yr 2
                            </span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] font-bold">
                            <span className="rounded-full border border-ink bg-teal-soft px-2 py-0.5 text-ink">
                              Teaches: Maths
                            </span>
                            <span className="rounded-full border border-ink bg-peach px-2 py-0.5 text-ink">
                              Learns: English
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Mini Lifecycle Strip */}
                    <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-[16px] border-2 border-ink bg-surface/95 p-2 text-center text-[10px] font-extrabold text-ink sm:text-[11px]">
                      <div className="rounded-xl bg-cream px-1.5 py-1.5">
                        1. Request
                      </div>
                      <div className="rounded-xl bg-teal-soft px-1.5 py-1.5">
                        2. Live Chat
                      </div>
                      <div className="rounded-xl bg-peach px-1.5 py-1.5">
                        3. 5★ Review
                      </div>
                    </div>
                  </div>

                  {/* Deep Lavender Footer Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink bg-lavender-deep px-5 py-3.5 text-xs font-bold text-white sm:px-6">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 stroke-[2.5]"
                        aria-hidden="true"
                      />
                      Mutual 2-way match
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-charcoal px-3 py-1 text-[11px] font-extrabold text-white">
                      <Users className="h-3 w-3" aria-hidden="true" />
                      $0 / session
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Skills & Categories — Horizontal Snap on Mobile, Balanced Grid on Tablet/Desktop */}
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

        {/* How It Works — 4-Step Responsive Cards (1 col -> 2 col -> 4 col) */}
        <section
          id="how-it-works"
          className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
        >
          <div className="mb-8 max-w-2xl space-y-2.5">
            <span className="inline-block rounded-full border-2 border-ink bg-surface px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-ink shadow-[2px_2px_0_#141414]">
              How it works
            </span>
            <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
              From signup to your first campus swap in minutes
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.step}
                  className={`sticker-card sticker-press flex flex-col justify-between ${item.bg} p-6`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-[16px] border-2 border-ink ${item.badgeBg} shadow-[2px_2px_0_#141414]`}
                      >
                        <Icon className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                      </span>
                      <span className="rounded-full border border-ink/25 bg-surface/70 px-2.5 py-0.5 font-mono text-xs font-extrabold text-ink">
                        STEP {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-extrabold tracking-[-0.02em] text-ink sm:text-xl">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm font-medium leading-relaxed text-ink/85">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Built for Campus Safety & Real Swaps — Asymmetric Responsive Bento */}
        <section
          id="safety"
          className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
        >
          <div className="mb-8 max-w-2xl space-y-2.5">
            <span className="inline-block rounded-full border-2 border-ink bg-surface px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-ink shadow-[2px_2px_0_#141414]">
              Why PeerConnect
            </span>
            <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
              Built for real campus life—and real student safety
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-12">
            {/* Bento 1: Zero Paid Paywalls (7 cols) */}
            <article className="sticker-card sticker-press flex flex-col justify-between bg-teal p-6 text-white sm:p-8 lg:col-span-7">
              <div>
                <span className="inline-block rounded-full border-2 border-ink bg-mint px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink">
                  FREE FOREVER
                </span>
                <h3 className="mt-4 text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">
                  Zero paid tutor paywalls
                </h3>
                <p className="mt-2.5 max-w-xl text-sm font-medium leading-relaxed text-white/90 sm:text-base">
                  Private tutors drain student budgets. On PeerConnect, teaching
                  what you already know is how you learn what you need—both
                  sides win every session.
                </p>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-[18px] border-2 border-ink bg-surface p-3.5 text-ink shadow-[3px_3px_0_#141414]">
                  <p className="font-mono text-[11px] font-extrabold uppercase text-muted-foreground">
                    Traditional tutoring
                  </p>
                  <p className="mt-1 text-sm font-extrabold">
                    Expensive hourly fees &amp; one-way lectures
                  </p>
                </div>
                <div className="rounded-[18px] border-2 border-ink bg-cream p-3.5 text-ink shadow-[3px_3px_0_#141414]">
                  <p className="font-mono text-[11px] font-extrabold uppercase text-teal">
                    PeerConnect swap
                  </p>
                  <p className="mt-1 text-sm font-extrabold">
                    $0 reciprocal sessions with campus peers
                  </p>
                </div>
              </div>
            </article>

            {/* Bento 2: Accepted-Only Realtime Chat (5 cols) */}
            <article className="sticker-card sticker-press flex flex-col justify-between bg-cream p-6 text-ink sm:p-8 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-block rounded-full border-2 border-ink bg-lavender px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink">
                    CONSENT-FIRST CHAT
                  </span>
                  <MessageCircle
                    className="h-5 w-5 stroke-[2.5] text-ink"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 text-2xl font-extrabold tracking-[-0.02em]">
                  No unsolicited DMs
                </h3>
                <p className="mt-2.5 text-sm font-medium leading-relaxed text-ink/85">
                  Real-time conversation windows stay locked until both students
                  agree to a swap. Decline a request and no chat channel ever
                  opens.
                </p>
              </div>
              <div className="mt-6 rounded-[18px] border-2 border-ink bg-surface px-4 py-3 text-xs font-extrabold text-ink shadow-[3px_3px_0_#141414]">
                <span className="inline-flex items-center gap-2">
                  <Lock
                    className="h-4 w-4 shrink-0 stroke-[2.5] text-teal"
                    aria-hidden="true"
                  />
                  Enforced by PostgreSQL Row Level Security
                </span>
              </div>
            </article>

            {/* Bento 3: Gender Safety & Campus Scope (5 cols) */}
            <article className="sticker-card sticker-press flex flex-col justify-between bg-coral p-6 text-ink sm:p-8 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-block rounded-full border-2 border-ink bg-cream px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink">
                    SAFETY CONTROLS
                  </span>
                  <ShieldCheck
                    className="h-5 w-5 stroke-[2.5] text-ink"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 text-2xl font-extrabold tracking-[-0.02em]">
                  Your campus, your comfort
                </h3>
                <p className="mt-2.5 text-sm font-medium leading-relaxed text-ink/90">
                  Switch between your own college or all campuses, and choose
                  who appears in your feed: Everyone, Female only, or Male only.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2 text-xs font-extrabold">
                <span className="rounded-full border-2 border-ink bg-surface px-3 py-1">
                  My campus
                </span>
                <span className="rounded-full border-2 border-ink bg-cream px-3 py-1">
                  5 swaps / day cap
                </span>
                <span className="rounded-full border-2 border-ink bg-mint px-3 py-1">
                  Private ID card
                </span>
              </div>
            </article>

            {/* Bento 4: Zero-PII Public Profiles & Reviews (7 cols) */}
            <article className="sticker-card sticker-press flex flex-col justify-between bg-charcoal p-6 text-white sm:p-8 lg:col-span-7">
              <div>
                <span className="inline-block rounded-full border-2 border-ink bg-mustard px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink">
                  TRUST &amp; PRIVACY
                </span>
                <h3 className="mt-4 text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">
                  5-star campus profiles—zero personal PII exposed
                </h3>
                <p className="mt-2.5 max-w-xl text-sm font-medium leading-relaxed text-white/85 sm:text-base">
                  Inspect a peer&apos;s skills, average star rating, and written
                  reviews before accepting a swap. Your email, phone, DOB,
                  address, and student ID card are never shared with other
                  students.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 text-xs font-extrabold">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-white/25 bg-white/10 px-3.5 py-1.5 text-white">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Skills &amp; Department visible
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-white/25 bg-white/10 px-3.5 py-1.5 text-white">
                  <Star
                    className="h-3.5 w-3.5 fill-mustard text-mustard"
                    aria-hidden="true"
                  />
                  Verified swap reviews
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-teal-soft px-3.5 py-1.5 text-ink">
                  <Lock className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                  Phone, email &amp; ID hidden
                </span>
              </div>
            </article>
          </div>
        </section>

        {/* Accessible Native Accordion FAQ (AEO + Zero Extra JS) */}
        <section
          id="faq"
          className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
        >
          <div className="mb-8 text-center">
            <span className="inline-block rounded-full border-2 border-ink bg-cream px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-ink shadow-[2px_2px_0_#141414]">
              FAQ
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
              Quick answers
            </h2>
            <p className="mt-2 text-sm font-medium text-muted-foreground sm:text-base">
              Everything you need to know about trading skills on PeerConnect.
            </p>
          </div>

          <div className="space-y-3.5">
            {FAQ_ITEMS.map((item, idx) => (
              <details
                key={item.question}
                open={idx === 0}
                className="group sticker-card-sm bg-surface transition-colors open:bg-cream/40"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-left text-base font-extrabold text-ink sm:p-6 [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-cream text-ink transition-transform duration-200 group-open:rotate-45 group-open:bg-lavender"
                  >
                    <Plus className="h-4 w-4 stroke-[2.5]" />
                  </span>
                </summary>
                <div className="px-5 pb-5 text-sm font-medium leading-relaxed text-muted-foreground sm:px-6 sm:pb-6 sm:text-[15px]">
                  {item.answer}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* Closing CTA Sticker Banner */}
        <section className="mx-auto w-full max-w-6xl px-4 pt-4 pb-16 sm:px-6 lg:px-8 lg:pb-22">
          <div className="sticker-card relative overflow-hidden bg-peach p-7 sm:p-10 lg:p-12">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-2.5">
                <span className="inline-block rounded-full border-2 border-ink bg-cream px-3 py-1 font-mono text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink">
                  Free for every student
                </span>
                <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl lg:text-4xl">
                  Ready to trade skills on your campus?
                </h2>
                <p className="text-sm font-medium leading-relaxed text-ink/85 sm:text-base">
                  Create your free account in 30 seconds, add what you can teach
                  and want to learn, and match with peers today.
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <Link
                  href="/signup"
                  className="sticker-pill inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 bg-charcoal px-6 text-sm font-extrabold text-white hover:bg-primary-hover sm:w-auto"
                >
                  <span>Join PeerConnect</span>
                  <ArrowRight
                    className="h-4 w-4 stroke-[2.5]"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/login"
                  className="sticker-pill inline-flex h-12 w-full shrink-0 items-center justify-center bg-surface px-6 text-sm font-extrabold text-ink hover:bg-surface-muted sm:w-auto"
                >
                  Log in
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
