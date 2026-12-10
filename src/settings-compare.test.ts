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

test("a new check issue text is compatible", () => {
  const next = patched(base, "lamp", { issues: { "needs-lamp": "Pick a lamp." } });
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

const obj = (properties: Record<string, unknown>, required: string[] = []) => ({
  type: "object",
  properties,
  required,
});
const schemaOf = (properties: Record<string, unknown>) =>
  ({ type: "object", properties, required: [] }) as SettingsSchema;

const analog = (face: unknown) =>
  schemaOf({
    analogOptions: obj({ border: { type: "boolean", default: false }, ...(face ? { face } : {}) }),
  });

test("a nested removed field reports its path", () => {
  const before = analog({ type: "string" });
  expect(compareSettings(before, analog(undefined))).toEqual({
    kind: "breaking",
    fields: [{ field: "analogOptions.face", reason: "removed" }],
  });
});

test("array item properties are compared with a [] path", () => {
  const frame = (src: unknown) =>
    schemaOf({
      pictures: {
        type: "array",
        items: obj(src ? { src, alt: { type: "string" } } : { alt: { type: "string" } }),
      },
    });
  expect(compareSettings(frame({ type: "string" }), frame(undefined))).toEqual({
    kind: "breaking",
    fields: [{ field: "pictures[].src", reason: "removed" }],
  });
  expect(compareSettings(frame({ type: "string" }), frame({ type: "number" }))).toEqual({
    kind: "breaking",
    fields: [{ field: "pictures[].src", reason: "type" }],
  });
});

test("a nested required field without a default is breaking, with a default compatible", () => {
  const before = schemaOf({ exclude: obj({ domains: { type: "array" } }) });
  const withNew = (def: boolean) =>
    schemaOf({
      exclude: obj(
        { domains: { type: "array" }, covers: { type: "array", ...(def ? { default: [] } : {}) } },
        ["covers"],
      ),
    });
  expect(compareSettings(before, withNew(false))).toEqual({
    kind: "breaking",
    fields: [{ field: "exclude.covers", reason: "required" }],
  });
  expect(compareSettings(before, withNew(true))).toEqual({ kind: "compatible" });
});

test("items enum losing a value is breaking, a free string gaining an enum is narrowed", () => {
  const list = (values: string[]) =>
    schemaOf({ domains: { type: "array", items: { type: "string", enum: values } } });
  expect(compareSettings(list(["a", "b"]), list(["a"]))).toEqual({
    kind: "breaking",
    fields: [{ field: "domains[]", reason: "choice_removed" }],
  });
  expect(compareSettings(list(["a"]), list(["a", "b"]))).toEqual({ kind: "compatible" });
  const free = schemaOf({ mode: { type: "string" } });
  const fixed = schemaOf({ mode: { type: "string", enum: ["a"] } });
  expect(compareSettings(free, fixed)).toEqual({
    kind: "breaking",
    fields: [{ field: "mode", reason: "narrowed" }],
  });
});

test("string length and pattern tightening is narrowed", () => {
  const str = (extra: Record<string, unknown>) => schemaOf({ name: { type: "string", ...extra } });
  expect(compareSettings(str({ maxLength: 10 }), str({ maxLength: 5 })).kind).toBe("breaking");
  expect(compareSettings(str({ minLength: 1 }), str({ minLength: 2 })).kind).toBe("breaking");
  expect(compareSettings(str({}), str({ pattern: "^a" })).kind).toBe("breaking");
  expect(compareSettings(str({ pattern: "^a" }), str({ pattern: "^b" })).kind).toBe("breaking");
  expect(compareSettings(str({ maxLength: 5 }), str({ maxLength: 10 }))).toEqual({
    kind: "compatible",
  });
});

test("type arrays compare as sets and integer widens to number", () => {
  const typed = (type: unknown) => schemaOf({ n: { type } });
  expect(compareSettings(typed(["string", "null"]), typed(["null", "string"]))).toEqual({
    kind: "compatible",
  });
  expect(compareSettings(typed(["string", "null"]), typed("string")).kind).toBe("breaking");
  expect(compareSettings(typed("integer"), typed("number"))).toEqual({ kind: "compatible" });
  expect(compareSettings(typed("number"), typed("integer")).kind).toBe("breaking");
});

test("a oneOf gaining a variant is compatible, any other change is a variant break", () => {
  const home = obj({ scope: { type: "string", const: "home" } }, ["scope"]);
  const area = obj({ scope: { type: "string", const: "area" } }, ["scope"]);
  const where = (...variants: unknown[]) =>
    schemaOf({ where: { oneOf: variants, title: "Where" } });
  expect(compareSettings(where(home), where(home, area))).toEqual({ kind: "compatible" });
  expect(compareSettings(where(home, area), where(home))).toEqual({
    kind: "breaking",
    fields: [{ field: "where", reason: "variant" }],
  });
  const changed = obj({ scope: { type: "string", const: "home" }, extra: { type: "string" } }, [
    "scope",
  ]);
  expect(compareSettings(where(home), where(changed)).kind).toBe("breaking");
  const retitled = { ...home, title: "Home" };
  expect(compareSettings(where(home), where(retitled))).toEqual({ kind: "compatible" });
});

test("variants inside array items are judged too", () => {
  const input = obj({ kind: { const: "input" } });
  const chips = (...v: unknown[]) => schemaOf({ chips: { type: "array", items: { oneOf: v } } });
  expect(compareSettings(chips(input), chips())).toEqual({
    kind: "breaking",
    fields: [{ field: "chips[]", reason: "variant" }],
  });
});
