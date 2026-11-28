import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ArticlePreview } from "@/components/article-preview";
import { useUserEntitlements } from "@/hooks/use-user-entitlements";
import { useUsers } from "@/hooks/use-users";
import { FeatureCode } from "@/types";

vi.mock("@/hooks/use-user-entitlements", () => ({
  useUserEntitlements: vi.fn(),
}));
vi.mock("@/hooks/use-users", () => ({ useUsers: vi.fn() }));

const USER = { id: 1, name: "Ada Lovelace", email: "ada@example.com" };
const ALL_FEATURES = Object.values(FeatureCode);

type EntitlementsState = {
  data?: { features: FeatureCode[] };
  error?: Error;
  isLoading?: boolean;
};

function renderPreview(state: EntitlementsState) {
  vi.mocked(useUserEntitlements).mockReturnValue({
    isLoading: false,
    ...state,
  } as unknown as ReturnType<typeof useUserEntitlements>);
  return render(<ArticlePreview userId={USER.id} />);
}

function renderWithFeatures(...features: FeatureCode[]) {
  return renderPreview({ data: { features } });
}

const FIRST_PARAGRAPH = /could soon run trains later on weekend nights/;
const LATER_PARAGRAPH = /public comment period before a final vote/;
const PAYWALL = "Subscribe to keep reading";

beforeEach(() => {
  vi.mocked(useUsers).mockReturnValue({
    data: [USER],
  } as unknown as ReturnType<typeof useUsers>);
});

describe("ArticlePreview", () => {
  it("shows a skeleton and no article while loading", () => {
    renderPreview({ isLoading: true });
    expect(screen.queryByText(FIRST_PARAGRAPH)).not.toBeInTheDocument();
    expect(screen.queryByText("Features")).not.toBeInTheDocument();
  });

  it("shows the error message when entitlements fail to load", () => {
    renderPreview({ error: new Error("Network down") });
    expect(
      screen.getByText(/Couldn.t load entitlements: Network down/),
    ).toBeInTheDocument();
  });

  it("shows who is signed in", () => {
    renderWithFeatures();
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
  });

  describe("web access", () => {
    it("shows the full article without a paywall", () => {
      renderWithFeatures(FeatureCode.web_access);
      expect(screen.getByText(FIRST_PARAGRAPH)).toBeInTheDocument();
      expect(screen.getByText(LATER_PARAGRAPH)).toBeInTheDocument();
      expect(screen.queryByText(PAYWALL)).not.toBeInTheDocument();
    });

    it("without it, shows only the first paragraph and the paywall", () => {
      renderWithFeatures();
      expect(screen.getByText(FIRST_PARAGRAPH)).toBeInTheDocument();
      expect(screen.queryByText(LATER_PARAGRAPH)).not.toBeInTheDocument();
      expect(screen.getByText(PAYWALL)).toBeInTheDocument();
    });
  });

  describe("ads", () => {
    it("shows a top and an in-article ad to readers without ad-free", () => {
      renderWithFeatures(FeatureCode.web_access);
      expect(screen.getAllByText("Advertisement")).toHaveLength(2);
    });

    it("shows only the top ad behind the paywall", () => {
      renderWithFeatures();
      expect(screen.getAllByText("Advertisement")).toHaveLength(1);
    });

    it("hides all ads with ad-free", () => {
      renderWithFeatures(FeatureCode.web_access, FeatureCode.ad_free);
      expect(screen.queryByText("Advertisement")).not.toBeInTheDocument();
    });
  });

  describe("print delivery", () => {
    it("shows the delivery notice when included", () => {
      renderWithFeatures(FeatureCode.print_delivery);
      expect(
        screen.getByText("Your next print edition is on its way"),
      ).toBeInTheDocument();
    });

    it("hides the delivery notice otherwise", () => {
      renderWithFeatures(FeatureCode.web_access);
      expect(
        screen.queryByText("Your next print edition is on its way"),
      ).not.toBeInTheDocument();
    });
  });

  describe("feature checklist", () => {
    it("lists every active feature", () => {
      renderWithFeatures(...ALL_FEATURES);
      for (const label of ["Web access", "Ad-free", "Print delivery"]) {
        expect(screen.getByText(label)).toBeInTheDocument();
      }
    });

    it("says so when there are no active features", () => {
      renderWithFeatures();
      expect(screen.getByText("No active features")).toBeInTheDocument();
    });
  });
});
