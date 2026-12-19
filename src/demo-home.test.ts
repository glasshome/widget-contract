import { describe, expect, test } from "bun:test";
import { DEMO_HOME_IDS, DEMO_HOME_STATES } from "./demo-home";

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

describe("DEMO_HOME_STATES", () => {
  test("every posed id is a demo home id", () => {
    const ids = new Set(DEMO_HOME_IDS);
    expect(Object.keys(DEMO_HOME_STATES).filter((id) => !ids.has(id))).toEqual([]);
  });

  test("every entry has a word, each a lowercase state word", () => {
    for (const words of Object.values(DEMO_HOME_STATES)) {
      expect(words.length).toBeGreaterThan(0);
      for (const word of words) expect(word).toMatch(/^[a-z_]+$/);
    }
  });

  test("the garage door takes open and closed", () => {
    expect(DEMO_HOME_STATES["cover.garage_door"]).toEqual(["open", "closed"]);
  });
});
