import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ErrorAlert } from "@/components/error-alert";

it("announces the message and asks the user to try again", () => {
  render(<ErrorAlert message="Couldn't load users" />);
  const alert = screen.getByRole("alert");
  expect(alert).toHaveTextContent("Couldn't load users");
  expect(alert).toHaveTextContent("Please try again.");
});
