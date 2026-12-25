import type { CommandOf, DeviceClassOf, KindsOf, StateOf, ValueOf } from "./kinds";

// @ts-expect-error "of" is not a light state
export const s: StateOf<"light"> = "of";
// @ts-expect-error a sensor takes no command
export const c: CommandOf<"sensor"> = "power";
// @ts-expect-error a lock takes locked, never power
export const l: CommandOf<"lock"> = "power";

export const pair: ValueOf<"setpoint"> = { low: 19, high: 23 };
export const arm: ValueOf<"arm"> = { mode: "armed_home", code: "1234" };
export const shuffle: ValueOf<"shuffle"> = true;

// @ts-expect-error a number has no timestamp class
export const timestamp: DeviceClassOf<"number"> = "timestamp";
// @ts-expect-error power does not serve a lock
export const lockPower: KindsOf<"power"> = "lock";
// @ts-expect-error power does not serve a vacuum
export const vacuumPower: KindsOf<"power"> = "vacuum";
export const repeat: ValueOf<"repeat"> = "all";
// @ts-expect-error repeat takes off, all or one
export const repeatBad: ValueOf<"repeat"> = "twice";
export const direction: ValueOf<"direction"> = "reverse";
// @ts-expect-error direction takes forward or reverse
export const directionBad: ValueOf<"direction"> = "sideways";
export const members: ValueOf<"members"> = ["media_player.den", "media_player.kitchen"];
// @ts-expect-error members takes the whole list, never one id
export const membersBad: ValueOf<"members"> = "media_player.den";
