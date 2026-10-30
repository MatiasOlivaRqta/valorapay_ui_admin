import "server-only";

import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE } from "./sessionCookie";

const ADMIN_SESSION_PATH = "/";

export async function readAdminSession(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
}

export async function setAdminSession(
  token: string,
  expiresAt: Date,
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: ADMIN_SESSION_PATH,
    expires: expiresAt,
  });
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete({ name: ADMIN_SESSION_COOKIE, path: ADMIN_SESSION_PATH });
}
