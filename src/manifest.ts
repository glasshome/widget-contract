import { valid } from "semver";
import { z } from "zod";
import { capabilitiesSchema, ENTITY_ID_PATTERN } from "./capabilities";
import { PUBLISH_LIMITS, SIDECAR_LIMITS, sidecarPathRefusal } from "./sidecars";
import { requiresCapabilities } from "./version-compat";

/**
 * Canonical widget manifest schema. Single source of truth consumed by the
 * widget SDK (author types + build validation), the Hub (publish
 * validation), and Dash (install validation + consent UI).
 */

export const GridSizeSchema = z.object({
  w: z.number().int().min(1),
  h: z.number().int().min(1),
});

export const WIDGET_FIELD_LIMITS = {
  displayName: 100,
  description: 4000,
  version: 64,
  icon: 256,
  license: 64,
  permissions: 32,
  permissionChars: 64,
  capabilities: 32,
  examples: 20,
  exampleLabel: 100,
  jsonBytes: 131_072,
  jsonDepth: 24,
  extensionKeys: 16,
  extensionsBytes: 4_096,
  manifestBytes: 262_144,
  releaseNotes: 4000,
} as const;

const jsonBytes = (value: unknown): number =>
  new TextEncoder().encode(JSON.stringify(value)).length;

function jsonDepth(value: unknown): number {
  if (value === null || typeof value !== "object") return 0;
  let deepest = 0;
  for (const child of Object.values(value)) deepest = Math.max(deepest, jsonDepth(child));
  return deepest + 1;
}

function jsonWithin(bytes: number, depth: number) {
  return (value: unknown, ctx: z.RefinementCtx) => {
    if (jsonBytes(value) > bytes) {
      ctx.addIssue({ code: "custom", message: `Must serialize to at most ${bytes} bytes` });
    }
    if (jsonDepth(value) > depth) {
      ctx.addIssue({ code: "custom", message: `Must nest at most ${depth} levels` });
    }
  };
}

export const EXAMPLE_STATE_MAX = 16;

/** The instant a preview shows when its example names none. */
export const DEFAULT_EXAMPLE_TIME = "2026-06-21T12:00:00Z";

const EXTENSION_KEY = /^[a-z][a-z0-9_]{0,31}$/;

export const exampleSetupShape = {
  at: z.iso.datetime({ offset: true }).optional(),
  state: z
    .record(
      z.string().regex(ENTITY_ID_PATTERN, "Must be an entity id like 'cover.garage_door'"),
      z.string().regex(/^[a-z_]+$/, "Must be a state word like 'open'"),
    )
    .refine((state) => Object.keys(state).length <= EXAMPLE_STATE_MAX, {
      message: `Must set at most ${EXAMPLE_STATE_MAX} devices`,
    })
    .optional(),
} as const;

export type ExampleSetup = z.infer<z.ZodObject<typeof exampleSetupShape>>;

const exampleSchema = z.object({
  label: z.string().optional(),
  size: GridSizeSchema,
  config: z.record(z.string(), z.unknown()),
  ...exampleSetupShape,
});

const readExampleSchema = z.object({
  label: z.string().optional(),
  size: GridSizeSchema.optional(),
  config: z.record(z.string(), z.unknown()).optional(),
  at: exampleSetupShape.at.catch(undefined),
  state: exampleSetupShape.state.catch(undefined),
});

const widgetCoreShape = {
  name: z.string().min(1),
  description: z.string().optional(),
  icon: z.string().optional(),
  minSize: GridSizeSchema,
  maxSize: GridSizeSchema,
  sdkVersion: z.string().min(1),
} as const;

const manifestShape = {
  ...widgetCoreShape,
  defaultSize: GridSizeSchema.optional(),
  schema: z.record(z.string(), z.unknown()).optional(),
  defaultConfig: z.record(z.string(), z.unknown()).optional(),
  capabilities: capabilitiesSchema.optional(),
  configVersion: z.number().int().min(1).optional(),
  examples: z.array(readExampleSchema).optional(),
  license: z.string().optional(),
  permissions: z.array(z.string()).optional(),
  extensions: z.record(z.string(), z.json()).optional(),
} as const;

