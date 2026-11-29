import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { useSubmit } from "@/hooks/use-submit";

const setup = () => renderHook(() => useSubmit("Something went wrong")).result;

it("is submitting until the action settles", async () => {
  const result = setup();
  let finish = () => {};
  let submitted = Promise.resolve();
  act(() => {
    submitted = result.current.submit(() => new Promise((r) => (finish = r)));
  });
  expect(result.current.isSubmitting).toBe(true);

  await act(async () => {
    finish();
    await submitted;
  });
  expect(result.current.isSubmitting).toBe(false);
  expect(result.current.error).toBeNull();
});

it.each([
  [new Error("Email already exists"), "Email already exists"],
  ["not an Error", "Something went wrong"],
])("reports a failure with %s", async (thrown, message) => {
  const result = setup();
  await act(() => result.current.submit(() => Promise.reject(thrown)));
  expect(result.current.error).toBe(message);
  expect(result.current.isSubmitting).toBe(false);
});

it("clears the previous error on the next submit", async () => {
  const result = setup();
  await act(() => result.current.submit(() => Promise.reject(new Error("x"))));
  await act(() => result.current.submit(async () => {}));
  expect(result.current.error).toBeNull();
});
