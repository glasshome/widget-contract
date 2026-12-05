const BLANK_LETTERS = /[ㅤᅟᅠﾠ⠀]/gu;
const INVISIBLE = /[\p{Default_Ignorable_Code_Point}\s]/gu;
const CONTROL = /[\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}]/u;

const LATIN = /\p{Script=Latin}/u;
const LOOKALIKE = /[\p{Script=Cyrillic}\p{Script=Greek}]/u;

export function nameRefusal(
  value: string,
): { kind: "blank" | "control" | "mixed_script" | (string & {}) } | null {
  if (value.replace(BLANK_LETTERS, "").replace(INVISIBLE, "") === "") return { kind: "blank" };
  if (CONTROL.test(value)) return { kind: "control" };
  for (const word of value.split(/\s+/u)) {
    if (LATIN.test(word) && LOOKALIKE.test(word)) return { kind: "mixed_script" };
  }
  return null;
}
