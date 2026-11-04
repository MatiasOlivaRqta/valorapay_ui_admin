"use server";

import { redirect } from "next/navigation";
import type { TwoFactorCodeFormState } from "@/components/TwoFactorCodeForm";
import { ApiError } from "@/services/apiClient";
import { verifyTwoFactorChallenge } from "@/services/auth";
import { confirmTwoFactorLinking } from "@/services/twoFactor";
import { setAdminSession } from "@/session/adminSession";
import {
  clearTwoFactorSession,
  readTwoFactorSession,
} from "@/session/twoFactorSession";
import type { components } from "@/types/api";

async function submitTwoFactorCode(
  formData: FormData,
  verify: (
    token: string,
    code: string,
  ) => Promise<
    | components["schemas"]["AccessTokenResource"]
    | components["schemas"]["TwoFactorLinkedResource"]
  >,
): Promise<TwoFactorCodeFormState> {
  const token = await readTwoFactorSession();

  if (!token) {
    redirect("/login");
  }

  const codeInput = formData.get("code");
  const code = typeof codeInput === "string" ? codeInput : "";

  let recoveryCodes: string[] | undefined;

  try {
    const accessToken = await verify(token, code);
    await setAdminSession(accessToken.token, new Date(accessToken.expires_at));
    await clearTwoFactorSession();
    if ("recovery_codes" in accessToken) {
      recoveryCodes = accessToken.recovery_codes;
    }
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.code === "TOO_MANY_TWO_FACTOR_ATTEMPTS") {
        await clearTwoFactorSession();
        redirect("/login?reason=two-factor-locked");
      }

      if (error.code === "INVALID_TWO_FACTOR_CODE") {
        return { formError: "The code is not valid. Try again with a new code." };
      }

      if (error.code === "VALIDATION_ERROR" && error.errors?.code) {
        return { fieldErrors: { code: error.errors.code } };
      }

      if (error.code === "UNAUTHENTICATED" || error.code === "FORBIDDEN") {
        await clearTwoFactorSession();
        redirect("/login");
      }

      if (
        error.code === "TWO_FACTOR_NOT_STARTED" ||
        error.code === "TWO_FACTOR_NOT_ENABLED"
      ) {
        redirect("/login/setup");
      }
    }

    return { formError: "Something went wrong. Please try again." };
  }

  if (recoveryCodes) {
    return { recoveryCodes };
  }

  redirect("/");
}

export async function confirmTwoFactorLinkingAction(
  _prevState: TwoFactorCodeFormState,
  formData: FormData,
): Promise<TwoFactorCodeFormState> {
  return submitTwoFactorCode(formData, confirmTwoFactorLinking);
}

export async function verifyTwoFactorChallengeAction(
  _prevState: TwoFactorCodeFormState,
  formData: FormData,
): Promise<TwoFactorCodeFormState> {
  return submitTwoFactorCode(formData, verifyTwoFactorChallenge);
}
