import { parse, TYPE, type MessageFormatElement } from "@formatjs/icu-messageformat-parser";
import {
  type Analysis,
  analyze,
  fail,
  type Result,
  PARSE_OPTIONS,
  sanitizeValue,
  succeed,
} from "./internal/icu";
import type { CompiledMessage, MessagePart } from "./i18n-format";
import { CATALOG_LIMITS, type CatalogLimits } from "./internal/catalog-limits";
import { nameRefusal } from "./name-refusal";

export type { Result };

export { CATALOG_LIMITS };
export type { CatalogLimits };

/** A source this short or shorter is exempt from the translation length ratio. */
export const RATIO_FREE_CHARS = 8;

export const KEY_PATTERN = /^[a-z0-9]+(?:[-_][a-z0-9]+)*(?:\.[a-z0-9]+(?:[-_][a-z0-9]+)*)*$/;

export type Catalog = ReadonlyMap<string, string>;

export type ValueReason =
  | "not_string"
  | "too_long"
  | "control_char"
  | "bidi"
  | "icu_syntax"
  | "icu_feature"
  | "blank_name"
  | "mixed_script_name"
  | (string & {});

const NAME_REASON: Readonly<Record<string, ValueReason>> = {
  blank: "blank_name",
  control: "control_char",
  mixed_script: "mixed_script_name",
};

export type CatalogError =
  | { kind: "not_object" }
  | { kind: "too_many_keys"; count: number }
  | { kind: "bad_key"; key: string }
  | { kind: "bad_value"; key: string; reason: ValueReason }
  | { kind: "file_too_large"; bytes: number };

export type TranslationError =
  | { kind: "args_differ"; expected: string[]; got: string[] }
  | { kind: "arg_kind"; arg: string; expected: string[]; got: string[] }
  | { kind: "select_branches"; arg: string; expected: string[]; got: string[] }
  | { kind: "plural_branches"; arg: string; expected: string[]; got: string[] }
  | { kind: "unknown_locale"; locale: string }
  | { kind: "new_url_or_number"; token: string }
  | { kind: "length_ratio"; ratio: number }
  | { kind: "banned_term"; term: string }
  | { kind: "kept_term"; term: string }
  | { kind: "spliced_block"; arg: string }
  | { kind: "value"; side: "source" | "translation"; reason: ValueReason };

function compileElements(elements: MessageFormatElement[]): MessagePart[] {
  const parts: MessagePart[] = [];
  const branches = (options: Record<string, { value: MessageFormatElement[] }>) =>
    Object.fromEntries(
      Object.entries(options).map(([name, option]) => [name, compileElements(option.value)]),
    );
  for (const el of elements) {
    switch (el.type) {
      case TYPE.literal:
        parts.push(el.value);
        break;
      case TYPE.argument:
        parts.push({ arg: el.value });
        break;
      case TYPE.pound:
        parts.push({ pound: true });
        break;
      case TYPE.plural:
        parts.push({ plural: el.value, branches: branches(el.options) });
        break;
      case TYPE.select:
        parts.push({ select: el.value, branches: branches(el.options) });
        break;
    }
  }
  return parts;
}

export function compileMessage(
  source: string,
): Result<CompiledMessage, "icu_syntax" | "icu_feature"> {
  const analysis = analyze(source);
  if (!analysis.ok) return analysis;
  return succeed(compileElements(parse(source, PARSE_OPTIONS)));
}

function checkValue(
  value: string,
  pluralOtherOptional = false,
  limits: CatalogLimits = CATALOG_LIMITS,
): Result<{ text: string } & Analysis, ValueReason> {
  const clean = sanitizeValue(value);
  if (!clean.ok) return clean;
  if (clean.value.length > limits.valueChars) return fail("too_long");
  const analysis = analyze(clean.value, pluralOtherOptional);
  if (!analysis.ok) return analysis;
  return succeed({ text: clean.value, ...analysis.value });
}

