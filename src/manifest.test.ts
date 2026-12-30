import { describe, expect, test } from "bun:test";
import rawStock from "./fixtures/weather-manifest.json";
import { PUBLISH_LIMITS, SIDECAR_LIMITS } from "./sidecars";
import {
  EXAMPLE_STATE_MAX,
  PublishBodySchema,
  PublishRequestSchema,
  publishManifestSchema,
  WIDGET_FIELD_LIMITS,
  WIDGET_SCOPE_PATTERN,
  widgetManifestSchema,
} from "./manifest";

const stock = rawStock as Record<string, unknown>;
const nest = (levels: number): Record<string, unknown> => {
  let value: Record<string, unknown> = {};
  for (let i = 1; i < levels; i++) value = { a: value };
  return value;
};
const keys = (count: number) =>
  Object.fromEntries(Array.from({ length: count }, (_, i) => [`k${i}`, i]));
const messages = (result: { error?: { issues: { message: string }[] } }) =>
  result.error?.issues.map((i) => i.message) ?? [];

const baseManifest = {
  name: "Clock",
  minSize: { w: 1, h: 1 },
  maxSize: { w: 4, h: 4 },
  sdkVersion: "^1.0.0",
};

describe("widgetManifestSchema", () => {
  test("accepts a minimal manifest", () => {
    expect(widgetManifestSchema.safeParse(baseManifest).success).toBe(true);
  });

  test("strips unknown keys", () => {
    expect(widgetManifestSchema.parse({ ...stock, homepage: "https://x.y" })).not.toHaveProperty(
      "homepage",
    );
  });

  test("keeps every field the stock manifest carries", () => {
    expect(widgetManifestSchema.parse(stock) as unknown).toEqual(stock);
  });

  test("an example published with only a label still reads", () => {
    expect(widgetManifestSchema.safeParse({ ...stock, examples: [{ label: "a" }] }).success).toBe(
      true,
    );
  });

  test("a manifest past the write caps still reads", () => {
    expect(widgetManifestSchema.safeParse({ ...stock, schema: nest(30) }).success).toBe(true);
  });

  test("declares defaultSize (previously only in the TS interface, hidden by passthrough)", () => {
    const result = widgetManifestSchema.safeParse({
      ...baseManifest,
      defaultSize: { w: 2, h: 2 },
    });
    expect(result.success).toBe(true);
    expect(
      widgetManifestSchema.safeParse({ ...baseManifest, defaultSize: { w: 0, h: 2 } }).success,
    ).toBe(false);
  });

  test("accepts a manifest carrying round-trip keys and drops them", () => {
    const result = widgetManifestSchema.parse({
      ...baseManifest,
      tag: "glasshome-clock",
      version: "1.0.0",
      scope: "glasshome",
      permissions: [],
    });
    expect(result).toEqual({ ...baseManifest, permissions: [] });
  });

  test("rejects malformed capabilities", () => {
    expect(
      widgetManifestSchema.safeParse({
        ...baseManifest,
        capabilities: [{ domain: "light" }],
      }).success,
    ).toBe(false);
  });
});

