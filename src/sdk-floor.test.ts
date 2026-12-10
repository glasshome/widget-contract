import { describe, expect, test } from "bun:test";
import { deriveFloor, exportNames, sdkImportsOf } from "./sdk-floor";
import { importsOf, uiImportsOf } from "./internal/module-imports";
import { buildSdkVersion } from "./sdk-version";

const minified = `import{Widget as a,useDaylight as b}from"@glasshome/widget-sdk";`;
const spaced = `import { Badge as p, useDaylight as pe, useService as O } from "@glasshome/widget-sdk";`;

describe("importsOf", () => {
  test("reads the names imported from exactly the given module", () => {
    const code = `import{insert as a}from"@solidjs/web";import{createSignal as b}from"solid-js";import{x}from"solid-js/store";`;
    expect([...importsOf(code, "solid-js")]).toEqual(["createSignal"]);
    expect([...importsOf(code, "@solidjs/web")]).toEqual(["insert"]);
  });

  test("a mention the lexer did not report as an import counts as every export", () => {
    expect(importsOf(`const m="@solidjs/web";`, "@solidjs/web").has("*")).toBe(true);
  });
});

describe("sdkImportsOf", () => {
  test("reads imported names, not local aliases, in minified and spaced output", () => {
    expect([...sdkImportsOf(minified)]).toEqual(["Widget", "useDaylight"]);
    expect(sdkImportsOf(spaced).has("useDaylight")).toBe(true);
    expect(sdkImportsOf(spaced).has("pe")).toBe(false);
  });

  test("a namespace import counts as every export", () => {
    expect([...sdkImportsOf(`import*as s from"@glasshome/widget-sdk";`)]).toEqual(["*"]);
  });

  test("a dynamic import counts as every export", () => {
    expect(sdkImportsOf(`const s=await import("@glasshome/widget-sdk");`).has("*")).toBe(true);
  });

  test("imports from other modules are ignored", () => {
    expect(sdkImportsOf(`import{useDaylight}from"./local";`).size).toBe(0);
  });

  test("named re-exports of the sdk count their source names", () => {
    const code = `import{Widget as a}from"@glasshome/widget-sdk";export{useWidgetDimensions as d}from"@glasshome/widget-sdk";`;
    expect([...sdkImportsOf(code)].sort()).toEqual(["Widget", "useWidgetDimensions"]);
  });

  test("star re-exports of the sdk count as every export", () => {
    expect(sdkImportsOf(`export*from"@glasshome/widget-sdk";`).has("*")).toBe(true);
    expect(sdkImportsOf(`export*as s from"@glasshome/widget-sdk";`).has("*")).toBe(true);
  });

  test("a default binding beside named or namespace imports is read too", () => {
    expect([
      ...sdkImportsOf(`import W,{useWidgetDimensions as u}from"@glasshome/widget-sdk";`),
    ]).toEqual(["default", "useWidgetDimensions"]);
    expect(sdkImportsOf(`import W,*as s from"@glasshome/widget-sdk";`).has("*")).toBe(true);
    expect([...sdkImportsOf(`import W from"@glasshome/widget-sdk";`)]).toEqual(["default"]);
  });

  test("a bare import adds no names", () => {
    expect(sdkImportsOf(`import"@glasshome/widget-sdk";`).size).toBe(0);
  });

  test("a comment inside a clause still reads the names", () => {
    expect([
      ...sdkImportsOf(
        `import{a,}from"@glasshome/widget-sdk";import {b} /*x*/ from "@glasshome/widget-sdk"`,
      ),
    ]).toEqual(["a", "b"]);
  });

  test("sdk text the lexer does not report as a specifier fails closed", () => {
    expect(
      sdkImportsOf(`import{a}from"@glasshome/widget-sdk";const s="@glasshome/widget-sdk";`).has(
        "*",
      ),
    ).toBe(true);
    expect(
      sdkImportsOf(`import{a}from"@glasshome/widget-sdk";/* @glasshome/widget-sdk */`).has("*"),
    ).toBe(true);
  });

  test("a dynamic import inside a template expression is still seen", () => {
    expect(sdkImportsOf('const t=`${await import("@glasshome/widget-sdk")}`;').has("*")).toBe(true);
  });

  test("regex literals and division do not hide sdk imports", () => {
    expect(
      sdkImportsOf(
        'import{a}from"@glasshome/widget-sdk";if(e)/\\//.test(t);import("@glasshome/widget-sdk").then(m=>m.newThing)',
      ).has("*"),
    ).toBe(true);
    expect(sdkImportsOf('if(x)/"/.test(y);export{c}from"@glasshome/widget-sdk"').has("c")).toBe(
      true,
    );
    expect(sdkImportsOf('x=i++/2;const y=import("@glasshome/widget-sdk")').has("*")).toBe(true);
    const code = `const r=/["']/g;import{useEntity as e}from"@glasshome/widget-sdk";const q=a/b/c;`;
    expect([...sdkImportsOf(code)]).toEqual(["useEntity"]);
  });

  test("a dynamic import without a plain string specifier fails closed", () => {
    expect(sdkImportsOf("import(`@glasshome/widget-sdk`)").has("*")).toBe(true);
    expect(sdkImportsOf('import("@glasshome/"+"widget-sdk")').has("*")).toBe(true);
    expect(sdkImportsOf("import(spec)").has("*")).toBe(true);
  });

  test("code that does not parse fails closed", () => {
    expect(sdkImportsOf('import{a}from"@glasshome/widget-sdk";(').has("*")).toBe(true);
  });
});

