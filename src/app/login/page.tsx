import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";
import { logInAction } from "./actions";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <aside className="hidden border-r border-ink-muted/20 bg-ink px-16 py-20 text-on-ink lg:flex lg:items-center xl:px-24">
        <div className="max-w-sm">
          <p className="font-display text-6xl font-medium tracking-tight xl:text-7xl">
            ValorePay
          </p>
          <div className="mt-8 h-px w-16 bg-ink-accent" />
          <p className="mt-6 text-xs font-medium tracking-[0.2em] text-ink-accent uppercase">
            Administration
          </p>
          <p className="mt-8 max-w-xs text-sm leading-7 text-ink-muted">
            Secure access for the ValorePay operations team.
          </p>
        </div>
      </aside>

      <section
        aria-labelledby="sign-in-title"
        className="flex items-center justify-center px-6 py-12 sm:px-12 lg:py-20"
      >
        <div className="w-full max-w-[380px]">
          <div className="mb-14 lg:hidden">
            <p className="font-display text-4xl font-medium tracking-tight">
              ValorePay
            </p>
            <div className="mt-5 h-px w-12 bg-accent" />
            <p className="mt-4 text-xs font-medium tracking-[0.2em] text-accent uppercase">
              Administration
            </p>
          </div>

          <header className="mb-8">
            <h1 id="sign-in-title" className="font-display text-4xl font-semibold">
              Sign in
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Enter your email and password to access administration.
            </p>
          </header>

          <LoginForm action={logInAction} />
        </div>
      </section>
    </main>
  );
}