describe("publishManifestSchema", () => {
  test("the stock manifest passes the write form", () => {
    expect(publishManifestSchema.safeParse(stock).success).toBe(true);
  });

  test("the write form refuses a minSize past maxSize and a defaultSize outside them", () => {
    const issues = (manifest: unknown) => {
      const parsed = publishManifestSchema.safeParse(manifest);
      return parsed.success ? [] : parsed.error.issues.map((issue) => issue.path.join("."));
    };
    const sizes = { minSize: { w: 2, h: 2 }, maxSize: { w: 4, h: 4 }, defaultSize: { w: 3, h: 3 } };
    expect(issues({ ...stock, ...sizes, minSize: { w: 5, h: 2 } })).toEqual(["minSize"]);
    expect(issues({ ...stock, ...sizes, defaultSize: { w: 1, h: 3 } })).toEqual(["defaultSize"]);
    expect(issues({ ...stock, ...sizes, defaultSize: { w: 4, h: 4 } })).toEqual([]);
  });

  test("the write form refuses unknown keys", () => {
    expect(publishManifestSchema.safeParse({ ...stock, homepage: "https://x.y" }).success).toBe(
      false,
    );
  });

  test("the write form refuses the round-trip keys a legacy CLI wrote", () => {
    expect(publishManifestSchema.safeParse({ ...stock, version: "1.1.0" }).success).toBe(false);
  });

  test("the write form refuses a needs field (R-51)", () => {
    expect(publishManifestSchema.safeParse({ ...stock, needs: ["home-assistant"] }).success).toBe(
      false,
    );
  });

  test("schema deeper than 24 levels is refused", () => {
    expect(publishManifestSchema.safeParse({ ...stock, schema: nest(25) }).success).toBe(false);
    expect(publishManifestSchema.safeParse({ ...stock, schema: nest(24) }).success).toBe(true);
  });

  test("defaultConfig past the byte cap is refused", () => {
    const big = { text: "x".repeat(WIDGET_FIELD_LIMITS.jsonBytes) };
    expect(publishManifestSchema.safeParse({ ...stock, defaultConfig: big }).success).toBe(false);
  });

  test("extensions past 16 keys are refused", () => {
    expect(publishManifestSchema.safeParse({ ...stock, extensions: keys(16) }).success).toBe(true);
    expect(publishManifestSchema.safeParse({ ...stock, extensions: keys(17) }).success).toBe(false);
  });

  test("an extension key must be a lowercase word", () => {
    expect(publishManifestSchema.safeParse({ ...stock, extensions: { Bad: 1 } }).success).toBe(
      false,
    );
  });

  test("extensions past 4096 bytes are refused", () => {
    const extensions = { note: "x".repeat(WIDGET_FIELD_LIMITS.extensionsBytes) };
    expect(publishManifestSchema.safeParse({ ...stock, extensions }).success).toBe(false);
  });

  test("more than 20 examples are refused", () => {
    const example = { label: "a", size: { w: 1, h: 1 }, config: {} };
    const examples = Array.from({ length: 21 }, () => example);
    expect(publishManifestSchema.safeParse({ ...stock, examples }).success).toBe(false);
  });

  test("more than 32 capabilities are refused", () => {
    const capabilities = Array.from({ length: 33 }, () => ({ domain: "light", access: "read" }));
    expect(publishManifestSchema.safeParse({ ...stock, capabilities }).success).toBe(false);
  });

  test("an icon past 256 characters is refused", () => {
    expect(publishManifestSchema.safeParse({ ...stock, icon: "i".repeat(257) }).success).toBe(
      false,
    );
  });

  test("a whole manifest past 262144 bytes is refused", () => {
    const description = "x".repeat(WIDGET_FIELD_LIMITS.description);
    const bulk = { text: "z".repeat(WIDGET_FIELD_LIMITS.jsonBytes - 100) };
    const result = publishManifestSchema.safeParse({
      ...stock,
      description,
      schema: bulk,
      defaultConfig: bulk,
    });
    expect(result.success).toBe(false);
    expect(messages(result)).toContain(
      `Must serialize to at most ${WIDGET_FIELD_LIMITS.manifestBytes} bytes`,
    );
  });

  test("text, list and label fields past their caps are refused", () => {
    const refused = (patch: Record<string, unknown>) =>
      publishManifestSchema.safeParse({ ...stock, ...patch }).success;
    const label = (text: string) => [{ label: text, size: { w: 1, h: 1 }, config: {} }];
    expect(refused({ description: "d".repeat(WIDGET_FIELD_LIMITS.description + 1) })).toBe(false);
    expect(refused({ license: "l".repeat(WIDGET_FIELD_LIMITS.license + 1) })).toBe(false);
    expect(refused({ permissions: Array.from({ length: 33 }, () => "network") })).toBe(false);
    expect(refused({ permissions: ["p".repeat(WIDGET_FIELD_LIMITS.permissionChars + 1)] })).toBe(
      false,
    );
    expect(refused({ examples: label("e".repeat(WIDGET_FIELD_LIMITS.exampleLabel + 1)) })).toBe(
      false,
    );
    expect(refused({ examples: label("e".repeat(WIDGET_FIELD_LIMITS.exampleLabel)) })).toBe(true);
  });

  test("the write form needs size and config on an example", () => {
    expect(publishManifestSchema.safeParse({ ...stock, examples: [{ label: "a" }] }).success).toBe(
      false,
    );
  });

  test("a missing grant answers capabilities_required", () => {
    const result = publishManifestSchema.safeParse({
      ...stock,
      sdkVersion: "^2.0.0",
      capabilities: undefined,
    });
    expect(result.success).toBe(false);
    expect(messages(result)).toContain("capabilities_required");
  });

  test("a missing grant beside an unknown key still answers capabilities_required", () => {
    const result = publishManifestSchema.safeParse({
      ...stock,
      homepage: "https://x.y",
      capabilities: undefined,
    });
    expect(messages(result)).toContain("capabilities_required");
  });

  test("1.x manifest without capabilities is rejected", () => {
    expect(publishManifestSchema.safeParse(baseManifest).success).toBe(false);
  });

  test("1.x manifest with empty capabilities is accepted", () => {
    expect(publishManifestSchema.safeParse({ ...baseManifest, capabilities: [] }).success).toBe(
      true,
    );
  });

  test("pre-1.0 manifest without capabilities is accepted (legacy)", () => {
    expect(publishManifestSchema.safeParse({ ...baseManifest, sdkVersion: "^0.5.2" }).success).toBe(
      true,
    );
  });
});

