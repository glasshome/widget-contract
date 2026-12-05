import { describe, expect, test } from "bun:test";
import { checkSdkCompat, requiresCapabilities } from "./version-compat";

describe("checkSdkCompat", () => {
  test("a host inside the range mounts", () => {
    expect(checkSdkCompat("2.0.0", "^2.0.0")).toEqual({ kind: "mount" });
    expect(checkSdkCompat("2.0.0", "*")).toEqual({ kind: "mount" });
    expect(checkSdkCompat("2.0.0-rc.1", "^2.0.0")).toEqual({ kind: "mount" });
    expect(checkSdkCompat("0.9.0-beta.2", "^0.9.0")).toEqual({ kind: "mount" });
  });

  test("a same-major newer floor blocks", () => {
    expect(checkSdkCompat("2.0.0", "^2.1.0")).toEqual({ kind: "block", reason: "too_old" });
    expect(checkSdkCompat("1.2.0", "1.3.0")).toEqual({ kind: "block", reason: "too_old" });
  });

  test("another major blocks", () => {
    expect(checkSdkCompat("2.0.0", "^1.36.0")).toEqual({ kind: "block", reason: "major" });
    expect(checkSdkCompat("0.5.0", "^0.4.0")).toEqual({ kind: "block", reason: "major" });
    expect(checkSdkCompat("0.8.0", "^0.9.0")).toEqual({ kind: "block", reason: "major" });
  });

  test("an unparseable range or host blocks", () => {
    expect(checkSdkCompat("2.0.0", "banana")).toEqual({ kind: "block", reason: "unparseable" });
    expect(checkSdkCompat("garbage", "^2.0.0")).toEqual({ kind: "block", reason: "unparseable" });
  });
});

describe("requiresCapabilities", () => {
  test("1.x-only ranges require capabilities", () => {
    expect(requiresCapabilities("^1.0.0")).toBe(true);
    expect(requiresCapabilities("1.2.3")).toBe(true);
    expect(requiresCapabilities(">=1.0.0 <2.0.0")).toBe(true);
  });

  test("pre-1.0 ranges do not", () => {
    expect(requiresCapabilities("^0.5.0")).toBe(false);
    expect(requiresCapabilities(">=0.9.0")).toBe(false); // admits 0.9.x
  });

  test("wildcard and invalid ranges do not (rejected elsewhere)", () => {
    expect(requiresCapabilities("*")).toBe(false);
    expect(requiresCapabilities("garbage")).toBe(false);
  });
});
