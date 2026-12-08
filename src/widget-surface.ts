import surfaceV2 from "./widget-surface-v2.json" with { type: "json" };
import { importsOf } from "./internal/module-imports";
import type { SdkMajor } from "./sdk-version";

export interface WidgetSurface {
  modules: Record<string, string[] | "entry">;
  withheld: Record<string, Record<string, string[]>>;
}

export const BY_MAJOR: Readonly<Record<SdkMajor, readonly string[]>> = {
  1: [
    "solid-js",
    "solid-js/web",
    "solid-js/store",
    "iconify-icon",
    "@glasshome/widget-sdk",
    "@glasshome/ui/solid",
    "@glasshome/sync-layer/solid",
    "@glasshome/sync-layer",
  ],
  2: ["solid-js", "@solidjs/web", "@glasshome/widget-sdk", "@glasshome/widget-sdk/hass"],
};

/** True when the host serves `id` to widgets built for SDK `major`, so that build leaves it external. */
export function isHostProvidedModule(id: string, major: SdkMajor): boolean {
  return BY_MAJOR[major].includes(id);
}

/** What a widget built for SDK major 2 may import from each module the Solid 2 guest serves. */
export const WIDGET_SURFACE_V2: WidgetSurface = surfaceV2 as unknown as WidgetSurface;

function moduleViolations(module: string, names: Set<string>, surface: WidgetSurface): string[] {
  const allowed = surface.modules[module];
  if (allowed === undefined) return [`${module}: not served to this major`];
  const withheld = new Set(Object.values(surface.withheld[module] ?? {}).flat());
  const refused = (name: string) =>
    allowed === "entry" ? withheld.has(name) : !allowed.includes(name);
  return [...names]
    .filter(refused)
    .map((name) => (name === "*" ? `${module}: unlisted import` : `${module}: ${name}`));
}

/** Each import of a built widget bundle that its SDK major's guest does not expose. */
export function surfaceViolations(code: string, surface: WidgetSurface): string[] {
  const modules = new Set([...BY_MAJOR[1], ...BY_MAJOR[2], ...Object.keys(surface.modules)]);
  return [...modules].flatMap((module) => {
    const names = importsOf(code, module);
    return names.size === 0 ? [] : moduleViolations(module, names, surface);
  });
}

const MATERIAL_NAMES = [
  "accent",
  "blur",
  "clarity",
  "control-fill",
  "control-knob",
  "control-track",
  "face",
  "glow",
  "pressed",
  "raised",
  "tint",
  "well",
].map((name) => `--material-${name}`);

const THEME_COLOURS = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "destructive-foreground",
  "border",
  "input",
  "ring",
  "scrim",
  "success",
  "warning",
  "primary-tint-foreground",
  "accent-tint-foreground",
  "warning-tint-foreground",
  "chart-1",
  "chart-3",
  "chart-4",
].map((name) => `--${name}`);

/** The custom properties a widget may read; frozen for 2.x, new names append. */
export const READABLE_CSS: {
  readonly prefixes: readonly string[];
  readonly names: readonly string[];
  readonly warn: readonly string[];
} = Object.freeze({
  prefixes: Object.freeze(["--widget-"]),
  names: Object.freeze([
    ...MATERIAL_NAMES,
    "--surface-tone",
    "--surface-wash",
    ...THEME_COLOURS,
    "--radius",
    "--radius-sm",
    "--shadow",
    "--font-mono",
    "--duration-morph",
    "--ease-morph",
    "--motion-play",
    "--motion-ambient",
    "--duration-state",
    "--tone-info",
    "--tone-success",
    "--tone-warning",
    "--tone-accent",
  ]),
  warn: Object.freeze(["--glass-"]),
});

/** Material names SDK 2 removed; a widget that reads one is refused. */
export const RETIRED_CSS: readonly string[] = Object.freeze(
  [
    "depth",
    "hue",
    "reach",
    "ink",
    "ink-level",
    "ink-lift",
    "edge-width",
    "edge-ink",
    "edge-accent",
  ].map((name) => `--material-${name}`),
);

export function cssReadVerdict(name: string): {
  kind: "read" | "warn" | "refuse" | "unlisted" | (string & {});
} {
  if (name.startsWith("--_") || RETIRED_CSS.includes(name)) return { kind: "refuse" };
  if (READABLE_CSS.names.includes(name)) return { kind: "read" };
  if (READABLE_CSS.prefixes.some((prefix) => name.startsWith(prefix))) return { kind: "read" };
  if (READABLE_CSS.warn.some((prefix) => name.startsWith(prefix))) return { kind: "warn" };
  return { kind: "unlisted" };
}