describe("uiImportsOf", () => {
  test("sees static, bare and dynamic imports of the ui solid entry", () => {
    expect(uiImportsOf(`import{Button as b}from"@glasshome/ui/solid";`)).toBe(true);
    expect(uiImportsOf(`import "@glasshome/ui/solid";`)).toBe(true);
    expect(uiImportsOf(`const u=await import("@glasshome/ui/solid");`)).toBe(true);
  });

  test("ignores the sdk and other ui paths", () => {
    expect(uiImportsOf(minified)).toBe(false);
    expect(uiImportsOf(`import{t}from"@glasshome/ui/tokens";`)).toBe(false);
  });
});

describe("exportNames", () => {
  test("follows export star into a relative sibling", () => {
    expect(exportNames("export { a }; export * from './c.js'", () => "export { b }")).toEqual([
      "a",
      "b",
    ]);
  });

  test("a re-export from a package cannot be scanned", () => {
    expect(exportNames(`export { Button } from "@glasshome/ui/solid";`, () => null)).toBeNull();
    expect(exportNames(`export * from "@glasshome/ui/solid";`, () => null)).toBeNull();
  });

  test("reads the exported name of each alias, declarations and default", () => {
    const code = `export{Y as Widget,ee as useEntity,a as z};export const SDK_VERSION="1";export function f(){}export class K{}export default 1;`;
    expect(exportNames(code, () => null)).toEqual([
      "K",
      "SDK_VERSION",
      "Widget",
      "default",
      "f",
      "useEntity",
      "z",
    ]);
  });

  test("named re-exports and namespace re-exports from siblings", () => {
    const files: Record<string, string> = {
      "./a.js": `export { x as y } from "./sub/b.js"; export * as ns from "./sub/b.js"; export * from "./sub/b.js";`,
      "./sub/b.js": `export { w, x }; export * from "../c.js";`,
      "./c.js": `export { deep };`,
    };
    expect(exportNames(`export * from "./a.js";`, (spec) => files[spec] ?? null)).toEqual([
      "deep",
      "ns",
      "w",
      "x",
      "y",
    ]);
  });

  test("regex literals and strings do not fake an export", () => {
    expect(
      exportNames('if(x)/"/.test(y);const s="export{fake}";export{real};', () => null),
    ).toEqual(["real"]);
  });

  test("exports spelled inside strings, comments and templates are not exports", () => {
    const code = `const s="export { fake }";/* export const ghost=1 */// export * from "pkg"
const t=\`export{tpl}\${"export { inner }"}\`;export{real};`;
    expect(exportNames(code, () => null)).toEqual(["real"]);
  });

  test("a string-named export reads its literal", () => {
    expect(exportNames(`export{a as "odd name"};`, () => null)).toEqual(["odd name"]);
  });

  test("a sibling that cannot be read cannot be scanned", () => {
    expect(exportNames(`export * from "./gone.js";`, () => null)).toBeNull();
  });

  test("a cycle between siblings terminates", () => {
    const files: Record<string, string> = {
      "./a.js": `export { a }; export * from "./b.js";`,
      "./b.js": `export { b }; export * from "./a.js";`,
    };
    expect(exportNames(`export * from "./a.js";`, (spec) => files[spec] ?? null)).toEqual([
      "a",
      "b",
    ]);
  });
});

