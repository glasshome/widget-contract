type Json = Record<string, unknown>;

export type SettingsSchema = {
  properties?: Record<string, Json>;
  required?: readonly string[];
} & Json;

/** `variant`: an anyOf or oneOf changed in any way other than gaining a variant. */
export type BreakingReason =
  | "removed"
  | "type"
  | "required"
  | "choice_removed"
  | "narrowed"
  | "kind"
  | "variant";

type Finding = { field: string; reason: BreakingReason };

export type SettingsChange =
  | { kind: "compatible" }
  | { kind: "breaking"; fields: readonly Finding[] };

const COSMETIC = new Set([
  "title",
  "description",
  "labels",
  "icons",
  "addLabel",
  "labelField",
  "issues",
]);

const isRecord = (v: unknown): v is Json =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const records = (v: unknown): Record<string, Json> => {
  const out: Record<string, Json> = {};
  if (isRecord(v)) for (const [k, x] of Object.entries(v)) if (isRecord(x)) out[k] = x;
  return out;
};

const names = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  if (!isRecord(v)) return JSON.stringify(v) ?? "null";
  const keys = Object.keys(v)
    .filter((k) => !COSMETIC.has(k))
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(",")}}`;
}

const typeSet = (v: unknown): Set<string> | undefined => {
  if (typeof v === "string") return new Set([v]);
  return Array.isArray(v) ? new Set(names(v)) : undefined;
};

function typeChanged(before: Json, after: Json): boolean {
  const was = typeSet(before.type);
  const now = typeSet(after.type);
  if (!was || !now) return false;
  const widens = (t: string, within: Set<string>) =>
    within.has(t) || (t === "integer" && within.has("number"));
  const kept = [...was].every((t) => widens(t, now));
  const added = [...now].every((t) => was.has(t) || (t === "number" && was.has("integer")));
  return !kept || !added;
}

const tighter = (before: unknown, after: unknown, higherIsTighter: boolean): boolean => {
  if (typeof after !== "number") return false;
  if (typeof before !== "number") return true;
  return higherIsTighter ? after > before : after < before;
};

function narrowed(before: Json, after: Json): boolean {
  return (
    tighter(before.minimum, after.minimum, true) ||
    tighter(before.maximum, after.maximum, false) ||
    tighter(before.maxItems, after.maxItems, false) ||
    tighter(before.minItems, after.minItems, true) ||
    tighter(before.minLength, after.minLength, true) ||
    tighter(before.maxLength, after.maxLength, false) ||
    (typeof after.pattern === "string" && after.pattern !== before.pattern) ||
    (Array.isArray(after.enum) && !Array.isArray(before.enum))
  );
}

function choiceRemoved(before: Json, after: Json): boolean {
  if (!Array.isArray(before.enum) || !Array.isArray(after.enum)) return false;
  const kept = new Set(after.enum.map((v) => JSON.stringify(v)));
  return before.enum.some((v) => !kept.has(JSON.stringify(v)));
}

function variantsChanged(before: Json, after: Json): boolean {
  for (const key of ["anyOf", "oneOf"] as const) {
    if (!Array.isArray(before[key])) continue;
    const now = new Set((Array.isArray(after[key]) ? after[key] : []).map(canonical));
    if (before[key].some((v) => !now.has(canonical(v)))) return true;
  }
  return false;
}

function visit(path: string, before: Json, after: Json, out: Finding[]): void {
  const push = (reason: BreakingReason): void => {
    out.push({ field: path, reason });
  };
  if (typeChanged(before, after)) return push("type");
  if (before.domain !== after.domain) return push("kind");
  if (variantsChanged(before, after)) return push("variant");
  if (choiceRemoved(before, after)) push("choice_removed");
  if (narrowed(before, after)) push("narrowed");
  compareProperties(path, before, after, out);
  if (isRecord(before.items) && isRecord(after.items)) {
    if (typeChanged(before.items, after.items)) push("type");
    else visit(`${path}[]`, before.items, after.items, out);
  }
}

function compareProperties(path: string, before: Json, after: Json, out: Finding[]): void {
  const was = records(before.properties);
  const now = records(after.properties);
  const join = (name: string) => (path ? `${path}.${name}` : name);
  for (const [name, field] of Object.entries(was)) {
    const next = now[name];
    if (next) visit(join(name), field, next, out);
    else out.push({ field: join(name), reason: "removed" });
  }
  const wasRequired = new Set(names(before.required));
  for (const name of names(after.required)) {
    if (wasRequired.has(name) && name in was) continue;
    if ("default" in (now[name] ?? {})) continue;
    out.push({ field: join(name), reason: "required" });
  }
}

export function compareSettings(
  previous: SettingsSchema | undefined,
  next: SettingsSchema | undefined,
): SettingsChange {
  if (!previous) return { kind: "compatible" };
  const fields: Finding[] = [];
  compareProperties("", previous, next ?? {}, fields);
  if (fields.length === 0) return { kind: "compatible" };
  fields.sort((a, b) => (a.field < b.field ? -1 : a.field > b.field ? 1 : 0));
  return { kind: "breaking", fields };
}
