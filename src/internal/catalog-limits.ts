export const CATALOG_LIMITS = {
  keys: 2000,
  keyChars: 128,
  valueChars: 2000,
  fileBytes: 262144,
} as const;

export type CatalogLimits = { readonly [K in keyof typeof CATALOG_LIMITS]: number };
