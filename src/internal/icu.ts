import { parse, TYPE, type MessageFormatElement } from "@formatjs/icu-messageformat-parser";

const MAX_ICU_DEPTH = 8;

export const PARSE_OPTIONS = {
  ignoreTag: false,
  requiresOtherClause: false,
  shouldParseSkeletons: false,
} as const;

export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export interface IcuShape {
  args: ReadonlySet<string>;
  plurals: ReadonlyMap<string, ReadonlySet<string>>;
}

export const fail = <E>(error: E): { ok: false; error: E } => ({ ok: false, error });
export const succeed = <T>(value: T): { ok: true; value: T } => ({ ok: true, value });

export function sanitizeValue(value: string): Result<string, "control_char" | "bidi"> {
  if (!value.isWellFormed()) return fail("control_char");
  const text = value.normalize("NFC");
  if (/[^\P{Cc}\n]/u.test(text)) return fail("control_char");
  if (/[\p{Bidi_Control}\p{Cf}]/u.test(text)) return fail("bidi");
  return succeed(text);
}

type ArgKind = "plain" | "plural" | "select";

export interface Analysis {
  shape: IcuShape;
  literals: string[];
  kinds: ReadonlyMap<string, ReadonlySet<ArgKind>>;
  selects: ReadonlyMap<string, ReadonlySet<string>>;
  pluralElements: { arg: string; branches: string[] }[];
}

export function analyze(
  value: string,
  pluralOtherOptional = false,
): Result<Analysis, "icu_syntax" | "icu_feature"> {
  let ast: MessageFormatElement[];
  try {
    ast = parse(value, PARSE_OPTIONS);
  } catch {
    return fail("icu_syntax");
  }
  const args = new Set<string>();
  const plurals = new Map<string, Set<string>>();
  const literals: string[] = [];
  const kinds = new Map<string, Set<ArgKind>>();
  const selects = new Map<string, Set<string>>();
  const pluralElements: { arg: string; branches: string[] }[] = [];
  const addKind = (arg: string, kind: ArgKind) => {
    args.add(arg);
    const set = kinds.get(arg) ?? new Set<ArgKind>();
    set.add(kind);
    kinds.set(arg, set);
  };
  let problem: "icu_syntax" | "icu_feature" | undefined;

  // fallow-ignore-next-line complexity -- moved unchanged from i18n.ts
  const walk = (elements: MessageFormatElement[], depth: number): void => {
    if (depth > MAX_ICU_DEPTH) {
      problem ??= "icu_syntax";
      return;
    }
    for (const el of elements) {
      switch (el.type) {
        case TYPE.literal:
          if (/[<>]/u.test(el.value)) problem ??= "icu_feature";
          literals.push(el.value);
          break;
        case TYPE.pound:
          break;
        case TYPE.argument:
          addKind(el.value, "plain");
          break;
        case TYPE.select: {
          addKind(el.value, "select");
          if (!("other" in el.options)) problem ??= "icu_syntax";
          const keys = selects.get(el.value) ?? new Set<string>();
          selects.set(el.value, keys);
          for (const name of Object.keys(el.options)) keys.add(name);
          for (const option of Object.values(el.options)) walk(option.value, depth + 1);
          break;
        }
        case TYPE.plural: {
          if (el.pluralType !== "cardinal" || el.offset !== 0) {
            problem ??= "icu_feature";
            break;
          }
          addKind(el.value, "plural");
          if (!pluralOtherOptional && !("other" in el.options)) problem ??= "icu_syntax";
          pluralElements.push({ arg: el.value, branches: Object.keys(el.options) });
          const branches = plurals.get(el.value) ?? new Set<string>();
          plurals.set(el.value, branches);
          for (const [name, option] of Object.entries(el.options)) {
            branches.add(name);
            walk(option.value, depth + 1);
          }
          break;
        }
        default:
          problem ??= "icu_feature";
      }
    }
  };
  walk(ast, 0);
  return problem
    ? fail(problem)
    : succeed({ shape: { args, plurals }, literals, kinds, selects, pluralElements });
}

export function icuShape(value: string): Result<IcuShape, "icu_syntax" | "icu_feature"> {
  const analysis = analyze(value);
  return analysis.ok ? succeed(analysis.value.shape) : analysis;
}
