import { defineConfig } from "tsdown";

export default defineConfig({
  entry: [
    "src/index.ts",
    "src/capabilities.ts",
    "src/clock.ts",
    "src/i18n.ts",
    "src/i18n-format.ts",
    "src/catalog-build.ts",
    "src/catalog-keys.ts",
    "src/catalog-reserved.ts",
    "src/state-texts.ts",
    "src/sdk-floor.ts",
    "src/dash-releases.ts",
    "src/demo-home.ts",
    "src/sdk-version.ts",
    "src/sidecars.ts",
    "src/state.ts",
    "src/widget-surface.ts",
  ],
  format: ["esm"],
  dts: true,
  clean: true,
  tsconfig: "tsconfig.build.json",
});
