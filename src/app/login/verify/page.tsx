import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/AuthLayout";
import { TwoFactorCodeForm } from "@/components/TwoFactorCodeForm";
import { readTwoFactorSession } from "@/session/twoFactorSession";
import { verifyTwoFactorChallengeAction } from "../two-factor-actions";

export const metadata: Metadata = {
  title: "Two-factor authentication",
};

export default async function TwoFactorVerifyPage() {
  const token = await readTwoFactorSession();

  if (!token) {
    redirect("/login");
  }

  return (
    <AuthLayout
      title="Two-factor authentication"
      description="Enter the 6-digit code from your authenticator app, or use a recovery code."
      titleId="two-factor-verify-title"
    >
      <TwoFactorCodeForm
        action={verifyTwoFactorChallengeAction}
        allowRecoveryCode
      />
    </AuthLayout>
  );
}
