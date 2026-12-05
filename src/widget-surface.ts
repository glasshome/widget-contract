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
  2: ["solid-js", "@solidjs/web", "@glasshome/widget-sdk"],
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
