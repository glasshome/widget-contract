import { describe, expect, test } from "bun:test";
import { checkSdkCompat } from "./version-compat";
import { historyAtRelease, sdkRelease } from "./sdk-version";

describe("sdkRelease", () => {
  test("a prerelease SDK reads as its release", () => {
    expect(sdkRelease("2.0.0-rc.1")).toBe("2.0.0");
    expect(sdkRelease("1.36.1")).toBe("1.36.1");
    expect(sdkRelease("not-a-version")).toBe("not-a-version");
  });

  test("a prerelease SDK mounts a widget whose range names its release", () => {
    expect(checkSdkCompat("2.0.0-rc.1", "^2.0.0")).toEqual({ kind: "mount" });
  });
});

describe("historyAtRelease", () => {
  test("a prerelease build's exports answer to its release", () => {
    const history = { "1.36.1": ["a"], "2.0.0-rc.1": ["a", "b"] };
    expect(historyAtRelease(history, "2.0.0-rc.1")["2.0.0"]).toEqual(["a", "b"]);
  });

  test("a release already recorded stays", () => {
    const history = { "2.0.0": ["a"], "2.0.0-rc.1": ["a", "b"] };
    expect(historyAtRelease(history, "2.0.0-rc.1")["2.0.0"]).toEqual(["a"]);
  });
});
