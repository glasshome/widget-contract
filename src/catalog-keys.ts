import {
  collect,
  type JsonSchema,
  type ManifestWords,
  MAX_TEXT_CHARS,
} from "./internal/catalog-walk";

export type { ManifestWords };

export interface LocalizedManifestText {
  localizedName?: string;
  description?: string;
  exampleLabels: (string | undefined)[];
  schema: JsonSchema;
}

export function localizeManifest(
  manifest: ManifestWords,
  lookup: (key: string) => string | undefined,
): LocalizedManifestText {
  const schema: JsonSchema = { ...structuredClone(manifest.schema ?? {}) };
  const entries = collect({ ...manifest, schema });
  for (const entry of entries) {
    const translated = lookup(entry.key);
    if (translated !== undefined) entry.set(translated);
  }
  const examples = manifest.examples;
  const exampleLabels = Array.isArray(examples)
    ? examples.map((_, i) => lookup(`manifest.examples.${i}.label`))
    : [];
  const result: LocalizedManifestText = { exampleLabels, schema };
  const localizedName = lookup("manifest.name");
  if (localizedName !== undefined) result.localizedName = localizedName;
  if (manifest.description !== undefined && manifest.description.length <= MAX_TEXT_CHARS) {
    const description = lookup("manifest.description");
    if (description !== undefined) result.description = description;
  }
  return result;
}
