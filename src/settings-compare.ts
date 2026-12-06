type Json = Record<string, unknown>;

export type SettingsSchema = {
  properties?: Record<string, Json>;
  required?: readonly string[];
} & Json;

export type BreakingReason =
  | "removed"
  | "type"
  | "required"
  | "choice_removed"
  | "narrowed"
  | "kind";

export type SettingsChange =
  | { kind: "compatible" }
  | { kind: "breaking"; fields: readonly { field: string; reason: BreakingReason }[] };

const isRecord = (v: unknown): v is Json =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const itemsType = (field: Json): unknown => (isRecord(field.items) ? field.items.type : undefined);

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
    tighter(before.minItems, after.minItems, true)
  );
}

function choiceRemoved(before: Json, after: Json): boolean {
  if (!Array.isArray(before.enum)) return false;
  if (!Array.isArray(after.enum)) return false;
  const kept = new Set(after.enum.map((v) => JSON.stringify(v)));
  return before.enum.some((v) => !kept.has(JSON.stringify(v)));
}

function reasonFor(
  name: string,
  before: Json,
  after: Json | undefined,
  previous: SettingsSchema,
  next: SettingsSchema,
): BreakingReason | undefined {
  if (!after) return "removed";
  if (before.type !== after.type || itemsType(before) !== itemsType(after)) return "type";
  if (before.domain !== after.domain) return "kind";
  const wasRequired = previous.required?.includes(name) ?? false;
  if (!wasRequired && next.required?.includes(name) && !("default" in after)) return "required";
  if (choiceRemoved(before, after)) return "choice_removed";
  if (narrowed(before, after)) return "narrowed";
  return undefined;
}

export function compareSettings(
  previous: SettingsSchema | undefined,
  next: SettingsSchema | undefined,
): SettingsChange {
  if (!previous) return { kind: "compatible" };
  const fields: { field: string; reason: BreakingReason }[] = [];
  const before = previous.properties ?? {};
  const after = next?.properties ?? {};
  for (const [name, field] of Object.entries(before)) {
    const reason = reasonFor(name, field, after[name], previous, next ?? {});
    if (reason) fields.push({ field: name, reason });
  }
  for (const name of next?.required ?? []) {
    if (name in before || "default" in (after[name] ?? {})) continue;
    fields.push({ field: name, reason: "required" });
  }
  if (fields.length === 0) return { kind: "compatible" };
  fields.sort((a, b) => (a.field < b.field ? -1 : a.field > b.field ? 1 : 0));
  return { kind: "breaking", fields };
}
