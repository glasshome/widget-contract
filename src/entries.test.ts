import { expect, test } from "bun:test";

test("entries carry no internal helpers", async () => {
  expect(Object.keys(await import("./index"))).not.toContain("parseGridSize");
  expect(Object.keys(await import("./sdk-floor"))).not.toContain("importsOf");
  expect(Object.keys(await import("./sdk-floor"))).not.toContain("buildSdkVersion");
  expect(Object.keys(await import("./i18n"))).not.toContain("sanitizeValue");
  expect(Object.keys(await import("./catalog-keys")).sort()).toEqual(["localizeManifest"]);
  expect(Object.keys(await import("./catalog-reserved"))).not.toContain("localizeManifest");
});

test("capability wording is not served by the contract", async () => {
  expect(Object.keys(await import("./index"))).not.toContain("describeCapability");
  expect(Object.keys(await import("./capabilities"))).not.toContain("describeCapability");
  expect(Object.keys(await import("./capabilities"))).not.toContain("DOMAIN_LABELS");
});
