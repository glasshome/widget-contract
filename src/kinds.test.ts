import { describe, expect, test } from "bun:test";
import { ENTITY_ID_PATTERN } from "./capabilities";
import {
  COMMANDS,
  CONDITIONS,
  DEVICE_CLASSES,
  isKind,
  KIND_ALIASES,
  KINDS,
  ON_MEANING,
  RANGED,
  REACH,
  STATE_WORDS,
} from "./kinds";

describe("kinds", () => {
  test("24 kinds", () => {
    expect(KINDS).toHaveLength(24);
    expect(isKind("script")).toBe(false);
    expect(isKind("calendar")).toBe(true);
  });

  test("no state row holds a reach word or Home Assistant's two (R-67)", () => {
    expect(REACH).toEqual(["online", "asleep", "offline"]);
    for (const words of Object.values(STATE_WORDS))
      for (const w of [...REACH, "unavailable", "unknown"])
        expect((words ?? []) as readonly string[]).not.toContain(w);
  });

  test("each word settles on its field within its tolerance, or on acceptance (R-66)", () => {
    expect(COMMANDS.level.tolerance).toBe(1);
    expect(COMMANDS.position.tolerance).toBe(1);
    expect(COMMANDS.setpoint.tolerance).toBe(0.5);
    expect(COMMANDS.colorTemp.tolerance).toBe(50);
    expect(COMMANDS.power.tolerance).toBe(0);
    for (const w of ["press", "stop", "next", "previous", "seek", "arm"] as const)
      expect(COMMANDS[w].tolerance).toBeNull();
  });

  test("one entity id pattern (R-73)", () => {
    expect(ENTITY_ID_PATTERN.exec("input_boolean.guest")?.groups).toEqual({
      prefix: "input_boolean",
      local: "guest",
    });
    expect(ENTITY_ID_PATTERN.test("sensor:external_stat")).toBe(false);
    expect(ENTITY_ID_PATTERN.test("light")).toBe(false);
    expect(ENTITY_ID_PATTERN.test("Light.porch")).toBe(false);
  });

  test("every command names kinds from the list", () => {
    for (const { kinds } of Object.values(COMMANDS))
      for (const k of kinds) expect(isKind(k)).toBe(true);
  });

  test("no tap or toggle word (R-49)", () => {
    expect(Object.keys(COMMANDS)).not.toContain("tap");
    expect(Object.keys(COMMANDS)).not.toContain("toggle");
  });

  test("a lock takes locked, never power", () => {
    expect(COMMANDS.locked.kinds).toEqual(["lock"]);
    expect(COMMANDS.power.kinds as readonly string[]).not.toContain("lock");
    expect(COMMANDS.power.kinds as readonly string[]).not.toContain("vacuum");
    expect(ON_MEANING.lock).toEqual(["locked"]);
  });

  test("a paused player reads on, a standby player off", () => {
    expect(ON_MEANING.media_player).toContain("paused");
    expect(ON_MEANING.media_player).not.toContain("standby");
    expect(ON_MEANING.media_player).not.toContain("off");
  });

  test("every ranged word is numeric", () => {
    expect([...RANGED].sort()).toEqual([
      "colorTemp",
      "level",
      "position",
      "seek",
      "setpoint",
      "tilt",
      "value",
      "volume",
    ]);
  });

  test("a fan turns and a player shuffles, repeats and picks a sound mode (R-54)", () => {
    expect(COMMANDS.direction.kinds).toEqual(["fan"]);
    expect(COMMANDS.shuffle.kinds).toEqual(["media_player"]);
    expect(COMMANDS.repeat.kinds).toEqual(["media_player"]);
    expect(COMMANDS.soundMode.kinds).toEqual(["media_player"]);
  });

  test("a player links with others through a list of entity ids it reports back", () => {
    expect(COMMANDS.members).toEqual({ kinds: ["media_player"], value: "entities", tolerance: 0 });
  });

  test("helpers read as kinds (R-53)", () => {
    expect(KIND_ALIASES).toEqual({ input_boolean: "switch", script: "scene" });
  });

  test("15 weather conditions", () => {
    expect(CONDITIONS).toHaveLength(15);
    expect(STATE_WORDS.weather).toBe(CONDITIONS);
  });

  test("every on-meaning state is a state of its kind, and free-text kinds read on unless listed", () => {
    for (const [kind, row] of Object.entries(ON_MEANING)) {
      const words = STATE_WORDS[kind as keyof typeof STATE_WORDS] as readonly string[] | null;
      const listed = Array.isArray(row) ? row : (row as { except: readonly string[] }).except;
      if (words) for (const s of listed) expect(words).toContain(s);
      else expect(Array.isArray(row)).toBe(false);
    }
    expect(STATE_WORDS.water_heater).toBeNull();
    expect(ON_MEANING.water_heater).toEqual({ except: ["off"] });
  });

  test("a vacuum has no power word, and the tables are frozen", () => {
    expect(Object.isFrozen(KIND_ALIASES)).toBe(true);
    expect(Object.isFrozen(COMMANDS)).toBe(true);
    expect(Object.isFrozen(KINDS)).toBe(true);
  });

  test("device classes hold the nine kinds Home Assistant gives them", () => {
    expect(Object.keys(DEVICE_CLASSES).sort()).toEqual([
      "binary_sensor",
      "button",
      "cover",
      "humidifier",
      "media_player",
      "number",
      "sensor",
      "switch",
      "valve",
    ]);
    expect(DEVICE_CLASSES.sensor).toContain("timestamp");
    expect(DEVICE_CLASSES.number as readonly string[]).not.toContain("timestamp");
  });
});
