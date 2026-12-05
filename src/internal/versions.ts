export interface Version {
  major: number;
  minor: number;
  patch: number;
  prerelease: string | undefined;
}

const VERSION_RE = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;

export function parseVersion(v: string): Version | null {
  const m = VERSION_RE.exec(v);
  if (!m) return null;
  return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]), prerelease: m[4] };
}

// fallow-ignore-next-line complexity -- moved unchanged from sdk-floor.ts
function comparePrerelease(a: string, b: string): number {
  const as = a.split(".");
  const bs = b.split(".");
  for (let k = 0; k < Math.max(as.length, bs.length); k++) {
    const x = as[k];
    const y = bs[k];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    if (x === y) continue;
    const xn = /^\d+$/.test(x);
    const yn = /^\d+$/.test(y);
    if (xn && yn) return Number(x) - Number(y);
    if (xn !== yn) return xn ? -1 : 1;
    return x < y ? -1 : 1;
  }
  return 0;
}

export function compareVersions(a: Version, b: Version): number {
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  if (a.patch !== b.patch) return a.patch - b.patch;
  if (a.prerelease === undefined) return b.prerelease === undefined ? 0 : 1;
  if (b.prerelease === undefined) return -1;
  return comparePrerelease(a.prerelease, b.prerelease);
}

/** Semver order; unparseable versions sort last. */
export function compareSdkVersions(a: string, b: string): number {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  if (pa && pb) return compareVersions(pa, pb);
  if (pa) return -1;
  if (pb) return 1;
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Stable releases in the build's major, from 1.0.0 up to the build, that the history has no entry for. */
export function missingReleases(
  history: Record<string, string[]>,
  releases: readonly string[],
  buildSdk: string,
): string[] {
  const build = parseVersion(buildSdk);
  if (!build) return [];
  return releases
    .filter((release) => {
      const v = parseVersion(release);
      return (
        v !== null &&
        v.prerelease === undefined &&
        v.major === build.major &&
        v.major >= 1 &&
        compareVersions(v, build) < 0 &&
        !(release in history)
      );
    })
    .sort(compareSdkVersions);
}
