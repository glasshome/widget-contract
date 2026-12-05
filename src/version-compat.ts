import { intersects, minVersion, parse, satisfies, validRange } from "semver";

export type SdkBlockReason = "unparseable" | "major" | "too_old" | (string & {});

export type SdkCompatVerdict = { kind: "mount" } | { kind: "block"; reason: SdkBlockReason };

// A prerelease host (1.0.0-rc.1) sorts BELOW its release (1.0.0), so it fails
// ranges like ^1.0.0 even with includePrerelease. A prerelease of X claims X's
// API surface in our ecosystem, so retry with the host's base version. This
// generalizes the loader's INS-04 fix.
function hostSatisfies(hostSdkVersion: string, widgetSdkRange: string): boolean {
  if (satisfies(hostSdkVersion, widgetSdkRange, { includePrerelease: true })) return true;
  const host = parse(hostSdkVersion);
  if (!host || host.prerelease.length === 0) return false;
  return satisfies(`${host.major}.${host.minor}.${host.patch}`, widgetSdkRange, {
    includePrerelease: true,
  });
}

function blockReason(hostSdkVersion: string, widgetSdkRange: string): SdkBlockReason {
  const host = parse(hostSdkVersion);
  if (!host || validRange(widgetSdkRange) === null) return "unparseable";
  const floor = minVersion(widgetSdkRange);
  if (!floor) return "unparseable";
  if (floor.major !== host.major) return "major";
  if (host.major === 0 && floor.minor !== host.minor) return "major";
  return "too_old";
}

export function checkSdkCompat(hostSdkVersion: string, widgetSdkRange: string): SdkCompatVerdict {
  try {
    if (hostSatisfies(hostSdkVersion, widgetSdkRange)) return { kind: "mount" };
    return { kind: "block", reason: blockReason(hostSdkVersion, widgetSdkRange) };
  } catch {
    return { kind: "block", reason: "unparseable" };
  }
}

/**
 * True when a manifest's sdkVersion range only admits SDK >= 1.0.0, i.e. the
 * capability-aware SDK generation. Publish validation uses this to require a
 * capabilities declaration. Invalid or wildcard ranges return false — they
 * are rejected elsewhere.
 */
export function requiresCapabilities(widgetSdkRange: string): boolean {
  if (validRange(widgetSdkRange) === null || widgetSdkRange === "*") return false;
  try {
    return !intersects(widgetSdkRange, "<1.0.0", { includePrerelease: true });
  } catch {
    return false;
  }
}
