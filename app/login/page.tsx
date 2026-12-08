import { LogIn } from "lucide-react";
import type { Metadata } from "next";
import type { ReactElement } from "react";

import { LoginForm } from "@/components/auth/login-form";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { sanitizeRedirectPath } from "@/lib/validation/auth";

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Log in to your PeerConnect campus account to manage your skills and connect with peer study partners.",
  alternates: {
    canonical: "/login",
  },
};

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">): Promise<ReactElement> {
  const params = await searchParams;
  const rawNext = typeof params.next === "string" ? params.next : undefined;
  const nextPath = rawNext ? sanitizeRedirectPath(rawNext, "/dashboard") : undefined;
  const callbackError = params.error === "auth_callback_failed";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6"
      >
        <section className="sticker-card animate-fade-up w-full max-w-[440px] overflow-hidden bg-surface">
          <div className="border-b-2 border-ink bg-cream px-6 py-5 sm:px-8">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[14px] border-2 border-ink bg-mustard text-ink shadow-[2px_2px_0_#141414]">
              <LogIn className="h-5 w-5 stroke-[2.5]" />
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-[-0.03em] text-ink">
              Welcome back
            </h1>
            <p className="mt-1 text-sm font-medium text-muted-foreground">
              Log in to your PeerConnect campus account.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <LoginForm nextPath={nextPath} callbackError={callbackError} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
