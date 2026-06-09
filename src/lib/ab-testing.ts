/**
 * Lightweight, dependency-free A/B testing harness.
 *
 * Provides deterministic variant assignment and a simple event hook so that
 * experiments can be defined declaratively and measured without pulling in an
 * external experimentation SDK. Assignments are sticky per browser: once a
 * visitor is bucketed into a variant they stay there across reloads and route
 * changes, which keeps the experience consistent and the metrics clean.
 */

const ANON_ID_KEY = "hh_ab_anon_id";
const ASSIGNMENT_PREFIX = "hh_ab_variant:";

/** A single experiment definition. */
export interface Experiment<V extends string = string> {
  /** Stable, unique identifier for the experiment (used as the storage key). */
  key: string;
  /** The list of possible variants. The first entry is the control. */
  variants: readonly V[];
  /**
   * Optional relative weights, aligned with `variants`. When omitted every
   * variant is weighted equally. Weights do not need to sum to any value.
   */
  weights?: readonly number[];
}

/** Payload passed to registered analytics sinks when an event fires. */
export interface AbEvent {
  /** Semantic name of the event, e.g. "exposure" or "cta_click". */
  name: string;
  /** Experiment key the event relates to, when applicable. */
  experiment?: string;
  /** Assigned variant at the time the event fired, when applicable. */
  variant?: string;
  /** Stable anonymous visitor id. */
  anonId: string;
  /** Epoch milliseconds when the event was recorded. */
  timestamp: number;
  /** Arbitrary extra context for the event. */
  props?: Record<string, unknown>;
}

/** A function that receives A/B events (analytics, logging, etc.). */
export type AbEventSink = (event: AbEvent) => void;

const sinks = new Set<AbEventSink>();

const isBrowser = (): boolean =>
  typeof window !== "undefined" && typeof window.localStorage !== "undefined";

/**
 * Deterministic 32-bit FNV-1a hash. Small, fast and stable across sessions so
 * that a given (anonId, experiment) pair always maps to the same bucket.
 */
function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    // 32-bit FNV prime multiplication via shifts to stay in integer range.
    hash +=
      (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  // Coerce to an unsigned 32-bit integer.
  return hash >>> 0;
}

function safeGet(key: string): string | null {
  if (!isBrowser()) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable (private mode / quota) — assignment stays ephemeral */
  }
}

function generateId(): string {
  const cryptoObj =
    typeof globalThis !== "undefined"
      ? (globalThis.crypto as Crypto | undefined)
      : undefined;
  if (cryptoObj && typeof cryptoObj.randomUUID === "function") {
    return cryptoObj.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Returns a stable anonymous id for this browser, creating and persisting one
 * on first use. Falls back to an ephemeral id when storage is unavailable.
 */
export function getAnonId(): string {
  const existing = safeGet(ANON_ID_KEY);
  if (existing) return existing;
  const id = generateId();
  safeSet(ANON_ID_KEY, id);
  return id;
}

/**
 * Picks a variant for the given experiment using weighted, deterministic
 * bucketing based on a hash of `${anonId}:${experiment.key}`.
 */
function pickVariant<V extends string>(
  experiment: Experiment<V>,
  anonId: string,
): V {
  const { variants } = experiment;
  if (variants.length === 0) {
    throw new Error(`Experiment "${experiment.key}" has no variants.`);
  }
  const weights =
    experiment.weights && experiment.weights.length === variants.length
      ? experiment.weights
      : variants.map(() => 1);

  const total = weights.reduce((sum, w) => sum + Math.max(0, w), 0);
  if (total <= 0) return variants[0];

  // Map the hash into the [0, total) range for weighted selection.
  const bucket = (hashString(`${anonId}:${experiment.key}`) / 0xffffffff) * total;
  let cursor = 0;
  for (let i = 0; i < variants.length; i += 1) {
    cursor += Math.max(0, weights[i]);
    if (bucket < cursor) return variants[i];
  }
  return variants[variants.length - 1];
}

/**
 * Resolves the variant a visitor should see for an experiment. The result is
 * sticky: the first resolved value is persisted and returned on subsequent
 * calls, even if weights later change.
 */
export function getVariant<V extends string>(experiment: Experiment<V>): V {
  const storageKey = `${ASSIGNMENT_PREFIX}${experiment.key}`;
  const stored = safeGet(storageKey);
  if (stored && (experiment.variants as readonly string[]).includes(stored)) {
    return stored as V;
  }
  const anonId = getAnonId();
  const variant = pickVariant(experiment, anonId);
  safeSet(storageKey, variant);
  return variant;
}

/**
 * Registers an event sink (e.g. an analytics forwarder). Returns an
 * unsubscribe function.
 */
export function registerAbSink(sink: AbEventSink): () => void {
  sinks.add(sink);
  return () => {
    sinks.delete(sink);
  };
}

/**
 * Emits an A/B event to every registered sink. Sinks are isolated: a throwing
 * sink never blocks the others or the caller.
 */
export function trackEvent(
  name: string,
  options: {
    experiment?: string;
    variant?: string;
    props?: Record<string, unknown>;
  } = {},
): void {
  const event: AbEvent = {
    name,
    experiment: options.experiment,
    variant: options.variant,
    anonId: getAnonId(),
    timestamp: Date.now(),
    props: options.props,
  };
  sinks.forEach((sink) => {
    try {
      sink(event);
    } catch {
      /* a broken sink must not break the app */
    }
  });
}

/**
 * Clears the stored assignment for an experiment so the next `getVariant`
 * re-buckets the visitor. Useful for QA and manual overrides.
 */
export function resetExperiment(key: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(`${ASSIGNMENT_PREFIX}${key}`);
  } catch {
    /* ignore */
  }
}
