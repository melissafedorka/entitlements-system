import { describe, expect, it } from "vitest";
import { ApiError, SWR_KEYS, unwrap } from "@/lib/api";

function response(status: number) {
  return new Response(null, { status });
}

describe("SWR_KEYS", () => {
  const asOf = "2026-12-01T05:00:00.000Z";

  it("builds the users key with and without a date", () => {
    expect(SWR_KEYS.users()).toEqual(["users", null]);
    expect(SWR_KEYS.users(asOf)).toEqual(["users", asOf]);
  });

  it("builds per-user keys", () => {
    expect(SWR_KEYS.userSubscriptions(7)).toEqual([
      "users",
      7,
      "subscriptions",
      null,
    ]);
    expect(SWR_KEYS.userEntitlements(7, asOf)).toEqual([
      "users",
      7,
      "entitlements",
      asOf,
    ]);
  });

  it("gives equal keys for equal inputs, so mutate() matches the hooks", () => {
    expect(SWR_KEYS.users(asOf)).toEqual(SWR_KEYS.users(asOf));
    expect(SWR_KEYS.users(asOf)).not.toEqual(SWR_KEYS.users());
  });
});

describe("ApiError", () => {
  it("uses the FastAPI detail as the message", () => {
    const error = new ApiError(404, { detail: "User not found" });
    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe("User not found");
    expect(error.status).toBe(404);
    expect(error.body).toEqual({ detail: "User not found" });
  });

  it("lists the field and message of each validation error", () => {
    const error = new ApiError(422, {
      detail: [
        { loc: ["body", "name"], msg: "Too short" },
        { loc: ["body", "email"], msg: "Not an email" },
      ],
    });
    expect(error.message).toBe("name: Too short, email: Not an email");
  });

  it.each([null, undefined, "oops", { message: "no detail" }])(
    "falls back to the status when the body is %j",
    (body) => {
      expect(new ApiError(500, body).message).toBe(
        "Request failed with status 500",
      );
    },
  );
});

describe("unwrap", () => {
  it("returns data on success", () => {
    const data = { id: 1, name: "Ada" };
    expect(unwrap({ data, response: response(200) })).toBe(data);
  });

  it("throws an ApiError with the response status on error", () => {
    const call = () =>
      unwrap({ error: { detail: "Email taken" }, response: response(409) });
    expect(call).toThrow(ApiError);
    expect(call).toThrow("Email taken");
    try {
      call();
    } catch (error) {
      expect((error as ApiError).status).toBe(409);
    }
  });

  it("throws when there is no data", () => {
    expect(() => unwrap({ response: response(204) })).toThrow(ApiError);
  });
});