/** Read form: every field the manifest carries; unknown keys are stripped, nothing is capped. */
export const widgetManifestSchema = z.object(manifestShape);

export type WidgetManifest = z.infer<typeof widgetManifestSchema>;

const withinJson = z
  .record(z.string(), z.json())
  .superRefine(jsonWithin(WIDGET_FIELD_LIMITS.jsonBytes, WIDGET_FIELD_LIMITS.jsonDepth));

const extensionsSchema = z
  .record(z.string().regex(EXTENSION_KEY, "Must be a key like 'my_key'"), z.json())
  .superRefine((extensions, ctx) => {
    if (Object.keys(extensions).length > WIDGET_FIELD_LIMITS.extensionKeys) {
      ctx.addIssue({
        code: "custom",
        message: `Must have at most ${WIDGET_FIELD_LIMITS.extensionKeys} keys`,
      });
    }
    if (jsonBytes(extensions) > WIDGET_FIELD_LIMITS.extensionsBytes) {
      ctx.addIssue({
        code: "custom",
        message: `Must serialize to at most ${WIDGET_FIELD_LIMITS.extensionsBytes} bytes`,
      });
    }
  });

/**
 * Write form: closed (an unknown key is refused) and capped. A manifest whose
 * sdkVersion range only admits SDK >= 1.0.0 must declare capabilities, possibly
 * empty, so consent has something honest to show.
 */
export const publishManifestSchema = z
  .strictObject({
    ...manifestShape,
    description: z.string().max(WIDGET_FIELD_LIMITS.description).optional(),
    icon: z.string().max(WIDGET_FIELD_LIMITS.icon).optional(),
    schema: withinJson.optional(),
    defaultConfig: withinJson.optional(),
    capabilities: capabilitiesSchema.max(WIDGET_FIELD_LIMITS.capabilities).optional(),
    examples: z
      .array(
        exampleSchema.extend({
          label: z.string().max(WIDGET_FIELD_LIMITS.exampleLabel).optional(),
        }),
      )
      .max(WIDGET_FIELD_LIMITS.examples)
      .optional(),
    license: z.string().max(WIDGET_FIELD_LIMITS.license).optional(),
    permissions: z
      .array(z.string().max(WIDGET_FIELD_LIMITS.permissionChars))
      .max(WIDGET_FIELD_LIMITS.permissions)
      .optional(),
    extensions: extensionsSchema.optional(),
  })
  .superRefine((manifest, ctx) => {
    if (requiresCapabilities(manifest.sdkVersion) && manifest.capabilities === undefined) {
      ctx.addIssue({ code: "custom", path: ["capabilities"], message: "capabilities_required" });
    }
    if (jsonBytes(manifest) > WIDGET_FIELD_LIMITS.manifestBytes) {
      ctx.addIssue({
        code: "custom",
        message: `Must serialize to at most ${WIDGET_FIELD_LIMITS.manifestBytes} bytes`,
      });
    }
    const { minSize, maxSize, defaultSize } = manifest;
    const within = (size: z.infer<typeof GridSizeSchema>, low: typeof size, high: typeof size) =>
      size.w >= low.w && size.h >= low.h && size.w <= high.w && size.h <= high.h;
    if (!within(minSize, minSize, maxSize)) {
      ctx.addIssue({ code: "custom", path: ["minSize"], message: "Must be within maxSize" });
    } else if (defaultSize && !within(defaultSize, minSize, maxSize)) {
      ctx.addIssue({
        code: "custom",
        path: ["defaultSize"],
        message: "Must be within minSize and maxSize",
      });
    }
  });

export const WIDGET_SCOPE_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

