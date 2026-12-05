import { type ImportSpecifier, ImportType, initSync, parse } from "es-module-lexer";

const SDK = "@glasshome/widget-sdk";
const UI_SOLID = "@glasshome/ui/solid";

type Lexed = ReturnType<typeof parse>;

export function lex(code: string): Lexed | null {
  initSync();
  try {
    return parse(code);
  } catch {
    return null;
  }
}

const IMPORT_CLAUSE_RE =
  /^import\s*(?:([\w$]+)\s*(?:,\s*)?)?(\{[^}]*\}|\*\s*as\s+[\w$]+)?\s*from\b/;
const BARE_IMPORT_RE = /^import\s*["']/;
const EXPORT_FROM_RE = /^export\s*(\{[^}]*\}|\*(?:\s*as\s+[\w$]+)?)\s*from\b/;

function addClauseNames(clause: string, names: Set<string>): void {
  for (const part of clause.slice(1, -1).split(",")) {
    const name = part.trim().split(/\s+as\s+/)[0];
    if (name) names.add(name);
  }
}

function readStaticClause(raw: string, names: Set<string>): void {
  const statement = raw.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, " ");
  const exported = EXPORT_FROM_RE.exec(statement);
  if (exported) {
    const clause = exported[1] ?? "";
    if (clause.startsWith("{")) addClauseNames(clause, names);
    else names.add("*");
    return;
  }
  if (BARE_IMPORT_RE.test(statement)) return;
  const imported = IMPORT_CLAUSE_RE.exec(statement);
  if (!imported || (imported[1] === undefined && imported[2] === undefined)) {
    names.add("*");
    return;
  }
  if (imported[1]) names.add("default");
  const clause = imported[2];
  if (clause?.startsWith("{")) addClauseNames(clause, names);
  else if (clause) names.add("*");
}

function isDynamic(imp: ImportSpecifier): boolean {
  return (
    imp.t === ImportType.Dynamic ||
    imp.t === ImportType.DynamicSourcePhase ||
    imp.t === ImportType.DynamicDeferPhase
  );
}

/** What a built bundle imports from the SDK, by exported name; `*` when it cannot be listed. */
export function sdkImportsOf(code: string): Set<string> {
  return readImports(code, SDK, code.split(SDK).length - 1);
}

/** What a built bundle imports from exactly `specifier`, by exported name; `*` when it cannot be listed. */
export function importsOf(code: string, specifier: string): Set<string> {
  const quoted = new RegExp(`(["'\`])${specifier.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}\\1`, "g");
  return readImports(code, specifier, code.match(quoted)?.length ?? 0);
}

/** What one import brings in from `specifier`, and whether it names `specifier` itself. */
function readImport(
  code: string,
  imp: ImportSpecifier,
  specifier: string,
): { names: string[]; ours: boolean } {
  if (imp.t === ImportType.ImportMeta) return { names: [], ours: false };
  const dynamic = isDynamic(imp);
  if (dynamic && imp.n === undefined) return { names: ["*"], ours: false };
  if (imp.n !== specifier) return { names: [], ours: false };
  if (dynamic || imp.t !== ImportType.Static) return { names: ["*"], ours: true };
  const names = new Set<string>();
  readStaticClause(code.slice(imp.ss, imp.se), names);
  return { names: [...names], ours: true };
}

function readImports(code: string, specifier: string, mentions: number): Set<string> {
  const lexed = lex(code);
  if (!lexed) return new Set(["*"]);
  const reads = lexed[0].map((imp) => readImport(code, imp, specifier));
  const names = new Set(reads.flatMap((r) => r.names));
  if (mentions > reads.filter((r) => r.ours).length) names.add("*");
  return names;
}

export function uiImportsOf(code: string): boolean {
  return lex(code)?.[0].some((imp) => imp.n === UI_SOLID) ?? false;
}
