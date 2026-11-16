import "server-only";

import { headers } from "next/headers";

const REQUEST_TIMEOUT_MS = 10_000;

type ApiRequestInit = {
  method?: "GET" | "POST" | "DELETE" | "PATCH" | "PUT";
  body?: unknown;
  token?: string;
};

type PaginationMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

type PaginatedResponse<T, M extends PaginationMeta = PaginationMeta> = {
  data: T[];
  meta: M;
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  init?: ApiRequestInit,
): Promise<T> {
  const envelope = await requestEnvelope<{ data: T }>(path, init);
  return envelope.data;
}

export async function apiPaginatedRequest<T, M extends PaginationMeta = PaginationMeta>(
  path: string,
  init?: ApiRequestInit,
): Promise<PaginatedResponse<T, M>> {
  const envelope = await requestEnvelope<PaginatedResponse<T, M>>(path, init);
  return { data: envelope.data, meta: envelope.meta };
}

async function requestEnvelope<T>(
  path: string,
  init?: ApiRequestInit,
): Promise<T> {
  const API_URL = process.env.API_URL;
  const PROXY_SECRET = process.env.PROXY_SECRET;

  if (!API_URL) {
    throw new Error("API_URL environment variable is required.");
  }

  const forwardedIp = (await headers())
    .get("x-forwarded-for")
    ?.split(",")
    .pop()
    ?.trim();

  const response = await fetch(`${API_URL}/api/v1${path}`, {
    method: init?.method ?? "GET",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(forwardedIp ? { "X-Forwarded-For": forwardedIp } : {}),
      ...(PROXY_SECRET ? { "X-Proxy-Secret": PROXY_SECRET } : {}),
      ...(init?.token !== undefined
        ? { Authorization: `Bearer ${init.token}` }
        : {}),
    },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  let envelope: {
    message: string;
    data: unknown;
    errors?: Record<string, string[]>;
    code?: string;
  };

  try {
    envelope = await response.json();
  } catch {
    throw new ApiError(
      "Unexpected response from the API.",
      response.status,
      "UNKNOWN_ERROR",
    );
  }

  if (!response.ok) {
    throw new ApiError(
      envelope.message,
      response.status,
      envelope.code ?? "UNKNOWN_ERROR",
      envelope.errors,
    );
  }

  return envelope as T;
}
