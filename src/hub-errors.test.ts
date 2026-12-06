import { expect, test } from "bun:test";
import { HUB_ERROR_CODES } from "./hub-errors";

test("codes are snake case and include already_published", () => {
  expect(HUB_ERROR_CODES).toContain("already_published");
  for (const code of HUB_ERROR_CODES) expect(code).toMatch(/^[a-z]+(_[a-z]+)*$/);
});

test("codes are unique and sorted", () => {
  expect(new Set(HUB_ERROR_CODES).size).toBe(HUB_ERROR_CODES.length);
  expect([...HUB_ERROR_CODES].sort()).toEqual([...HUB_ERROR_CODES]);
});

test("the codes a publishing client meets include the auth and moderation answers", () => {
  expect(HUB_ERROR_CODES).toEqual(
    expect.arrayContaining(["unauthenticated", "moderation_removed", "version_not_found"]),
  );
});

test("the settings codes are listed", () => {
  expect(HUB_ERROR_CODES).toContain("migrate_step_required");
  expect(HUB_ERROR_CODES).toContain("config_version_lowered");
});
