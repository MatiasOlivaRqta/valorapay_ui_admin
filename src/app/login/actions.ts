"use server";

import { redirect } from "next/navigation";
import type { LoginFormState } from "@/components/LoginForm";
import { ApiError } from "@/services/apiClient";
import { logIn } from "@/services/auth";
import { setAdminSession } from "@/session/adminSession";

export async function logInAction(
  _prevState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const emailInput = formData.get("email");
  const passwordInput = formData.get("password");
  const email = typeof emailInput === "string" ? emailInput : "";
  const password = typeof passwordInput === "string" ? passwordInput : "";

  try {
    const accessToken = await logIn(email, password);
    await setAdminSession(accessToken.token, new Date(accessToken.expires_at));
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.code === "INVALID_CREDENTIALS") {
        return { email, formError: "Invalid credentials." };
      }

      if (error.code === "TOO_MANY_LOGIN_ATTEMPTS") {
        return { email, formError: "Too many failed attempts. Try again later." };
      }

      if (
        error.code === "VALIDATION_ERROR" &&
        (error.errors?.email || error.errors?.password)
      ) {
        return {
          email,
          fieldErrors: {
            email: error.errors?.email,
            password: error.errors?.password,
          },
        };
      }
    }

    return {
      email,
      formError: "Something went wrong. Please try again.",
    };
  }

  redirect("/");
}
