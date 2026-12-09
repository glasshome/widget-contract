export type SdkMajor = 1 | 2;

const MAJOR_RE = /^(\d+)\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

/** The SDK version a build stands for: the package version, or the first release of a major the SDK declares ahead of it. */
export function buildSdkVersion(pkg: {
  version?: unknown;
  glasshome?: { sdkMajor?: unknown };
}): string | null {
  if (typeof pkg.version !== "string") return null;
  const major = pkg.glasshome?.sdkMajor;
  const versionMajor = MAJOR_RE.exec(pkg.version)?.[1];
  if (versionMajor === undefined || typeof major !== "number" || major <= Number(versionMajor))
    return pkg.version;
  return `${major}.0.0`;
}

const RELEASE_RE = /^(\d+\.\d+\.\d+)-[0-9A-Za-z.-]+(?:\+[0-9A-Za-z.-]+)?$/;

/** A prerelease SDK claims its release's API surface: 2.0.0-rc.1 stands for 2.0.0. */
export function sdkRelease(version: string): string {
  return RELEASE_RE.exec(version)?.[1] ?? version;
}

/** The export history with the build's exports also under its release, so a lookup by `sdkRelease(build)` finds them. */
export function historyAtRelease(
  history: Record<string, string[]>,
  buildSdk: string,
): Record<string, string[]> {
  const release = sdkRelease(buildSdk);
  const exports = history[release] ?? history[buildSdk];
  return exports && release !== buildSdk ? { ...history, [release]: exports } : history;
}
