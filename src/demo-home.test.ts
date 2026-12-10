import { describe, expect, test } from "bun:test";
import { DEMO_HOME_IDS } from "./demo-home";

describe("DEMO_HOME_IDS", () => {
  test("holds the demo home ids", () => {
    expect(DEMO_HOME_IDS).toHaveLength(356);
    expect(DEMO_HOME_IDS).toContain("light.bathroom");
  });

  test("names each id once, as domain.object", () => {
    expect(new Set(DEMO_HOME_IDS).size).toBe(DEMO_HOME_IDS.length);
    for (const id of DEMO_HOME_IDS) expect(id).toMatch(/^[a-z_]+\.[a-z0-9_]+$/);
  });

  test("leaves out every id that names the host system", () => {
    expect(DEMO_HOME_IDS).not.toContain("button.restart_home_assistant");
    const hostNamed = DEMO_HOME_IDS.filter((id) =>
      /home_assistant|hassio|supervisor|glasshome/.test(id.split(".")[1] ?? ""),
    );
    expect(hostNamed).toEqual([]);
  });
});