/** A published widget's name and version become storage keys and CDN paths. */
export const WIDGET_NAME_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;

export const widgetVersionSchema = z
  .string()
  .max(WIDGET_FIELD_LIMITS.version)
  .refine((v) => valid(v) === v, "Must be a semver version like 1.2.0");

export const PublishFileSchema = z.strictObject({
  path: z.string().min(1).max(128),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  bytes: z.number().int().positive(),
});

export type PublishFile = z.infer<typeof PublishFileSchema>;

const publishFiles = z.array(PublishFileSchema).max(SIDECAR_LIMITS.files + 2);

function publishFilesIssues(files: readonly PublishFile[], ctx: z.RefinementCtx): void {
  const bundles = files.filter((file) => file.path === "index.js");
  const sheets = files.filter((file) => file.path === "index.css");
  if (bundles.length !== 1) {
    ctx.addIssue({ code: "custom", path: ["files"], message: "Must list exactly one index.js" });
  }
  if (sheets.length > 1) {
    ctx.addIssue({ code: "custom", path: ["files"], message: "Must list at most one index.css" });
  }
  if ((bundles[0]?.bytes ?? 0) > PUBLISH_LIMITS.bundleBytes) {
    ctx.addIssue({
      code: "custom",
      path: ["files"],
      message: `index.js must be at most ${PUBLISH_LIMITS.bundleBytes} bytes`,
    });
  }
  if ((sheets[0]?.bytes ?? 0) > PUBLISH_LIMITS.stylesheetBytes) {
    ctx.addIssue({
      code: "custom",
      path: ["files"],
      message: `index.css must be at most ${PUBLISH_LIMITS.stylesheetBytes} bytes`,
    });
  }
  if (files.reduce((sum, file) => sum + file.bytes, 0) > SIDECAR_LIMITS.versionBytes) {
    ctx.addIssue({
      code: "custom",
      path: ["files"],
      message: `Files must total at most ${SIDECAR_LIMITS.versionBytes} bytes`,
    });
  }
  for (const file of files) {
    if (file.path === "index.js" || file.path === "index.css") continue;
    const refusal = sidecarPathRefusal(file.path);
    if (refusal) {
      ctx.addIssue({
        code: "custom",
        path: ["files"],
        message: `${file.path}: ${refusal.kind}`,
      });
    }
  }
}

export const PublishRequestSchema = z
  .strictObject({
    action: z.literal("request"),
    scope: z.string().regex(WIDGET_SCOPE_PATTERN, "Must be lowercase alphanumeric with hyphens"),
    name: z
      .string()
      .regex(WIDGET_NAME_PATTERN, "Must be lowercase alphanumeric with hyphens, up to 64"),
    displayName: z.string().min(1).max(WIDGET_FIELD_LIMITS.displayName),
    manifest: publishManifestSchema,
    files: publishFiles,
    bump: z.enum(["patch", "minor", "major"]).optional(),
    version: widgetVersionSchema.optional(),
    /** Plain text: every reader shows it as typed. */
    releaseNotes: z.string().trim().min(1).max(WIDGET_FIELD_LIMITS.releaseNotes).optional(),
  })
  .superRefine((request, ctx) => {
    if ((request.bump === undefined) === (request.version === undefined)) {
      ctx.addIssue({ code: "custom", message: "Must carry exactly one of bump and version" });
    }
    publishFilesIssues(request.files, ctx);
  });

export const PublishConfirmSchema = z.strictObject({
  action: z.literal("confirm"),
  versionId: z.string().min(1),
  files: publishFiles,
});

export const PublishBodySchema = z.discriminatedUnion("action", [
  PublishRequestSchema,
  PublishConfirmSchema,
]);

/**
 * Format a zod error into a single user-friendly string.
 * Groups issues by path so the output reads like a bulleted list.
 */
export function formatSchemaError(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
      return `${path}: ${issue.message}`;
    })
    .join("; ");
}
