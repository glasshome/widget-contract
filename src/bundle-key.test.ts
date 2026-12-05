import { describe, expect, test } from "bun:test";
import { bundleKey } from "./bundle-key";

describe("bundleKey", () => {
  test("matches the historical hub r2 layout", () => {
    expect(bundleKey("glasshome", "clock", "1.0.0", "index.js")).toBe(
      "@glasshome/clock/1.0.0/index.js",
    );
  });

  test("css variant", () => {
    expect(bundleKey("glasshome", "clock", "1.0.0", "index.css")).toBe(
      "@glasshome/clock/1.0.0/index.css",
    );
  });

  test("a sidecar path keeps its folder", () => {
    expect(bundleKey("glasshome", "weather", "1.0.0", "locales/de.json")).toBe(
      "@glasshome/weather/1.0.0/locales/de.json",
    );
  });

  test("refuses a path that climbs or leaves the file grammar", () => {
    for (const bad of ["../x", "locales/../x.json", "notes.txt", "/index.js", ""]) {
      expect(() => bundleKey("glasshome", "weather", "1.0.0", bad)).toThrow();
    }
  });

  test("refuses dot segments, separators and encodings", () => {
    for (const bad of ["..", ".", "a/b", "a\\b", "%2e%2e", ""]) {
      expect(() => bundleKey("glasshome", bad, "1.0.0", "index.js")).toThrow();
      expect(() => bundleKey("glasshome", "clock", bad, "index.js")).toThrow();
    }
  });
});
