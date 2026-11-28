import createClient from "openapi-fetch";
import type { paths } from "@/types/api";

export const api = createClient<paths>({ baseUrl: "/api" });

export const SWR_KEYS = {
  users: (asOf?: string) => ["users", asOf ?? null] as const,
  userSubscriptions: (userId: number, asOf?: string) =>
    ["users", userId, "subscriptions", asOf ?? null] as const,
  userEntitlements: (userId: number, asOf?: string) =>
    ["users", userId, "entitlements", asOf ?? null] as const,
};

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: unknown,
  ) {
    const detail =
      typeof body === "object" && body !== null && "detail" in body
        ? String((body as { detail: unknown }).detail)
        : `Request failed with status ${status}`;
    super(detail);
  }
}

export function unwrap<T>(result: {
  data?: T;
  error?: unknown;
  response: Response;
}): T {
  if (result.error !== undefined || result.data === undefined) {
    throw new ApiError(result.response.status, result.error);
  }
  return result.data;
}