describe("publish request names and versions", () => {
  const request = {
    action: "request",
    scope: "glasshome",
    name: "binary-sensor",
    displayName: "Binary Sensor",
    manifest: stock,
    files: [{ path: "index.js", sha256: "a".repeat(64), bytes: 1000 }],
    bump: "minor",
  };
  const accepts = (patch: Record<string, unknown>) =>
    PublishRequestSchema.safeParse({ ...request, ...patch }).success;

  test("accepts a plain name and a bump or a semver version", () => {
    expect(accepts({})).toBe(true);
    expect(accepts({ bump: undefined, version: "1.0.0-beta.1" })).toBe(true);
  });

  test("refuses names that could leave their path segment", () => {
    for (const name of ["..", "%2e%2e", "a/b", "A", "-a", "a".repeat(65), ""]) {
      expect(accepts({ name })).toBe(false);
    }
  });

  test("refuses versions that are not strict semver", () => {
    for (const version of ["..", "../x", "v1.0.0", "1.0", "1.0.0/..", `1.0.0-${"a".repeat(64)}`]) {
      expect(accepts({ bump: undefined, version })).toBe(false);
    }
  });
});

describe("publish request bump and files", () => {
  const body = {
    action: "request",
    scope: "glasshome",
    name: "weather",
    displayName: "Weather",
    manifest: stock,
    files: [{ path: "index.js", sha256: "a".repeat(64), bytes: 1000 }],
  };
  const accepts = (patch: Record<string, unknown>) =>
    PublishRequestSchema.safeParse({ ...body, ...patch }).success;
  const js = (bytes: number) => ({ path: "index.js", sha256: "a".repeat(64), bytes });

  test("carries exactly one of bump and version", () => {
    expect(accepts({ bump: "minor" })).toBe(true);
    expect(accepts({})).toBe(false);
    expect(accepts({ bump: "minor", version: "1.0.0" })).toBe(false);
    expect(accepts({ bump: "keep" })).toBe(false);
  });

  test("lists exactly one index.js and at most one index.css", () => {
    expect(accepts({ bump: "patch", files: [] })).toBe(false);
    expect(accepts({ bump: "patch", files: [js(1), js(2)] })).toBe(false);
    const css = { path: "index.css", sha256: "b".repeat(64), bytes: 10 };
    expect(accepts({ bump: "patch", files: [js(1), css] })).toBe(true);
    expect(accepts({ bump: "patch", files: [js(1), css, css] })).toBe(false);
  });

  test("caps the bundle, the stylesheet and the total", () => {
    expect(accepts({ bump: "patch", files: [js(PUBLISH_LIMITS.bundleBytes)] })).toBe(true);
    expect(accepts({ bump: "patch", files: [js(PUBLISH_LIMITS.bundleBytes + 1)] })).toBe(false);
    const css = (bytes: number) => ({ path: "index.css", sha256: "b".repeat(64), bytes });
    expect(
      accepts({ bump: "patch", files: [js(1), css(PUBLISH_LIMITS.stylesheetBytes + 1)] }),
    ).toBe(false);
    const hero = (n: number) => ({
      path: `files/h${n}.png`,
      sha256: "c".repeat(64),
      bytes: 2_000_000,
    });
    const many = [js(1), ...Array.from({ length: 6 }, (_, n) => hero(n))];
    expect(accepts({ bump: "patch", files: many })).toBe(false);
  });

  test("refuses a path outside the file grammar and any unknown key", () => {
    const stray = { path: "notes.txt", sha256: "c".repeat(64), bytes: 1 };
    expect(accepts({ bump: "patch", files: [js(1), stray] })).toBe(false);
    expect(accepts({ bump: "patch", bundleSize: 3 })).toBe(false);
  });

  test("the files list stops at the sidecar limit plus the two bundle files", () => {
    const hero = (n: number) => ({ path: `files/h${n}.png`, sha256: "c".repeat(64), bytes: 1 });
    const sidecars = (count: number) => Array.from({ length: count }, (_, n) => hero(n));
    const atLimit = [js(1), ...sidecars(SIDECAR_LIMITS.files)];
    expect(accepts({ bump: "patch", files: [...atLimit, { ...js(1), path: "index.css" }] })).toBe(
      true,
    );
    const over = [...atLimit, { ...js(1), path: "index.css" }, hero(SIDECAR_LIMITS.files)];
    expect(accepts({ bump: "patch", files: over })).toBe(false);
    expect(
      PublishBodySchema.safeParse({ action: "confirm", versionId: "v", files: over }).success,
    ).toBe(false);
  });

  test("confirm carries the versionId and the files list", () => {
    const confirm = { action: "confirm", versionId: "v", files: [js(1)] };
    expect(PublishBodySchema.safeParse(confirm).success).toBe(true);
    expect(PublishBodySchema.safeParse({ action: "confirm", versionId: "v" }).success).toBe(false);
  });
});

