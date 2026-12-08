import { Sparkles } from "lucide-react";
import type { Metadata } from "next";
import type { ReactElement } from "react";

import { SignupForm } from "@/components/auth/signup-form";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export const metadata: Metadata = {
  title: "Sign up",
  description:
    "Create your free PeerConnect campus account to trade skills with complementary peers at your university.",
  alternates: {
    canonical: "/signup",
  },
};

export default function SignupPage(): ReactElement {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6"
      >
        <section className="sticker-card animate-fade-up w-full max-w-[440px] overflow-hidden bg-surface">
          <div className="border-b-2 border-ink bg-lavender px-6 py-5 sm:px-8">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[14px] border-2 border-ink bg-cream text-ink shadow-[2px_2px_0_#141414]">
              <Sparkles className="h-5 w-5 stroke-[2.5]" />
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-[-0.03em] text-white">
              Create your account
            </h1>
            <p className="mt-1 text-sm font-semibold text-white/90">
              Start with your email &amp; password — we&apos;ll set up your campus
              profile next.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <SignupForm />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
