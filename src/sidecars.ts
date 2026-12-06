import { LOCALES } from "./sidecar-locale";

export const FILE_PATH = /^files\/[a-z0-9][a-z0-9-]{0,63}\.(png|jpg|webp)$/;
export const LOCALE_PATH = /^locales\/([a-z]{2}(?:-[A-Z]{2})?)\.json$/;

export const SIDECAR_LIMITS = {
  fileBytes: 2_097_152,
  localeBytes: 262_144,
  versionBytes: 10_485_760,
  files: 64,
  side: 4096,
  pixels: 16_777_216,
  // The Hub adds one machine catalog per locale but the English source, outside the author's counts.
  machineCatalogs: LOCALES.length - 1,
} as const;

export const BUNDLE_PATHS = ["index.js", "index.css"] as const;

export const PUBLISH_LIMITS = { bundleBytes: 2_097_152, stylesheetBytes: 1_048_576 } as const;

const RESERVED = new Set<string>(BUNDLE_PATHS);

export function sidecarPathRefusal(
  path: string,
): { kind: "grammar" | "reserved" | "locale" | (string & {}) } | null {
  if (RESERVED.has(path) || path.startsWith(".")) return { kind: "reserved" };
  if (FILE_PATH.test(path)) return null;
  const tag = LOCALE_PATH.exec(path)?.[1];
  if (tag === undefined) return { kind: "grammar" };
  return (LOCALES as readonly string[]).includes(tag) ? null : { kind: "locale" };
}