describe("deriveFloor", () => {
  const history = {
    "1.0.0": ["Widget"],
    "1.5.0": ["Widget", "useEntity"],
    "1.9.0": ["Widget", "useEntity", "useWidgetDimensions"],
  };
  const derive = (code: string, h: Record<string, string[]> = history) =>
    deriveFloor({ code, history: h, buildSdk: "1.9.0", releases: "trusted" });
  const importing = (names: string) => `import{${names}}from"@glasshome/widget-sdk";`;

  test("the floor is the lowest version exporting every imported name", () => {
    expect(derive(importing("Widget as a"))).toEqual({
      kind: "floor",
      floor: "1.0.0",
      reason: "derived",
    });
    expect(derive(importing("Widget as a,useEntity as b"))).toEqual({
      kind: "floor",
      floor: "1.5.0",
      reason: "derived",
    });
    expect(derive(importing("useWidgetDimensions as d"))).toEqual({
      kind: "floor",
      floor: "1.9.0",
      reason: "derived",
    });
  });

  test("a name the build sdk does not export is refused", () => {
    expect(derive(importing("Widget as a,brandNew as b"))).toEqual({
      kind: "refused",
      names: ["brandNew"],
    });
  });

  test("a namespace import pins the floor to the build sdk", () => {
    expect(derive(`import*as sdk from"@glasshome/widget-sdk";`)).toEqual({
      kind: "floor",
      floor: "1.9.0",
      reason: "namespace_import",
    });
  });

  test("a direct ui import pins the floor to the build sdk", () => {
    expect(
      derive(`${importing("Widget as a")}import{Button as b}from"@glasshome/ui/solid";`),
    ).toEqual({
      kind: "floor",
      floor: "1.9.0",
      reason: "direct_ui_import",
    });
  });

  test("a name that went missing in between holds the floor above the gap", () => {
    const gap = { "1.0.0": ["Widget"], "1.5.0": [], "1.9.0": ["Widget"] };
    expect(derive(importing("Widget as a"), gap)).toEqual({
      kind: "floor",
      floor: "1.9.0",
      reason: "derived",
    });
  });

  test("the floor never drops below 1.0.0", () => {
    const old = { "0.5.0": ["Widget"], "1.0.0": ["Widget"], "1.9.0": ["Widget"] };
    expect(derive(importing("Widget as a"), old)).toEqual({
      kind: "floor",
      floor: "1.0.0",
      reason: "derived",
    });
  });

  test("the floor is a recorded version, never an unrecorded 1.0.0", () => {
    const old = { "0.5.0": ["Widget"], "1.9.0": ["Widget"] };
    expect(derive(importing("Widget as a"), old)).toEqual({
      kind: "floor",
      floor: "1.9.0",
      reason: "derived",
    });
  });

  test("the floor stays in the build sdk's major, at its lowest recorded version", () => {
    expect(
      deriveFloor({
        code: importing("Widget as a"),
        history: { "1.0.0": ["Widget"], "2.1.0": ["Widget"] },
        buildSdk: "2.1.0",
        releases: "trusted",
      }),
    ).toEqual({ kind: "floor", floor: "2.1.0", reason: "derived" });
  });

  test("re-exporting a newer sdk name raises the floor", () => {
    const code = `${importing("Widget as a")}export{useWidgetDimensions}from"@glasshome/widget-sdk";`;
    expect(derive(code)).toEqual({ kind: "floor", floor: "1.9.0", reason: "derived" });
    expect(derive(`export*from"@glasshome/widget-sdk";`)).toEqual({
      kind: "floor",
      floor: "1.9.0",
      reason: "namespace_import",
    });
  });

  test("other prereleases are skipped; a prerelease build sdk counts", () => {
    const pre = {
      "1.0.0": ["Widget"],
      "1.5.0-beta.1": [],
      "1.9.0-rc.1": ["Widget", "useWidgetDimensions"],
    };
    expect(
      deriveFloor({
        code: importing("Widget as a"),
        history: pre,
        buildSdk: "1.9.0-rc.1",
        releases: "trusted",
      }),
    ).toEqual({ kind: "floor", floor: "1.0.0", reason: "derived" });
  });

  test("versions above the build sdk are ignored", () => {
    const later = { ...history, "1.10.0": [] };
    expect(derive(importing("Widget as a"), later)).toEqual({
      kind: "floor",
      floor: "1.0.0",
      reason: "derived",
    });
  });

  test("a build sdk missing from the history refuses every imported name", () => {
    expect(
      deriveFloor({
        code: importing("Widget as a"),
        history,
        buildSdk: "1.9.1",
        releases: "trusted",
      }),
    ).toEqual({
      kind: "refused",
      names: ["Widget"],
    });
  });
});

describe("buildSdkVersion", () => {
  test("is the package version when no major is declared ahead of it", () => {
    expect(buildSdkVersion({ version: "1.34.1" })).toBe("1.34.1");
    expect(buildSdkVersion({ version: "2.1.0", glasshome: { sdkMajor: 2 } })).toBe("2.1.0");
  });

  test("is the first release of a declared major the version has not reached", () => {
    expect(buildSdkVersion({ version: "1.34.1", glasshome: { sdkMajor: 2 } })).toBe("2.0.0");
  });

  test("is null without a version", () => {
    expect(buildSdkVersion({ glasshome: { sdkMajor: 2 } })).toBeNull();
  });
});
