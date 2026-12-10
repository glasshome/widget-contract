# @glasshome/widget-contract

Contracts shared by every part of GlassHome: the widget pipeline (SDK, Hub, Dash) and the time contract packages and apps are tested against.

The capability set shown at consent, validated at publish, and enforced at the HA bridge must be computed by the same code. If they drift, the consent screen lies, and that is a vulnerability. This package is that single definition.

## Exports

Every subpath names its audience: `wire` (shared by Hub, Dash and the SDK on the wire), `host` (Dash and Hub code), `build` (CLI and build tooling), `widget-reachable` (a widget bundle may import it). The 1.x line follows semver: a removed or narrowed export is a major.

- `@glasshome/widget-contract` (wire): the manifest schemas (`widgetManifestSchema`, `publishManifestSchema`), `bundleKey`, `checkSdkCompat` and `requiresCapabilities`. 1.x follows semver.
- `@glasshome/widget-contract/capabilities` (wire): the capability grammar, `matchesCapability` (the enforcement predicate, deny by default) and the grant schemas. 1.x follows semver.
- `@glasshome/widget-contract/clock` (widget-reachable): `Clock`, `systemClock`, `sleep`, `timeoutSignal`, `withDeadline` and `createManualClock` for tests. 1.x follows semver.
- `@glasshome/widget-contract/i18n` (host): catalog grammar, `parseCatalog`, `compileMessage` and the catalog limits. 1.x follows semver.
- `@glasshome/widget-contract/catalog-build` (build): compiles a widget's `locales` folder into catalog modules. 1.x follows semver.
- `@glasshome/widget-contract/i18n-format` (widget-reachable): the compiled message types and the formatter that renders them. 1.x follows semver.
- `@glasshome/widget-contract/catalog-keys` (host): `localizeManifest`, the manifest words a catalog translates. 1.x follows semver.
- `@glasshome/widget-contract/catalog-reserved` (host): the reserved catalog keys and the refusals for a catalog that claims one. 1.x follows semver.
- `@glasshome/widget-contract/state-texts` (widget-reachable): `stateText`, the words for an entity's state. 1.x follows semver.
- `@glasshome/widget-contract/demo-home` (host): the entity ids of the demo home. 1.x follows semver.
- `@glasshome/widget-contract/dash-releases` (host): the Dash release list schema and the requirement a release puts on a running Dash. 1.x follows semver.
- `@glasshome/widget-contract/sdk-version` (build): `buildSdkVersion`, `sdkRelease` and the export history lookup. 1.x follows semver.
- `@glasshome/widget-contract/sdk-floor` (build): `deriveFloor`, the SDK floor a built bundle needs. 1.x follows semver.
- `@glasshome/widget-contract/sidecars` (wire): the sidecar file paths and the publish limits. 1.x follows semver.
- `@glasshome/widget-contract/state` (widget-reachable): `WIDGET_STATE_LIMITS`, `checkWidgetStateWrite`, the key and value schemas and `createMemoryWidgetState`, the one owner of every widget state limit. 1.x follows semver.
- `@glasshome/widget-contract/widget-surface` (build): the modules a sealed widget may import and `surfaceViolations`. 1.x follows semver.

## Design notes

- Zero UI dependencies. Runs in Node (Hub), the browser main thread (consent UI), and a Web Worker (enforcement).
- `matchesCapability` requires entity ids; target expansion (area/device/label to entities) happens in the caller before the check.
- Entity narrowing patterns keep the domain literal (`light.living_*`), so a pattern can never widen a grant beyond its domain.

Part of the [GlassHome](https://glasshome.app) widget security architecture.
