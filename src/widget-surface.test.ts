import { describe, expect, test } from "bun:test";
import {
  BY_MAJOR,
  cssReadVerdict,
  isHostProvidedModule,
  READABLE_CSS,
  RETIRED_CSS,
  surfaceViolations,
  WIDGET_SURFACE_V2,
} from "./widget-surface";

describe("surfaceViolations", () => {
  test("passes a bundle that imports only what the Solid 2 guest serves", () => {
    const bundle =
      'import{createSignal as a}from"solid-js";import{insert as b,template as c}from"@solidjs/web";import{Widget as d}from"@glasshome/widget-sdk";export default [a,b,c,d];';
    expect(surfaceViolations(bundle, WIDGET_SURFACE_V2)).toEqual([]);
  });

  test("names each withheld export and unserved module a bundle imports", () => {
    const bundle = [
      'import{hydrate as a}from"@solidjs/web";',
      'import{sharedConfig as c}from"solid-js";',
      'import{produce as g}from"solid-js/store";',
      'import{Button as h}from"@glasshome/ui/solid";',
      "export default [a,c,g,h];",
    ].join("");
    expect(surfaceViolations(bundle, WIDGET_SURFACE_V2).sort()).toEqual([
      "@glasshome/ui/solid: not served to this major",
      "@solidjs/web: hydrate",
      "solid-js/store: not served to this major",
      "solid-js: sharedConfig",
    ]);
  });

  test("refuses a namespace import of a listed module", () => {
    const bundle = 'import*as w from"@solidjs/web";export default w;';
    expect(surfaceViolations(bundle, WIDGET_SURFACE_V2)).toEqual(["@solidjs/web: unlisted import"]);
  });
});

describe("served modules per SDK major", () => {
  test("SDK 2 serves four modules, Home Assistant's lane among them", () => {
    expect(BY_MAJOR[2]).toEqual([
      "solid-js",
      "@solidjs/web",
      "@glasshome/widget-sdk",
      "@glasshome/widget-sdk/hass",
    ]);
    expect(isHostProvidedModule("@glasshome/widget-sdk/hass", 1)).toBe(false);
  });

  test("SDK 1 keeps its frozen list", () => {
    expect(BY_MAJOR[1]).toEqual([
      "solid-js",
      "solid-js/web",
      "solid-js/store",
      "iconify-icon",
      "@glasshome/widget-sdk",
      "@glasshome/ui/solid",
      "@glasshome/sync-layer/solid",
      "@glasshome/sync-layer",
    ]);
  });

  test("a module is host-provided per major", () => {
    expect(isHostProvidedModule("@glasshome/sync-layer", 2)).toBe(false);
    expect(isHostProvidedModule("@glasshome/sync-layer", 1)).toBe(true);
    expect(isHostProvidedModule("solid-js/store", 1)).toBe(true);
    expect(isHostProvidedModule("solid-js/store", 2)).toBe(false);
    expect(isHostProvidedModule("@solidjs/web", 2)).toBe(true);
    expect(isHostProvidedModule("@solidjs/web", 1)).toBe(false);
  });

  test("subpaths the import map does not serve are not host-provided", () => {
    for (const major of [1, 2] as const) {
      expect(isHostProvidedModule("@glasshome/ui", major)).toBe(false);
      expect(isHostProvidedModule("@glasshome/ui/tokens", major)).toBe(false);
      expect(isHostProvidedModule("@glasshome/widget-sdk/vite", major)).toBe(false);
      expect(isHostProvidedModule("solid-js/html", major)).toBe(false);
    }
  });
});

describe("cssReadVerdict", () => {
  test("a listed name or prefix reads, a glass name warns, a private or retired name is refused", () => {
    expect(cssReadVerdict("--material-tint")).toEqual({ kind: "read" });
    expect(cssReadVerdict("--widget-gap")).toEqual({ kind: "read" });
    expect(cssReadVerdict("--glass-blur")).toEqual({ kind: "warn" });
    expect(cssReadVerdict("--material-ink")).toEqual({ kind: "refuse" });
    expect(cssReadVerdict("--_tint")).toEqual({ kind: "refuse" });
    expect(cssReadVerdict("--love")).toEqual({ kind: "unlisted" });
  });

  test("the lists are frozen and no retired name is readable", () => {
    expect(Object.isFrozen(READABLE_CSS.names)).toBe(true);
    expect(Object.isFrozen(READABLE_CSS.prefixes)).toBe(true);
    expect(Object.isFrozen(READABLE_CSS.warn)).toBe(true);
    expect(Object.isFrozen(RETIRED_CSS)).toBe(true);
    expect(RETIRED_CSS).toHaveLength(9);
    for (const name of RETIRED_CSS) expect(READABLE_CSS.names).not.toContain(name);
  });

  test("the host tokens stock bundles read are listed", () => {
    for (const name of [
      "--surface-tone",
      "--surface-wash",
      "--radius",
      "--shadow",
      "--font-mono",
      "--duration-morph",
      "--ease-morph",
      "--motion-play",
      "--motion-ambient",
      "--duration-state",
      "--tone-info",
      "--tone-success",
      "--tone-warning",
      "--tone-accent",
    ]) {
      expect(cssReadVerdict(name)).toEqual({ kind: "read" });
    }
    expect(READABLE_CSS.names.filter((n) => n.startsWith("--material-"))).toHaveLength(12);
  });
});

describe("the Solid names served at the cut", () => {
  const served = (m: string) => WIDGET_SURFACE_V2.modules[m] as string[];
  const withheld = (m: string) => WIDGET_SURFACE_V2.withheld[m]?.["unused-at-cut"] ?? [];

  test("undecided Solid 2 APIs are withheld at the cut", () => {
    for (const name of [
      "until",
      "createTrackedEffect",
      "deep",
      "createOptimisticStore",
      "createOptimistic",
      "affects",
      "markRaw",
    ])
      expect(withheld("solid-js")).toContain(name);
  });

  test("every upgrade target and compiler helper stays served", () => {
    for (const name of [
      "omit",
      "merge",
      "onSettled",
      "Errored",
      "Loading",
      "Reveal",
      "isPending",
      "createProjection",
      "snapshot",
      "For",
    ])
      expect(served("solid-js")).toContain(name);
    for (const name of [
      "createComponent",
      "template",
      "insert",
      "claimElement",
      "applyRef",
      "dynamic",
      "Portal",
    ])
      expect(served("@solidjs/web")).toContain(name);
  });
});