describe("publish request release notes", () => {
  const notesOf = (releaseNotes?: unknown) => {
    const parsed = PublishRequestSchema.safeParse({
      action: "request",
      scope: "glasshome",
      name: "weather",
      displayName: "Weather",
      manifest: stock,
      files: [{ path: "index.js", sha256: "a".repeat(64), bytes: 1000 }],
      bump: "minor",
      ...(releaseNotes === undefined ? {} : { releaseNotes }),
    });
    return parsed.success ? parsed.data.releaseNotes : "refused";
  };

  test("are optional, and trimmed at both ends with their own lines kept", () => {
    expect(notesOf()).toBeUndefined();
    expect(notesOf("  Rain shows by the hour.\n\nFaster start.\n")).toBe(
      "Rain shows by the hour.\n\nFaster start.",
    );
  });

  test("run from 1 to 4000 characters once trimmed", () => {
    expect(notesOf("a".repeat(4000))).toHaveLength(4000);
    expect(notesOf(` ${"a".repeat(4000)} `)).toHaveLength(4000);
    for (const refused of ["a".repeat(4001), "", "  \n ", null, 3]) {
      expect(notesOf(refused)).toBe("refused");
    }
  });
});

test("the scope pattern is the contract's one scope grammar", () => {
  expect(WIDGET_SCOPE_PATTERN.test("glasshome")).toBe(true);
  expect(WIDGET_SCOPE_PATTERN.test("-x")).toBe(false);
});

describe("example setup", () => {
  const setup = { at: "2026-06-21T23:00:00Z", state: { "cover.garage_door": "open" } };
  const withExample = (patch: Record<string, unknown>) => ({
    ...baseManifest,
    capabilities: [],
    examples: [{ size: { w: 2, h: 2 }, config: {}, ...patch }],
  });

  test("an example's at and state survive the publish form", () => {
    const parsed = publishManifestSchema.parse(withExample(setup));
    expect(parsed.examples?.[0]).toMatchObject(setup);
    const request = PublishRequestSchema.parse({
      action: "request",
      scope: "glasshome",
      name: "area",
      displayName: "Area",
      manifest: withExample(setup),
      files: [{ path: "index.js", sha256: "a".repeat(64), bytes: 1000 }],
      bump: "minor",
    });
    expect(request.manifest.examples?.[0]).toMatchObject(setup);
  });

  test("the read form keeps them too", () => {
    expect(widgetManifestSchema.parse(withExample(setup)).examples?.[0]).toMatchObject(setup);
  });

  test("the publish form refuses a state past the cap, a bad word, a bad id and an at without offset", () => {
    const refuses = (patch: Record<string, unknown>) =>
      publishManifestSchema.safeParse(withExample(patch)).success === false;
    const tooMany = Object.fromEntries(
      Array.from({ length: EXAMPLE_STATE_MAX + 1 }, (_, i) => [`light.l${i}`, "on"]),
    );
    expect(refuses({ state: tooMany })).toBe(true);
    expect(refuses({ state: { "cover.garage_door": "Open" } })).toBe(true);
    expect(refuses({ state: { cover: "open" } })).toBe(true);
    expect(refuses({ at: "2026-06-21T23:00:00" })).toBe(true);
  });

  test("the read form keeps an example whose setup it cannot read, without that setup", () => {
    const tooMany = Object.fromEntries(
      Array.from({ length: EXAMPLE_STATE_MAX + 1 }, (_, i) => [`light.l${i}`, "on"]),
    );
    for (const patch of [
      { state: tooMany },
      { state: { "cover.garage_door": { position: 40 } } },
      { at: "2026-06-21T23:00:00" },
    ]) {
      const parsed = widgetManifestSchema.safeParse(withExample(patch));
      expect(parsed.success).toBe(true);
      expect(parsed.data?.examples?.[0]).toEqual({ size: { w: 2, h: 2 }, config: {} });
    }
  });
});
