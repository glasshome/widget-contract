import { z } from "zod";
import { KIND_ALIASES } from "./kinds";

/**
 * Capability grammar for widget home-control access.
 *
 * One grant = one consent sentence. The same grant object is rendered at
 * install time and enforced at runtime
 * (matchesCapability), so what the user approved is what gets enforced,
 * by construction. Keep this file free of UI and platform dependencies:
 * it runs in the Hub (Node), the Dash main thread, and the HA bridge Worker.
 */

const PREFIX_SOURCE = "[a-z_][a-z0-9_]*";

const DOMAIN_REGEX = new RegExp(`^${PREFIX_SOURCE}$`);

// Entity narrowing patterns: literal entity ids with optional "*" globs in
// the object id, e.g. "light.living_*". The domain part stays literal so a
// pattern can never widen a grant beyond its domain.
const ENTITY_PATTERN_REGEX = new RegExp(`^${PREFIX_SOURCE}\\.[a-z0-9_*]+$`);

export const ENTITY_ID_PATTERN = new RegExp(`^(?<prefix>${PREFIX_SOURCE})\\.(?<local>[a-z0-9_]+)$`);

const SERVICE_REGEX = /^[a-z][a-zA-Z0-9_]*$/;

export const capabilityGrantSchema = z.object({
  domain: z.string().regex(DOMAIN_REGEX, "Must be a Home Assistant domain like 'light'"),
  access: z.enum(["read", "control"]),
  entities: z
    .array(
      z.string().regex(ENTITY_PATTERN_REGEX, "Must be an entity id pattern like 'light.living_*'"),
    )
    .min(1)
    .optional(),
  services: z
    .array(z.string().regex(SERVICE_REGEX, "Must be a service name like 'turn_on'"))
    .min(1)
    .optional(),
});

export const capabilitiesSchema = z.array(capabilityGrantSchema).max(32);

export type CapabilityGrant = z.infer<typeof capabilityGrantSchema>;

/**
 * A service call as seen by the enforcement point. The caller (the HA bridge
 * Worker) must expand area/device/label targets to concrete entity ids
 * BEFORE building this — enforcement only reasons about entity ids.
 */
export interface ServiceCallRpc {
  domain: string;
  service: string;
  entityIds: string[];
}

export type ServiceCallFailureKind =
  | "failed"
  | "refused"
  | "unsupported"
  | "timeout"
  | "declined"
  | (string & {});

/** The codes a host's door refuses with, as the kind a widget hears. */
const DOOR_FAILURES: Readonly<Record<string, ServiceCallFailureKind>> = Object.freeze({
  CAPABILITY_DENIED: "refused",
  UNSUPPORTED: "unsupported",
  UNBRIDGED: "unsupported",
  TIMEOUT: "timeout",
});

/** The kind a door's refusal code names; undefined for a code it does not name. */
export function doorFailure(code: unknown): ServiceCallFailureKind | undefined {
  return typeof code === "string" && Object.hasOwn(DOOR_FAILURES, code)
    ? DOOR_FAILURES[code]
    : undefined;
}

// The kinds a host's answer carries through to the widget; any other answer broke on the way.
const PASSED_FAILURES: ReadonlySet<string> = new Set([
  "refused",
  "unsupported",
  "timeout",
  "declined",
]);

/** A host's failed-call payload or a failure's kind, as the kind the widget hears; anything else is a failure. */
export function serviceCallFailure(payload: unknown): ServiceCallFailureKind {
  return typeof payload === "string" && PASSED_FAILURES.has(payload) ? payload : "failed";
}

function globToRegex(pattern: string): RegExp {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[a-z0-9_]*");
  return new RegExp(`^${escaped}$`);
}

function entityPrefix(entityId: string): string | undefined {
  return ENTITY_ID_PATTERN.exec(entityId)?.groups?.prefix;
}

// An alias reaches a grant only by exact id: a domain-wide grant never widens to every helper or script.
function isAliasOf(prefix: string, domain: string): boolean {
  return (
    prefix !== domain && Object.hasOwn(KIND_ALIASES, prefix) && KIND_ALIASES[prefix] === domain
  );
}

function grantAllowsEntity(grant: CapabilityGrant, entityId: string): boolean {
  const prefix = entityPrefix(entityId);
  if (prefix === undefined) return false;
  if (isAliasOf(prefix, grant.domain)) return grant.entities?.includes(entityId) ?? false;
  if (!grant.entities) return prefix === grant.domain;
  return grant.entities.some((pattern) => globToRegex(pattern).test(entityId));
}

/**
 * One grant authorizing a call on its own: control access, same domain,
 * service within the grant's service narrowing (or no narrowing), and EVERY
 * targeted entity within its entity narrowing (or, with no narrowing,
 * belonging to its domain).
 *
 * A call with no entity targets (e.g. a domain-wide service) requires a grant
 * without entity narrowing — a widget scoped to specific entities must not
 * reach domain-wide services.
 */
function authorizesFully(grant: CapabilityGrant, rpc: ServiceCallRpc): boolean {
  if (grant.domain !== rpc.domain) return false;
  if (grant.services && !grant.services.includes(rpc.service)) return false;
  if (rpc.entityIds.length === 0) return !grant.entities;
  return rpc.entityIds.every((id) => grantAllowsEntity(grant, id));
}

/**
 * The enforcement predicate. Deny-by-default: anything not explicitly matched
 * is rejected.
 *
 * A service call names two things — the function (`music_assistant.get_queue`)
 * and what it acts on (`media_player.speaker`). They agree for a domain's own
 * services (`light.turn_on` on `light.kitchen`) and diverge for an
 * integration's: Music Assistant and Sonos own no entities, so their services
 * act on `media_player.*`. Requiring one grant to authorize both denies every
 * integration service, whatever the user approved.
 *
 * So: one grant covering the whole call, or else a grant for the function plus
 * grants covering each entity it touches. Narrowings never combine within a
 * domain — that path demands the covering grant belong to another domain and
 * carry no service narrowing of its own.
 */
export function matchesCapability(caps: readonly CapabilityGrant[], rpc: ServiceCallRpc): boolean {
  const controls = caps.filter((grant) => grant.access === "control");
  if (controls.some((grant) => authorizesFully(grant, rpc))) return true;
  if (rpc.entityIds.length === 0) return false;

  const functionGranted = controls.some(
    (grant) =>
      grant.domain === rpc.domain &&
      !grant.entities &&
      (!grant.services || grant.services.includes(rpc.service)),
  );
  if (!functionGranted) return false;

  return rpc.entityIds.every((id) =>
    controls.some(
      (grant) => grant.domain !== rpc.domain && !grant.services && grantAllowsEntity(grant, id),
    ),
  );
}

/**
 * The read predicate, twin of matchesCapability: a grant of either access
 * whose domain and entity narrowing cover the entity. Control implies read.
 */
export function matchesRead(caps: readonly CapabilityGrant[], entityId: string): boolean {
  const prefix = entityPrefix(entityId);
  if (prefix === undefined) return false;
  return caps.some(
    (grant) =>
      (prefix === grant.domain || isAliasOf(prefix, grant.domain)) &&
      grantAllowsEntity(grant, entityId),
  );
}
