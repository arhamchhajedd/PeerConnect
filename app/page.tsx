import {
  ArrowLeftRight,
  ArrowRight,
  Atom,
  BarChart3,
  BookOpen,
  Calculator,
  CheckCircle2,
  Code2,
  Compass,
  Globe,
  GraduationCap,
  Mic,
  Palette,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";

import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getSiteUrl } from "@/lib/env";

const SUBJECT_CHIPS = [
  { name: "Coding", icon: Code2, bg: "bg-lavender-soft" },
  { name: "Maths", icon: Calculator, bg: "bg-cream" },
  { name: "English", icon: BookOpen, bg: "bg-peach" },
  { name: "Design", icon: Palette, bg: "bg-coral-soft" },
  { name: "Physics", icon: Atom, bg: "bg-teal-soft" },
  { name: "Speaking", icon: Mic, bg: "bg-cream" },
  { name: "Statistics", icon: BarChart3, bg: "bg-lavender-soft" },
  { name: "Languages", icon: Globe, bg: "bg-peach" },
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Pick what you teach & learn",
    description:
      "Sign up in seconds, add your campus, and tag the subjects you're strong at plus the ones you want help with.",
    bg: "bg-cream",
    badgeBg: "bg-mustard text-ink",
    icon: Sparkles,
  },
  {
    step: "02",
    title: "Match on your campus",
    description:
      "PeerConnect pairs you with students at your university whose strengths cover your gaps — and vice versa.",
    bg: "bg-peach",
    badgeBg: "bg-coral text-white",
    icon: Compass,
  },
  {
    step: "03",
    title: "Swap skills for free",
    description:
      "Meet in the library, study room, or online to trade focused peer sessions. Zero tutoring bills.",
    bg: "bg-lavender-soft",
    badgeBg: "bg-lavender text-ink",
    icon: ArrowLeftRight,
  },
] as const;

