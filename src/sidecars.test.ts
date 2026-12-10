import { describe, expect, test } from "bun:test";
import { PublishBodySchema } from "./manifest";
import { BUNDLE_PATHS, SIDECAR_LIMITS, sidecarPathRefusal } from "./sidecars";

describe("sidecarPathRefusal", () => {
  test("an image under files/ and a shipped locale pass", () => {
    expect(sidecarPathRefusal("files/hero.png")).toBeNull();
    expect(sidecarPathRefusal("locales/fr.json")).toBeNull();
  });

  test.each([
    "files/../index.js",
    "files/HERO.PNG",
    "files/hero.gif",
    "files/a%2fb.png",
    "locales/__proto__.json",
    "files/.hidden.png",
  ])("%s is refused as grammar", (path) => {
    expect(sidecarPathRefusal(path)).toEqual({ kind: "grammar" });
  });

  test("the bundle files are reserved", () => {
    expect(sidecarPathRefusal("index.css")).toEqual({ kind: "reserved" });
    expect(sidecarPathRefusal("index.js")).toEqual({ kind: "reserved" });
    expect(sidecarPathRefusal(".env")).toEqual({ kind: "reserved" });
  });

  test("a locale outside the list is refused", () => {
    expect(sidecarPathRefusal("locales/en-XA.json")).toEqual({ kind: "locale" });
    expect(sidecarPathRefusal("locales/pt.json")).toEqual({ kind: "locale" });
  });
});

describe("publish fields", () => {
  const index = { path: "index.js", sha256: "a".repeat(64), bytes: 10 };
  const file = { path: "files/hero.png", sha256: "a".repeat(64), bytes: 5 };
  const request = {
    action: "request",
    scope: "glasshome",
    name: "climate",
    displayName: "Climate",
    manifest: {
      name: "Climate",
      minSize: { w: 1, h: 1 },
      maxSize: { w: 2, h: 2 },
      sdkVersion: "^1.0.0",
      capabilities: [],
    },
    bump: "patch",
    files: [index],
  };

  test("sidecar files ride in the one files list on request and confirm", () => {
    expect(PublishBodySchema.safeParse(request).success).toBe(true);
    expect(PublishBodySchema.safeParse({ ...request, files: [index, file] }).success).toBe(true);
    expect(
      PublishBodySchema.safeParse({ action: "confirm", versionId: "v", files: [index, file] })
        .success,
    ).toBe(true);
  });

  test("more files than the limit are refused", () => {
    const files = [index, ...Array.from({ length: SIDECAR_LIMITS.files + 2 }, () => file)];
    expect(PublishBodySchema.safeParse({ ...request, files }).success).toBe(false);
  });

  test("a malformed digest is refused", () => {
    expect(
      PublishBodySchema.safeParse({ ...request, files: [index, { ...file, sha256: "zz" }] })
        .success,
    ).toBe(false);
  });
});

test("the bundle paths are the two files every version ships", () => {
  expect(BUNDLE_PATHS).toEqual(["index.js", "index.css"]);
  for (const path of BUNDLE_PATHS) expect(sidecarPathRefusal(path)).toEqual({ kind: "reserved" });
});
