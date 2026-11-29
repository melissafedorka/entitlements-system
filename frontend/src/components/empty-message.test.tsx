import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { EmptyMessage } from "@/components/empty-message";

it("shows the message", () => {
  render(<EmptyMessage message="No users yet" />);
  expect(screen.getByText("No users yet")).toBeInTheDocument();
});
