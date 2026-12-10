import { CATALOG_LIMITS } from "./catalog-limits";
export type JsonSchema = Record<string, unknown>;

/** What reserving and localizing read of a manifest; the contract's, the SDK's and the CLI's manifest types all fit. */
export interface ManifestWords {
  name: string;
  description?: string;
  schema?: object;
  examples?: unknown;
}

export const MAX_TEXT_CHARS = CATALOG_LIMITS.valueChars;

const PLAIN_SEGMENT = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/;
const BASE32 = "abcdefghijklmnopqrstuvwxyz234567";

function base32(bytes: Uint8Array): string {
  let out = "";
  let bits = 0;
  let acc = 0;
  for (const byte of bytes) {
    acc = (acc << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += BASE32[(acc >>> (bits - 5)) & 31];
      bits -= 5;
    }
    acc &= (1 << bits) - 1;
  }
  if (bits > 0) out += BASE32[(acc << (5 - bits)) & 31];
  return out;
}

const RESERVED_SEGMENTS = new Set(["issues"]);

export function reservedSegment(raw: string): string {
  if (PLAIN_SEGMENT.test(raw) && !raw.startsWith("x-") && !RESERVED_SEGMENTS.has(raw)) return raw;
  return `x-${base32(new TextEncoder().encode(raw))}`;
}

export interface Entry {
  key: string;
  value: string;
  set(text: string): void;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function pushLabels(node: Record<string, unknown>, prefix: string, out: Entry[]): void {
  const labels = node["labels"];
  if (!isRecord(labels)) return;
  for (const [id, value] of Object.entries(labels)) {
    if (typeof value === "string") {
      out.push({
        key: `${prefix}.labels.${reservedSegment(id)}`,
        value,
        set: (t) => void (labels[id] = t),
      });
    }
  }
}

function pushPresets(node: Record<string, unknown>, prefix: string, out: Entry[]): void {
  const presets = node["presets"];
  if (!isRecord(presets)) return;
  for (const [id, preset] of Object.entries(presets)) {
    if (isRecord(preset) && typeof preset["label"] === "string") {
      out.push({
        key: `${prefix}.presets.${reservedSegment(id)}.label`,
        value: preset["label"],
        set: (t) => void (preset["label"] = t),
      });
    }
  }
}

function pushIssues(node: Record<string, unknown>, prefix: string, out: Entry[]): void {
  const issues = node["issues"];
  if (!isRecord(issues)) return;
  for (const [id, value] of Object.entries(issues)) {
    if (typeof value === "string") {
      out.push({
        key: `${prefix}.issues.${reservedSegment(id)}`,
        value,
        set: (t) => void (issues[id] = t),
      });
    }
  }
}

function walkNode(node: unknown, path: readonly string[], out: Entry[]): void {
  if (!isRecord(node)) return;
  const prefix = ["manifest", "config", ...path].join(".");
  const text = (field: string, suffix: string) => {
    const value = node[field];
    if (typeof value === "string") {
      out.push({ key: `${prefix}.${suffix}`, value, set: (t) => void (node[field] = t) });
    }
  };
  text("title", "title");
  text("description", "description");
  text("placeholder", "placeholder");
  text("addLabel", "add-label");
  pushLabels(node, prefix, out);
  pushPresets(node, prefix, out);
  pushIssues(node, prefix, out);

  const properties = node["properties"];
  if (isRecord(properties)) {
    for (const [name, child] of Object.entries(properties)) {
      walkNode(child, [...path, reservedSegment(name)], out);
    }
  }
  walkNode(node["items"], [...path, "x-items-all"], out);
  const branches = node["oneOf"];
  if (Array.isArray(branches)) {
    branches.forEach((branch, i) => walkNode(branch, [...path, `x-oneof-${i}`], out));
  }
}

export function collect(manifest: ManifestWords): Entry[] {
  const out: Entry[] = [{ key: "manifest.name", value: manifest.name, set: () => {} }];
  if (manifest.description !== undefined && manifest.description.length <= MAX_TEXT_CHARS) {
    out.push({ key: "manifest.description", value: manifest.description, set: () => {} });
  }
  const examples = manifest.examples;
  if (Array.isArray(examples)) {
    examples.forEach((example, i) => {
      if (isRecord(example) && typeof example["label"] === "string") {
        out.push({
          key: `manifest.examples.${i}.label`,
          value: example["label"],
          set: () => {},
        });
      }
    });
  }
  walkNode(manifest.schema, [], out);
  return out;
}
