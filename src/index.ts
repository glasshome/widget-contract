export type { BundleFile } from "./bundle-key";
export { bundleKey, isPlainSegment } from "./bundle-key";
export type { CapabilityGrant, ServiceCallRpc } from "./capabilities";
export {
  capabilitiesSchema,
  capabilityGrantSchema,
  describeCapability,
  matchesCapability,
  matchesRead,
} from "./capabilities";
export type { SidecarFile, WidgetManifest } from "./manifest";
export {
  formatSchemaError,
  GridSizeSchema,
  PublishBodySchema,
  PublishConfirmSchema,
  PublishRequestSchema,
  parseGridSize,
  publishManifestSchema,
  serializeGridSize,
  WIDGET_FIELD_LIMITS,
  WIDGET_NAME_PATTERN,
  widgetManifestSchema,
  widgetVersionSchema,
} from "./manifest";
export { nameRefusal } from "./name-refusal";
export type { Locale } from "./sidecar-locale";
export { isSidecarLocale, LOCALES } from "./sidecar-locale";
export {
  HOST_PROVIDED_MODULES,
  hostProvidedModules,
  isHostProvidedModule,
  type SdkMajor,
} from "./shared-modules";
export type { SdkBlockReason, SdkCompatVerdict } from "./version-compat";
export { checkSdkCompat, requiresCapabilities } from "./version-compat";
