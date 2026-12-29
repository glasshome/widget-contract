export const KINDS = Object.freeze([
  "alarm_control_panel",
  "binary_sensor",
  "button",
  "calendar",
  "camera",
  "climate",
  "cover",
  "fan",
  "humidifier",
  "light",
  "lock",
  "media_player",
  "number",
  "remote",
  "scene",
  "select",
  "sensor",
  "siren",
  "sun",
  "switch",
  "vacuum",
  "valve",
  "water_heater",
  "weather",
] as const);

export type Kind = (typeof KINDS)[number];

const KIND_SET: ReadonlySet<string> = new Set(KINDS);

export function isKind(word: string): word is Kind {
  return KIND_SET.has(word);
}

export const KIND_ALIASES: Readonly<Record<string, Kind>> = Object.freeze({
  input_boolean: "switch",
  script: "scene",
});

export const CONDITIONS = Object.freeze([
  "clear-night",
  "cloudy",
  "exceptional",
  "fog",
  "hail",
  "lightning",
  "lightning-rainy",
  "partlycloudy",
  "pouring",
  "rainy",
  "snowy",
  "snowy-rainy",
  "sunny",
  "windy",
  "windy-variant",
] as const);

export type Condition = (typeof CONDITIONS)[number];

export const REACH = Object.freeze(["online", "asleep", "offline"] as const);

export type Reach = (typeof REACH)[number];

const ON_OFF = ["on", "off"] as const;

export const STATE_WORDS = Object.freeze({
  alarm_control_panel: [
    "disarmed",
    "armed_home",
    "armed_away",
    "armed_night",
    "armed_vacation",
    "armed_custom_bypass",
    "pending",
    "arming",
    "disarming",
    "triggered",
  ],
  binary_sensor: ON_OFF,
  button: null,
  calendar: ON_OFF,
  camera: ["idle", "recording", "streaming"],
  climate: ["off", "heat", "cool", "heat_cool", "auto", "dry", "fan_only"],
  cover: ["open", "closed", "opening", "closing"],
  fan: ON_OFF,
  humidifier: ON_OFF,
  light: ON_OFF,
  lock: ["locked", "unlocked", "locking", "unlocking", "opening", "open", "jammed"],
  media_player: ["off", "on", "idle", "playing", "paused", "standby", "buffering"],
  number: null,
  remote: ON_OFF,
  scene: null,
  select: null,
  sensor: null,
  siren: ON_OFF,
  sun: ["above_horizon", "below_horizon"],
  switch: ON_OFF,
  vacuum: ["cleaning", "docked", "idle", "paused", "returning", "error"],
  valve: ["open", "closed", "opening", "closing"],
  water_heater: null,
  weather: CONDITIONS,
} as const satisfies { readonly [K in Kind]: readonly string[] | null });

export type StateOf<K extends Kind> = (typeof STATE_WORDS)[K] extends readonly (infer W)[]
  ? W
  : string;

type OnMeaningRow<K extends Kind> =
  | readonly StateOf<K>[]
  | { readonly except: readonly StateOf<K>[] };

export const ON_MEANING: { readonly [K in Kind]?: OnMeaningRow<K> } = Object.freeze({
  alarm_control_panel: [
    "armed_home",
    "armed_away",
    "armed_night",
    "armed_vacation",
    "armed_custom_bypass",
    "pending",
    "arming",
    "disarming",
    "triggered",
  ],
  binary_sensor: ["on"],
  calendar: ["on"],
  climate: ["heat", "cool", "heat_cool", "auto", "dry", "fan_only"],
  cover: ["open", "opening", "closing"],
  fan: ["on"],
  humidifier: ["on"],
  light: ["on"],
  lock: ["locked"],
  media_player: ["on", "idle", "playing", "paused", "buffering"],
  remote: ["on"],
  siren: ["on"],
  switch: ["on"],
  vacuum: ["cleaning", "returning"],
  valve: ["open", "opening", "closing"],
  water_heater: { except: ["off"] },
});

const SENSOR_CLASSES = [
  "date",
  "enum",
  "timestamp",
  "absolute_humidity",
  "apparent_power",
  "aqi",
  "area",
  "atmospheric_pressure",
  "battery",
  "blood_glucose_concentration",
  "carbon_monoxide",
  "carbon_dioxide",
  "conductivity",
  "current",
  "data_rate",
  "data_size",
  "distance",
  "duration",
  "energy",
  "energy_distance",
  "energy_storage",
  "frequency",
  "gas",
  "humidity",
  "illuminance",
  "irradiance",
  "moisture",
  "monetary",
  "nitrogen_dioxide",
  "nitrogen_monoxide",
  "nitrous_oxide",
  "ozone",
  "ph",
  "pm1",
  "pm10",
  "pm25",
  "pm4",
  "power_factor",
  "power",
  "precipitation",
  "precipitation_intensity",
  "pressure",
  "reactive_energy",
  "reactive_power",
  "signal_strength",
  "sound_pressure",
  "speed",
  "sulphur_dioxide",
  "temperature",
  "temperature_delta",
  "volatile_organic_compounds",
  "volatile_organic_compounds_parts",
  "voltage",
  "volume",
  "volume_storage",
  "volume_flow_rate",
  "water",
  "weight",
  "wind_direction",
  "wind_speed",
] as const;

