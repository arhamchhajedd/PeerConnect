/**
 * Static content definitions and Schema.org JSON-LD builder for the landing page.
 */

import {
  Atom,
  Briefcase,
  Calculator,
  Code2,
  Compass,
  Globe,
  Mic,
  Music,
  Palette,
  Send,
  Sparkles,
  Star,
} from "lucide-react";

export const SUBJECT_CHIPS = [
  { name: "Coding & Tech", icon: Code2, bg: "bg-lavender-soft" },
  { name: "Math & Science", icon: Calculator, bg: "bg-cream" },
  { name: "Languages", icon: Globe, bg: "bg-peach" },
  { name: "Design & Creative", icon: Palette, bg: "bg-coral-soft" },
  { name: "Communication", icon: Mic, bg: "bg-teal-soft" },
  { name: "Business & Finance", icon: Briefcase, bg: "bg-cream" },
  { name: "Physics & Core", icon: Atom, bg: "bg-lavender-soft" },
  { name: "Music & Arts", icon: Music, bg: "bg-peach" },
] as const;

export const HOW_IT_WORKS_STEPS = [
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

export const FAQ_ITEMS = [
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

/**
 * Builds Schema.org `WebApplication` and `FAQPage` JSON-LD structured data.
 */
export function buildLandingStructuredData(
  siteUrl: string
): Record<string, unknown> {
  return {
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
}
