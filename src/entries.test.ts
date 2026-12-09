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

test("the README names an audience for every subpath", async () => {
  const pkg = JSON.parse(await Bun.file(new URL("../package.json", import.meta.url)).text()) as {
    exports: Record<string, unknown>;
  };
  const readme = await Bun.file(new URL("../README.md", import.meta.url)).text();
  const lines = readme.split("\n");
  for (const key of Object.keys(pkg.exports)) {
    const name =
      key === "." ? "@glasshome/widget-contract" : `@glasshome/widget-contract/${key.slice(2)}`;
    const line = lines.find((l) => l.includes(`\`${name}\``) && l.startsWith("- "));
    expect(line, name).toBeDefined();
    expect(line, name).toMatch(/^- `[^`]+` \((wire|host|build|widget-reachable)\)/);
  }
});
