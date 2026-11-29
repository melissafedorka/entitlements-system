import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { UserSubscriptions } from "@/components/user-subscriptions";
import { useUserSubscriptions } from "@/hooks/use-user-subscriptions";
import { ProductCode, SubscriptionStatus, type SubscriptionRead } from "@/types";

vi.mock("@/hooks/use-user-subscriptions", () => ({
  useUserSubscriptions: vi.fn(),
}));
vi.mock("@/hooks/use-subscription-mutations", () => ({
  useSubscriptionMutations: () => ({
    addSubscription: vi.fn(),
    revokeSubscription: vi.fn(),
  }),
}));

function renderSubscription(overrides: Partial<SubscriptionRead>) {
  const subscription: SubscriptionRead = {
    id: 1,
    product_code: ProductCode.digital,
    starts_at: "2026-01-01T12:00:00Z",
    expires_at: null,
    revoked_at: null,
    status: SubscriptionStatus.active,
    ...overrides,
  };
  vi.mocked(useUserSubscriptions).mockReturnValue({
    data: [subscription],
    isLoading: false,
  } as unknown as ReturnType<typeof useUserSubscriptions>);
  render(<UserSubscriptions userId={1} />);
}

function revokeButton() {
  return screen.queryByRole("button", { name: "Revoke subscription" });
}

describe("revoke button", () => {
  it.each([SubscriptionStatus.active, SubscriptionStatus.scheduled])(
    "is shown for %s subscriptions",
    (status) => {
      renderSubscription({ status });
      expect(revokeButton()).toBeInTheDocument();
    },
  );

  it.each([SubscriptionStatus.expired, SubscriptionStatus.revoked])(
    "is hidden for %s subscriptions",
    (status) => {
      renderSubscription({ status });
      expect(revokeButton()).not.toBeInTheDocument();
    },
  );

  // The status is as of the viewing date, so a subscription with a later
  // revocation date still reads as active or scheduled.
  it.each([
    [SubscriptionStatus.active, "Active"],
    [SubscriptionStatus.scheduled, "Scheduled"],
  ])(
    "is hidden for %s subscriptions that already have a revocation date",
    (status, label) => {
      renderSubscription({ status, revoked_at: "2026-06-01T12:00:00Z" });
      expect(screen.getByText(label)).toBeInTheDocument();
      expect(revokeButton()).not.toBeInTheDocument();
    },
  );
});
