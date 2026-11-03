import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLayout } from "@/components/AuthLayout";
import { LoginForm } from "@/components/LoginForm";
import { logInAction } from "./actions";

export const metadata: Metadata = {
  title: "Sign in",
};

const TWO_FACTOR_LOCKED_REASON = "two-factor-locked";
const TWO_FACTOR_LOCKED_NOTICE = "Too many wrong codes. Try again later.";

async function LoginFormWithNotice({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string | string[] }>;
}) {
  const { reason } = await searchParams;

  return (
    <LoginForm
      action={logInAction}
      notice={
        reason === TWO_FACTOR_LOCKED_REASON
          ? TWO_FACTOR_LOCKED_NOTICE
          : undefined
      }
    />
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string | string[] }>;
}) {
  return (
    <AuthLayout
      title="Sign in"
      description="Enter your email and password to access administration."
      titleId="sign-in-title"
    >
      <Suspense fallback={<LoginForm action={logInAction} />}>
        <LoginFormWithNotice searchParams={searchParams} />
      </Suspense>
    </AuthLayout>
  );
}