const WHY_CARDS = [
  {
    tag: "FREE FOREVER",
    title: "Zero paid tutor paywalls",
    description:
      "Private tutors drain student budgets. On PeerConnect, teaching what you already know is how you learn what you need.",
    bg: "bg-teal text-white",
    tagBg: "bg-mint text-ink",
  },
  {
    tag: "CAMPUS-ONLY",
    title: "Peers who know your courses",
    description:
      "Match only with students at your own college who share the same syllabus, professors, and exam timeline.",
    bg: "bg-coral text-white",
    tagBg: "bg-cream text-ink",
  },
  {
    tag: "RECIPROCAL",
    title: "Both sides win every swap",
    description:
      "Teaching a topic cements your own mastery while you get unstuck on the subjects you find hardest.",
    bg: "bg-charcoal text-white",
    tagBg: "bg-lavender text-ink",
  },
  {
    tag: "ANY SKILL",
    title: "Academic & creative skills",
    description:
      "Trade Python or Calculus for English essays, UI Design, presentations, or exam prep.",
    bg: "bg-mustard text-ink",
    tagBg: "bg-surface text-ink",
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
      "You list the subjects you can teach and the subjects you want to learn. For example, if Student A is strong in English and needs help with Maths, and Student B is strong in Maths and needs help with English, PeerConnect pairs them so they can swap sessions for free.",
  },
  {
    question: "Is PeerConnect really free for students?",
    answer:
      "Yes. PeerConnect is built around free peer-to-peer skill bartering — there are no hourly tutor fees or paywalls.",
  },
  {
    question: "Who can join?",
    answer:
      "College and university students who want to exchange knowledge with peers at their own campus.",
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
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto w-full max-w-6xl px-4 pt-12 pb-16 sm:px-6 md:pt-16 md:pb-20 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="animate-fade-up space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.08em] text-ink shadow-[3px_3px_0_#141414]">
                <GraduationCap className="h-4 w-4 stroke-[2.5]" />
                <span>Campus-only · 100% free</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-[-0.04em] text-ink sm:text-5xl lg:text-[58px] lg:leading-[1.05]">
                Teach what you&apos;re good at.{" "}
                <span className="inline-block rounded-2xl border-2 border-ink bg-lavender px-3 py-0.5 text-ink shadow-[4px_4px_0_#141414]">
                  Learn what you need.
                </span>
              </h1>

              <p className="max-w-xl text-base font-medium leading-relaxed text-muted-foreground sm:text-lg">
                Every student is strong in some subjects and stuck in others.
                PeerConnect pairs you with complementary peers on your own
                campus so you can swap skills for free — no expensive tutors.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/signup"
                  className="sticker-pill inline-flex h-13 items-center gap-2 bg-charcoal px-7 text-sm font-extrabold text-white"
                >
                  <span>Start swapping free</span>
                  <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                </Link>
                <Link
                  href="/login"
                  className="sticker-pill inline-flex h-13 items-center bg-surface px-6 text-sm font-extrabold text-ink"
                >
                  Log in
                </Link>
              </div>
            </div>

            {/* Right Hero Lavender Sticker Card */}
            <div className="animate-fade-up lg:col-span-5">
              <div className="sticker-card sticker-press overflow-hidden bg-lavender">
                <div className="p-6">
                  <div className="flex items-center justify-between gap-2">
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

                  <h2 className="mt-4 text-2xl font-extrabold tracking-[-0.03em] text-white">
                    English ⇄ Maths Swap
                  </h2>

                  <div className="mt-5 space-y-3">
                    {/* Student A */}
                    <div className="flex items-center gap-3.5 rounded-[20px] border-2 border-ink bg-surface p-3.5 shadow-[3px_3px_0_#141414]">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] border-2 border-ink bg-coral text-sm font-extrabold text-white">
                        A
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-extrabold text-ink">
                          Student A
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] font-bold">
                          <span className="rounded-full border border-ink bg-teal-soft px-2 py-0.5 text-ink">
                            Teaches: English
                          </span>
                          <span className="rounded-full border border-ink bg-peach px-2 py-0.5 text-ink">
                            Learns: Maths
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Student B */}
                    <div className="flex items-center gap-3.5 rounded-[20px] border-2 border-ink bg-surface p-3.5 shadow-[3px_3px_0_#141414]">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] border-2 border-ink bg-mustard text-sm font-extrabold text-ink">
                        B
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-extrabold text-ink">
                          Student B
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] font-bold">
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
                </div>

                {/* Darker Lavender Footer Strip inside Hero Card */}
                <div className="flex items-center justify-between border-t-2 border-ink bg-lavender-deep px-6 py-3.5 text-xs font-bold text-white">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 stroke-[2.5]" />
                    Mutual 2-way match
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-charcoal px-3 py-1 text-[11px] font-extrabold text-white">
                    <Users className="h-3 w-3" />
                    $0 / session
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Subjects Horizontal Snap-Scroll Pill Chips */}
        <section
          id="subjects"
          className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
              Skills students swap on campus
            </h2>
            <Link
              href="/signup"
              className="text-xs font-extrabold text-ink underline underline-offset-4"
            >
              Add yours →
            </Link>
          </div>

          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3">
            {SUBJECT_CHIPS.map((subject) => {
              const Icon = subject.icon;
              return (
                <Link
                  key={subject.name}
                  href="/signup"
                  className={`sticker-pill snap-start inline-flex shrink-0 items-center gap-2.5 ${subject.bg} px-5 py-2.5 text-sm font-extrabold text-ink`}
                >
                  <Icon className="h-4 w-4 stroke-[2.5]" />
                  <span>{subject.name}</span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* How It Works — 3 Pastel Sticker Cards */}
        <section
          id="how-it-works"
          className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8"
        >
          <div className="mb-8 space-y-2">
            <span className="inline-block rounded-full border-2 border-ink bg-surface px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
              How it works
            </span>
            <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
              Three quick steps to your first swap
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.step}
                  className={`sticker-card sticker-press flex flex-col justify-between ${item.bg} p-6`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-[16px] border-2 border-ink ${item.badgeBg}`}
                      >
                        <Icon className="h-5 w-5 stroke-[2.5]" />
                      </span>
                      <span className="font-mono text-sm font-extrabold text-ink/70">
                        STEP {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 text-xl font-extrabold tracking-[-0.02em] text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm font-medium leading-relaxed text-ink/80">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Why PeerConnect — Color-Block Bento */}
        <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8 space-y-2">
            <span className="inline-block rounded-full border-2 border-ink bg-surface px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
              Why PeerConnect
            </span>
            <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
              Built for real campus life
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {WHY_CARDS.map((card) => (
              <article
                key={card.title}
                className={`sticker-card sticker-press ${card.bg} p-7`}
              >
                <span
                  className={`inline-block rounded-full border-2 border-ink ${card.tagBg} px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em]`}
                >
                  {card.tag}
                </span>
                <h3 className="mt-4 text-2xl font-extrabold tracking-[-0.02em]">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm font-medium leading-relaxed opacity-90">
                  {card.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* FAQ (AEO) */}
        <section
          id="faq"
          className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8"
        >
          <div className="mb-8 text-center">
            <span className="inline-block rounded-full border-2 border-ink bg-cream px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
              FAQ
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
              Quick answers
            </h2>
          </div>

          <dl className="space-y-4">
            {FAQ_ITEMS.map((item) => (
              <div
                key={item.question}
                className="sticker-card-sm bg-surface p-5 sm:p-6"
              >
                <dt className="text-base font-extrabold text-ink">
                  {item.question}
                </dt>
                <dd className="mt-2 text-sm font-medium leading-relaxed text-muted-foreground">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Closing CTA Sticker Banner */}
        <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="sticker-card flex flex-col items-start justify-between gap-6 bg-peach p-8 sm:p-10 md:flex-row md:items-center">
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
                Ready to trade skills on your campus?
              </h2>
              <p className="text-sm font-medium text-ink/80 sm:text-base">
                Create your free account in 30 seconds and set up your skills.
              </p>
            </div>
            <Link
              href="/signup"
              className="sticker-pill inline-flex h-12 shrink-0 items-center gap-2 bg-charcoal px-6 text-sm font-extrabold text-white"
            >
              <span>Join PeerConnect</span>
              <ArrowRight className="h-4 w-4 stroke-[2.5]" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
