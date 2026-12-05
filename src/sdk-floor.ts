import { ImportType } from "es-module-lexer";
import { lex, sdkImportsOf, uiImportsOf } from "./internal/module-imports";
import {
  compareSdkVersions,
  compareVersions,
  missingReleases,
  parseVersion,
  type Version,
} from "./internal/versions";

export { compareSdkVersions, sdkImportsOf };

function isRelative(spec: string): boolean {
  return spec.startsWith("./") || spec.startsWith("../");
}

function resolveSibling(fromFile: string, spec: string): string {
  const parts = fromFile
    .split("/")
    .slice(0, -1)
    .filter((p) => p !== ".");
  for (const seg of spec.split("/")) {
    if (seg === ".") continue;
    if (seg === ".." && parts.length > 0 && parts[parts.length - 1] !== "..") parts.pop();
    else parts.push(seg);
  }
  return parts[0] === ".." ? parts.join("/") : `./${parts.join("/")}`;
}

const NAMED_OR_NAMESPACE_REEXPORT_RE = /^export\s*(?:\{|\*\s*as\b)/;

function collectExports(
  file: string,
  code: string,
  readSibling: (spec: string) => string | null,
  seen: Set<string>,
  names: Set<string>,
): boolean {
  const lexed = lex(code);
  if (!lexed) return false;
  const [imports, exports] = lexed;
  for (const exp of exports) names.add(exp.n);
  for (const imp of imports) {
    if (imp.t !== ImportType.Static) continue;
    const statement = code.slice(imp.ss, imp.se);
    if (!statement.startsWith("export")) continue;
    if (imp.n === undefined || !isRelative(imp.n)) return false;
    if (NAMED_OR_NAMESPACE_REEXPORT_RE.test(statement)) continue;
    const sibling = resolveSibling(file, imp.n);
    if (seen.has(sibling)) continue;
    seen.add(sibling);
    const siblingCode = readSibling(sibling);
    if (siblingCode === null) return false;
    if (!collectExports(sibling, siblingCode, readSibling, seen, names)) return false;
  }
  return true;
}

/** Names an ESM entry exports; null when a re-export leaves the package or a sibling is unreadable. */
export function exportNames(
  entryCode: string,
  readSibling: (spec: string) => string | null,
): string[] | null {
  const names = new Set<string>();
  if (!collectExports("./index.js", entryCode, readSibling, new Set(), names)) return null;
  return [...names].sort();
}

/** Stable versions a changelog lists as `## [x.y.z]` headings, oldest first: the offline list of releases that publish and the governor gate check a history against. */
export function releasesInChangelog(changelog: string): string[] {
  const found = [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+)\]/gm)].map((m) => m[1] ?? "");
  return [...new Set(found)].sort(compareSdkVersions);
}

export type FloorResult =
  | {
      kind: "floor";
      floor: string;
      reason: "derived" | "namespace_import" | "direct_ui_import" | (string & {});
    }
  | { kind: "refused"; names: string[] }
  | { kind: "incomplete"; releases: string[] };

/**
 * Lowest recorded release in the build SDK's major from which every imported name stays exported.
 * A history that skips one of `releases` is `incomplete`: the floor would sit at the newest release
 * that was recorded, in place of the one that added the name. `"trusted"` states that the history
 * is complete by construction, as a published SDK's is.
 */
export function deriveFloor(input: {
  code: string;
  history: Record<string, string[]>;
  buildSdk: string;
  releases: readonly string[] | "trusted";
}): FloorResult {
  const { code, history, buildSdk, releases } = input;
  const imported = sdkImportsOf(code);
  if (imported.has("*")) return { kind: "floor", floor: buildSdk, reason: "namespace_import" };

  const names = [...imported];
  const buildExports = new Set(history[buildSdk] ?? []);
  const refused = names.filter((n) => !buildExports.has(n));
  if (refused.length > 0) return { kind: "refused", names: refused };

  if (uiImportsOf(code)) return { kind: "floor", floor: buildSdk, reason: "direct_ui_import" };

  const build = parseVersion(buildSdk);
  if (!build) return { kind: "refused", names };

  const gaps = releases === "trusted" ? [] : missingReleases(history, releases, buildSdk);
  if (gaps.length > 0) return { kind: "incomplete", releases: gaps };

  const older = Object.keys(history)
    .map((key) => ({ key, version: parseVersion(key) }))
    .filter(
      (e): e is { key: string; version: Version } =>
        e.version !== null &&
        e.version.prerelease === undefined &&
        e.version.major === build.major &&
        e.version.major >= 1 &&
        compareVersions(e.version, build) < 0,
    )
    .sort((a, b) => compareVersions(b.version, a.version));

  let floor = buildSdk;
  for (const entry of older) {
    const exported = new Set(history[entry.key]);
    if (!names.every((n) => exported.has(n))) break;
    floor = entry.key;
  }
  return { kind: "floor", floor, reason: "derived" };
}