function catalogEntries(
  text: string,
  limits: CatalogLimits,
): Result<[string, unknown][], CatalogError> {
  const bytes = new TextEncoder().encode(text).length;
  if (bytes > limits.fileBytes) return fail({ kind: "file_too_large", bytes });
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return fail({ kind: "not_object" });
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return fail({ kind: "not_object" });
  }
  const entries = Object.entries(data);
  if (entries.length > limits.keys) {
    return fail({ kind: "too_many_keys", count: entries.length });
  }
  return succeed(entries);
}

function checkEntry(
  key: string,
  raw: unknown,
  limits: CatalogLimits,
): Result<string, CatalogError> {
  if (key.length > limits.keyChars || !KEY_PATTERN.test(key)) {
    return fail({ kind: "bad_key", key });
  }
  if (typeof raw !== "string") return fail({ kind: "bad_value", key, reason: "not_string" });
  const checked = checkValue(raw, false, limits);
  if (!checked.ok) return fail({ kind: "bad_value", key, reason: checked.error });
  if (key === "manifest.name") {
    const refusal = nameRefusal(checked.value.text);
    if (refusal)
      return fail({ kind: "bad_value", key, reason: NAME_REASON[refusal.kind] ?? refusal.kind });
  }
  return succeed(checked.value.text);
}

export function parseCatalog(
  text: string,
  limits: CatalogLimits = CATALOG_LIMITS,
): Result<Catalog, CatalogError> {
  const entries = catalogEntries(text, limits);
  if (!entries.ok) return entries;
  const catalog = new Map<string, string>();
  for (const [key, raw] of entries.value) {
    const checked = checkEntry(key, raw, limits);
    if (!checked.ok) return checked;
    catalog.set(key, checked.value);
  }
  return succeed(catalog);
}

const DOT = "[.\\u3002]";
const TOKEN_PATTERNS = [
  /(?:https?:\/\/|www\.)[^\s"'<>]+/giu,
  new RegExp(`[\\p{L}\\p{N}._%+-]+@[\\p{L}\\p{N}-]+(?:${DOT}[\\p{L}\\p{N}-]+)+`, "gu"),
  new RegExp(`[\\p{L}\\p{N}-]+(?:${DOT}[\\p{L}\\p{N}-]+)*${DOT}\\p{L}{2,}`, "gu"),
  /\p{Nd}+/gu,
];

function tokens(literals: readonly string[]): string[] {
  const found: string[] = [];
  for (const literal of literals.map((l) => l.normalize("NFKC"))) {
    for (const pattern of TOKEN_PATTERNS) {
      for (const match of literal.matchAll(pattern)) {
        found.push(match[0].replace(/[.\u3002,;:!?)\]]+$/u, ""));
      }
    }
  }
  return found;
}

function supportedLocale(locale: string): boolean {
  try {
    return Intl.PluralRules.supportedLocalesOf([locale]).length > 0;
  } catch {
    return false;
  }
}

const sorted = (values: Iterable<string>) => [...values].sort();
const sameList = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((v, i) => v === b[i]);

function kindsOf(a: Analysis, arg: string): string[] {
  return sorted(a.kinds.get(arg) ?? []);
}

function requiredCategories(src: Analysis, arg: string, allowed: ReadonlySet<string>): string[] {
  const elements = src.pluralElements.filter((el) => el.arg === arg);
  if (elements.length === 0) return [];
  return [...allowed].filter((c) => elements.every((el) => el.branches.includes(c)));
}

