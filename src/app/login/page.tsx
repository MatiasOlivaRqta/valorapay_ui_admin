import type { Metadata } from "next";
import { AuthLayout } from "@/components/AuthLayout";
import { LoginForm } from "@/components/LoginForm";
import { logInAction } from "./actions";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <AuthLayout
      title="Sign in"
      description="Enter your email and password to access administration."
      titleId="sign-in-title"
    >
      <LoginForm action={logInAction} />
    </AuthLayout>
  );
}
