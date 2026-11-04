import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/AuthLayout";
import { TwoFactorCodeForm } from "@/components/TwoFactorCodeForm";
import { ApiError } from "@/services/apiClient";
import { startTwoFactorLinking } from "@/services/twoFactor";
import { readAdminSession } from "@/session/adminSession";
import { readTwoFactorSession } from "@/session/twoFactorSession";
import { confirmTwoFactorLinkingAction } from "../two-factor-actions";

export const metadata: Metadata = {
  title: "Set up two-factor authentication",
};

export default async function TwoFactorSetupPage() {
  const token = await readTwoFactorSession();

  const setupComplete = !token && Boolean(await readAdminSession());

  if (!token && !setupComplete) {
    redirect("/login");
  }

  let qrCode: string | undefined;

  if (token) {
    try {
      const result = await startTwoFactorLinking(token);
      qrCode = result.qr_code;
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === "UNAUTHENTICATED" || error.code === "FORBIDDEN") {
          redirect("/login");
        }

        if (error.code === "TWO_FACTOR_ALREADY_ENABLED") {
          redirect("/login/verify");
        }
      }

      throw error;
    }
  }

  return (
    <AuthLayout
      title="Set up two-factor authentication"
      description={
        setupComplete
          ? "Keep your recovery codes somewhere safe for future logins."
          : "Scan the QR code with your authenticator app, then enter the 6-digit code it shows."
      }
      titleId="two-factor-setup-title"
    >
      <TwoFactorCodeForm
        qrCode={qrCode}
        setupComplete={setupComplete}
        action={confirmTwoFactorLinkingAction}
      />
    </AuthLayout>
  );
}
