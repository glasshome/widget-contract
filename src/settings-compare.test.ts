import { expect, test } from "bun:test";
import light from "./fixtures/light-schema.json";
import { compareSettings, type SettingsSchema } from "./settings-compare";

const base: SettingsSchema = light;
const lampChoices = (base.properties?.lamp?.enum ?? []) as string[];

function withProperty(
  s: SettingsSchema,
  name: string,
  def: Record<string, unknown>,
): SettingsSchema {
  return { ...s, properties: { ...s.properties, [name]: def } };
}
function withoutProperty(s: SettingsSchema, name: string): SettingsSchema {
  const { [name]: _gone, ...rest } = s.properties ?? {};
  return { ...s, properties: rest, required: s.required?.filter((n) => n !== name) };
}
function patched(s: SettingsSchema, name: string, patch: Record<string, unknown>): SettingsSchema {
  return withProperty(s, name, { ...s.properties?.[name], ...patch });
}
const withEnum = (s: SettingsSchema, name: string, values: string[]) =>
  patched(s, name, { enum: values });
const withTitle = (s: SettingsSchema, name: string, title: string) => patched(s, name, { title });
const withDomain = (s: SettingsSchema, name: string, domain: string) =>
  patched(s, name, { domain });

test("a new optional field is compatible", () => {
  const next = withProperty(base, "glow", { type: "boolean", default: false });
  expect(compareSettings(base, next)).toEqual({ kind: "compatible" });
});

test("a removed field is breaking", () => {
  expect(compareSettings(base, withoutProperty(base, "lamp"))).toEqual({
    kind: "breaking",
    fields: [{ field: "lamp", reason: "removed" }],
  });
});

test("a removed choice is breaking", () => {
  const next = withEnum(base, "lamp", ["table", "floor"]);
  expect(compareSettings(base, next)).toEqual({
    kind: "breaking",
    fields: [{ field: "lamp", reason: "choice_removed" }],
  });
});

test("an added choice and a new title are compatible", () => {
  const next = withTitle(withEnum(base, "lamp", [...lampChoices, "strip"]), "lamp", "Lamp");
  expect(compareSettings(base, next)).toEqual({ kind: "compatible" });
});

test("an entity field changing kind is breaking", () => {
  expect(compareSettings(base, withDomain(base, "entityIds", "switch"))).toEqual({
    kind: "breaking",
    fields: [{ field: "entityIds", reason: "kind" }],
  });
});

test("a first publish is compatible", () => {
  expect(compareSettings(undefined, base)).toEqual({ kind: "compatible" });
});

test("a type or items type change is breaking", () => {
  expect(compareSettings(base, patched(base, "lamp", { type: "number" })).kind).toBe("breaking");
  const items = patched(base, "entityIds", { items: { type: "number" } });
  expect(compareSettings(base, items)).toEqual({
    kind: "breaking",
    fields: [{ field: "entityIds", reason: "type" }],
  });
});

test("a newly required field without a default is breaking, with a default is compatible", () => {
  const optional = withProperty(base, "glow", { type: "boolean" });
  const asked = { ...optional, required: [...(base.required ?? []), "glow"] };
  expect(compareSettings(optional, asked)).toEqual({
    kind: "breaking",
    fields: [{ field: "glow", reason: "required" }],
  });
  const defaulted = withProperty(base, "glow", { type: "boolean", default: false });
  expect(
    compareSettings(base, { ...defaulted, required: [...(base.required ?? []), "glow"] }),
  ).toEqual({
    kind: "compatible",
  });
});

test("a new required field with no default is breaking", () => {
  const next = {
    ...withProperty(base, "glow", { type: "boolean" }),
    required: [...(base.required ?? []), "glow"],
  };
  expect(compareSettings(base, next)).toEqual({
    kind: "breaking",
    fields: [{ field: "glow", reason: "required" }],
  });
});

test("narrowed bounds are breaking and widened bounds are compatible", () => {
  const range = withProperty(base, "level", { type: "number", minimum: 0, maximum: 10 });
  for (const patch of [{ minimum: 1 }, { maximum: 5 }]) {
    expect(compareSettings(range, patched(range, "level", patch))).toEqual({
      kind: "breaking",
      fields: [{ field: "level", reason: "narrowed" }],
    });
  }
  expect(compareSettings(range, patched(range, "level", { minimum: -5, maximum: 20 }))).toEqual({
    kind: "compatible",
  });
  const list = patched(base, "entityIds", { minItems: 1, maxItems: 4 });
  expect(compareSettings(list, patched(list, "entityIds", { maxItems: 2 })).kind).toBe("breaking");
  expect(compareSettings(list, patched(list, "entityIds", { minItems: 2 })).kind).toBe("breaking");
  expect(compareSettings(list, patched(list, "entityIds", { minItems: 0, maxItems: 9 })).kind).toBe(
    "compatible",
  );
});

test("fields come back sorted by name", () => {
  const next = withoutProperty(withoutProperty(base, "lamp"), "entityIds");
  const change = compareSettings(base, next);
  expect(change.kind === "breaking" && change.fields.map((f) => f.field)).toEqual([
    "entityIds",
    "lamp",
  ]);
});
