import "server-only";

import { cookies } from "next/headers";
import { ADMIN_TWO_FACTOR_COOKIE } from "./sessionCookie";

const TWO_FACTOR_SESSION_PATH = "/";

export async function readTwoFactorSession(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_TWO_FACTOR_COOKIE)?.value;
}

export async function setTwoFactorSession(
  token: string,
  expiresAt: Date,
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_TWO_FACTOR_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: TWO_FACTOR_SESSION_PATH,
    expires: expiresAt,
  });
}

export async function clearTwoFactorSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete({
    name: ADMIN_TWO_FACTOR_COOKIE,
    path: TWO_FACTOR_SESSION_PATH,
  });
}