export const DEVICE_CLASSES = Object.freeze({
  binary_sensor: [
    "battery",
    "battery_charging",
    "carbon_monoxide",
    "cold",
    "connectivity",
    "door",
    "garage_door",
    "gas",
    "heat",
    "light",
    "lock",
    "moisture",
    "motion",
    "moving",
    "occupancy",
    "opening",
    "plug",
    "power",
    "presence",
    "problem",
    "running",
    "safety",
    "smoke",
    "sound",
    "tamper",
    "update",
    "vibration",
    "window",
  ],
  button: ["identify", "restart", "update"],
  cover: [
    "awning",
    "blind",
    "curtain",
    "damper",
    "door",
    "garage",
    "gate",
    "shade",
    "shutter",
    "window",
  ],
  humidifier: ["humidifier", "dehumidifier"],
  media_player: ["tv", "speaker", "receiver"],
  number: SENSOR_CLASSES.filter((c) => c !== "date" && c !== "enum" && c !== "timestamp"),
  sensor: SENSOR_CLASSES,
  switch: ["outlet", "switch"],
  valve: ["water", "gas"],
} as const satisfies { readonly [K in Kind]?: readonly string[] });

export type DeviceClassOf<K extends Kind> = K extends keyof typeof DEVICE_CLASSES
  ? (typeof DEVICE_CLASSES)[K][number]
  : undefined;

interface ValueTypes {
  boolean: boolean;
  number: number;
  string: string;
  none: undefined;
  setpoint: number | { low: number; high: number };
  color: { h: number; s: number };
  arm: { mode: string; code?: string };
  /** Entity ids: a grant has to cover each one, as it covers the command's targets. */
  entities: readonly string[];
}

type ValueShape = keyof ValueTypes;

interface CommandRow {
  readonly kinds: readonly Kind[];
  readonly value: ValueShape;
  readonly tolerance: number | null;
  readonly options?: readonly string[];
}

const LEVEL = ["light", "fan"] as const;
const COVERED = ["cover", "valve"] as const;

export const COMMANDS = Object.freeze({
  power: {
    kinds: [
      "light",
      "switch",
      "fan",
      "humidifier",
      "siren",
      "remote",
      "media_player",
      "climate",
      "water_heater",
    ],
    value: "boolean",
    tolerance: 0,
  },
  locked: { kinds: ["lock"], value: "boolean", tolerance: 0 },
  open: { kinds: COVERED, value: "boolean", tolerance: 0 },
  stop: { kinds: COVERED, value: "none", tolerance: null },
  position: { kinds: COVERED, value: "number", tolerance: 1 },
  tilt: { kinds: ["cover"], value: "number", tolerance: 1 },
  level: { kinds: LEVEL, value: "number", tolerance: 1 },
  volume: { kinds: ["media_player"], value: "number", tolerance: 1 },
  muted: { kinds: ["media_player"], value: "boolean", tolerance: 0 },
  playing: { kinds: ["media_player"], value: "boolean", tolerance: 0 },
  next: { kinds: ["media_player"], value: "none", tolerance: null },
  previous: { kinds: ["media_player"], value: "none", tolerance: null },
  seek: { kinds: ["media_player"], value: "number", tolerance: null },
  source: { kinds: ["media_player"], value: "string", tolerance: 0 },
  shuffle: { kinds: ["media_player"], value: "boolean", tolerance: 0 },
  repeat: {
    kinds: ["media_player"],
    value: "string",
    tolerance: 0,
    options: ["off", "all", "one"],
  },
  soundMode: { kinds: ["media_player"], value: "string", tolerance: 0 },
  members: { kinds: ["media_player"], value: "entities", tolerance: 0 },
  setpoint: {
    kinds: ["climate", "water_heater", "humidifier"],
    value: "setpoint",
    tolerance: 0.5,
  },
  value: { kinds: ["number"], value: "number", tolerance: 0 },
  color: { kinds: ["light"], value: "color", tolerance: 3 },
  colorTemp: { kinds: ["light"], value: "number", tolerance: 50 },
  effect: { kinds: ["light"], value: "string", tolerance: 0 },
  mode: { kinds: ["climate", "humidifier", "water_heater"], value: "string", tolerance: 0 },
  preset: { kinds: ["climate", "fan"], value: "string", tolerance: 0 },
  fanMode: { kinds: ["climate"], value: "string", tolerance: 0 },
  oscillating: { kinds: ["fan"], value: "boolean", tolerance: 0 },
  direction: {
    kinds: ["fan"],
    value: "string",
    tolerance: 0,
    options: ["forward", "reverse"],
  },
  arm: { kinds: ["alarm_control_panel"], value: "arm", tolerance: null },
  option: { kinds: ["select"], value: "string", tolerance: 0 },
  press: { kinds: ["button", "scene"], value: "none", tolerance: null },
} as const satisfies Record<string, CommandRow>);

export type Command = keyof typeof COMMANDS;

export type KindsOf<C extends Command> = (typeof COMMANDS)[C]["kinds"][number];

export type CommandOf<K extends Kind> = {
  [C in Command]: K extends KindsOf<C> ? C : never;
}[Command];

export type ValueOf<C extends Command> = (typeof COMMANDS)[C] extends {
  readonly options: readonly (infer O)[];
}
  ? O
  : ValueTypes[(typeof COMMANDS)[C]["value"]];

export const RANGED: readonly Command[] = Object.freeze([
  "level",
  "position",
  "tilt",
  "volume",
  "seek",
  "setpoint",
  "value",
  "colorTemp",
] as const);
