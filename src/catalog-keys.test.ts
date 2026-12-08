import { describe, expect, test } from "bun:test";
import { localizeManifest } from "./catalog-keys";
import { collect, reservedSegment } from "./internal/catalog-walk";

describe("catalog-keys", () => {
  test("catalog-keys reaches no parser", () => {
    const schema = { type: "object", properties: { mode: { type: "string", title: "Mode" } } };
    const out = localizeManifest({ name: "", schema }, (key) =>
      key === "manifest.config.mode.title" ? "Mode de chauffe" : undefined,
    );
    expect((out.schema.properties as Record<string, { title: string }>).mode.title).toBe(
      "Mode de chauffe",
    );
  });

  test("an issue text is a catalog key under its field", () => {
    const schema = {
      type: "object",
      properties: {
        cheapBelow: { type: "number", title: "Cheap below", issues: { "needs-price": "x" } },
      },
    };
    const keys = collect({ name: "n", schema })
      .map((entry) => entry.key)
      .filter((key) => key.includes("issues"));
    const field = reservedSegment("cheapBelow");
    expect(keys).toEqual([`manifest.config.${field}.issues.needs-price`]);
    const out = localizeManifest({ name: "", schema }, (key) =>
      key === `manifest.config.${field}.issues.needs-price` ? "Besoin d'un capteur" : undefined,
    );
    const node = (out.schema.properties as Record<string, { issues: Record<string, string> }>)
      .cheapBelow;
    expect(node.issues["needs-price"]).toBe("Besoin d'un capteur");
  });

  test("a field named issues takes a reserved segment", () => {
    const schema = {
      type: "object",
      properties: { issues: { type: "string", title: "Issues" } },
    };
    expect(collect({ name: "n", schema }).map((entry) => entry.key)).toContain(
      `manifest.config.${reservedSegment("issues")}.title`,
    );
    expect(reservedSegment("issues")).toStartWith("x-");
  });
});
