import { FILE_PATH, LOCALE_PATH } from "./sidecars";

const STORED_PATH = new Set(["index.js", "index.css"]);

/**
 * Canonical storage/CDN path for a published widget file, for the Hub upload
 * door and any consumer that addresses a published artifact.
 */
export function bundleKey(scope: string, name: string, version: string, path: string): string {
  for (const segment of [scope, name, version]) {
    if (!isPlainSegment(segment)) throw new Error(`Unsafe bundle path segment: ${segment}`);
  }
  if (!STORED_PATH.has(path) && !FILE_PATH.test(path) && !LOCALE_PATH.test(path)) {
    throw new Error(`Unsafe bundle path: ${path}`);
  }
  return `@${scope}/${name}/${version}/${path}`;
}

/** One storage path segment that cannot climb, nest, or be read as a query or escape. */
export const isPlainSegment = (s: string): boolean =>
  s.length > 0 && s !== "." && s !== ".." && !/[/\\%?#]/.test(s);