function structureError(
  src: Analysis,
  out: Analysis,
  locale: string,
): TranslationError | undefined {
  const expectedArgs = sorted(src.shape.args);
  const gotArgs = sorted(out.shape.args);
  if (!sameList(expectedArgs, gotArgs)) {
    return { kind: "args_differ", expected: expectedArgs, got: gotArgs };
  }
  for (const arg of expectedArgs) {
    const expected = kindsOf(src, arg);
    const got = kindsOf(out, arg);
    if (!sameList(expected, got)) return { kind: "arg_kind", arg, expected, got };
  }
  for (const [arg, keys] of src.selects) {
    const expected = sorted(keys);
    const got = sorted(out.selects.get(arg) ?? []);
    if (!sameList(expected, got)) return { kind: "select_branches", arg, expected, got };
  }
  const allowed = new Set<string>(new Intl.PluralRules(locale).resolvedOptions().pluralCategories);
  for (const { arg, branches } of out.pluralElements) {
    const required = requiredCategories(src, arg, allowed);
    const valid =
      branches.every((b) => allowed.has(b) || /^=\d+$/u.test(b)) &&
      branches.includes("other") &&
      required.every((c) => branches.includes(c));
    if (!valid) {
      return {
        kind: "plural_branches",
        arg,
        expected: sorted([...allowed, "=N"]),
        got: sorted(branches),
      };
    }
  }
  return undefined;
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
// German writes a multi-word name inside a compound with hyphens: Home-Assistant-Dashboard.
const wholeWord = (term: string) =>
  new RegExp(
    `(?<![\\p{L}\\p{N}])${term.split(" ").map(escapeRegExp).join("[ -]")}(?![\\p{L}\\p{N}])`,
    "u",
  );

const WORD_EDGE_END = /[\p{L}-]$/u;
const WORD_EDGE_START = /^[\p{L}-]/u;

function splicedBlock(elements: MessageFormatElement[]): string | undefined {
  for (const [i, el] of elements.entries()) {
    if (el.type !== TYPE.plural && el.type !== TYPE.select) continue;
    const before = elements[i - 1];
    const after = elements[i + 1];
    if (before?.type === TYPE.literal && WORD_EDGE_END.test(before.value)) return el.value;
    if (after?.type === TYPE.literal && WORD_EDGE_START.test(after.value)) return el.value;
    for (const option of Object.values(el.options)) {
      const first = option.value[0];
      if (first?.type === TYPE.literal && first.value.startsWith("-")) return el.value;
      const nested = splicedBlock(option.value);
      if (nested) return nested;
    }
  }
  return undefined;
}

export function validateTranslation(
  source: string,
  translated: string,
  locale: string,
  rules: { banned: readonly RegExp[]; maxRatio: number; keep?: readonly string[] },
): Result<string, TranslationError> {
  if (!supportedLocale(locale)) return fail({ kind: "unknown_locale", locale });
  const src = checkValue(source);
  if (!src.ok) return fail({ kind: "value", side: "source", reason: src.error });
  const out = checkValue(translated, true);
  if (!out.ok) return fail({ kind: "value", side: "translation", reason: out.error });

  const structure = structureError(src.value, out.value, locale);
  if (structure) return fail(structure);

  const spliced = splicedBlock(parse(out.value.text, PARSE_OPTIONS));
  if (spliced) return fail({ kind: "spliced_block", arg: spliced });

  const known = new Set(tokens(src.value.literals));
  for (const token of tokens(out.value.literals)) {
    if (!known.has(token)) return fail({ kind: "new_url_or_number", token });
  }

  for (const rule of rules.banned) {
    const match = out.value.text.match(new RegExp(rule.source, rule.flags.replace(/[gy]/gu, "")));
    if (match) return fail({ kind: "banned_term", term: match[0] });
  }

  for (const term of rules.keep ?? []) {
    const word = wholeWord(term);
    if (word.test(src.value.text) && !word.test(out.value.text)) {
      return fail({ kind: "kept_term", term });
    }
  }

  if (src.value.text.length > RATIO_FREE_CHARS) {
    const ratio = out.value.text.length / src.value.text.length;
    if (ratio > rules.maxRatio) return fail({ kind: "length_ratio", ratio });
  }
  return succeed(out.value.text);
}
