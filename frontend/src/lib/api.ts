import createClient from "openapi-fetch";
import type { components, paths } from "@/types/api";

type ValidationError = components["schemas"]["ValidationError"];

export const api = createClient<paths>({ baseUrl: "/api" });

export const SWR_KEYS = {
  users: (asOf?: string) => ["users", asOf ?? null] as const,
  userSubscriptions: (userId: number, asOf?: string) =>
    ["users", userId, "subscriptions", asOf ?? null] as const,
  userEntitlements: (userId: number, asOf?: string) =>
    ["users", userId, "entitlements", asOf ?? null] as const,
};

function formatDetail(detail: unknown) {
  if (!Array.isArray(detail)) return String(detail);
  return (detail as ValidationError[])
    .map(({ loc, msg }) => `${loc.at(-1)}: ${msg}`)
    .join(", ");
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: unknown,
  ) {
    const detail =
      typeof body === "object" && body !== null && "detail" in body
        ? formatDetail(body.detail)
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
