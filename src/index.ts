export { bundleKey, isPlainSegment } from "./bundle-key";
export type { HubErrorCode } from "./hub-errors";
export { HUB_ERROR_CODES } from "./hub-errors";
export type { BreakingReason, SettingsChange, SettingsSchema } from "./settings-compare";
export { compareSettings } from "./settings-compare";
export type { CapabilityGrant, ServiceCallFailureKind, ServiceCallRpc } from "./capabilities";
export {
  capabilitiesSchema,
  capabilityGrantSchema,
  doorFailure,
  ENTITY_ID_PATTERN,
  matchesCapability,
  matchesRead,
  serviceCallFailure,
} from "./capabilities";
export type {
  Command,
  CommandOf,
  Condition,
  DeviceClassOf,
  Kind,
  KindsOf,
  Reach,
  StateOf,
  ValueOf,
} from "./kinds";
export {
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
export type { ExampleSetup, PublishFile, WidgetManifest } from "./manifest";
export {
  DEFAULT_EXAMPLE_TIME,
  EXAMPLE_STATE_MAX,
  exampleSetupShape,
  formatSchemaError,
  GridSizeSchema,
  PublishBodySchema,
  PublishConfirmSchema,
  PublishFileSchema,
  PublishRequestSchema,
  publishManifestSchema,
  WIDGET_FIELD_LIMITS,
  WIDGET_NAME_PATTERN,
  WIDGET_SCOPE_PATTERN,
  widgetManifestSchema,
  widgetVersionSchema,
} from "./manifest";
export { nameRefusal } from "./name-refusal";
export type { Locale } from "./sidecar-locale";
export { isSidecarLocale, LOCALES } from "./sidecar-locale";
export type { SdkBlockReason, SdkCompatVerdict } from "./version-compat";
export { checkSdkCompat, requiresCapabilities } from "./version-compat";
