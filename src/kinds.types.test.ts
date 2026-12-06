import type { CommandOf, StateOf, ValueOf } from "./kinds";

// @ts-expect-error "of" is not a light state
export const s: StateOf<"light"> = "of";
// @ts-expect-error a sensor takes no command
export const c: CommandOf<"sensor"> = "power";
// @ts-expect-error a lock takes locked, never power
export const l: CommandOf<"lock"> = "power";

export const pair: ValueOf<"setpoint"> = { low: 19, high: 23 };
export const arm: ValueOf<"arm"> = { mode: "armed_home", code: "1234" };
export const shuffle: ValueOf<"shuffle"> = true;
