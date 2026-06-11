import { type Experiment, registerAbSink } from "@/lib/ab-testing";

/**
 * Central registry of active experiments. Keeping definitions in one place
 * makes it easy to audit what is running and to reference the same keys from
 * both the UI and any analytics dashboards.
 */

/** Headline / primary CTA copy test on the landing hero. */
export const HERO_CTA_EXPERIMENT = {
  key: "hero_cta_copy",
  variants: ["design_your_space", "try_it_free"],
} as const satisfies Experiment;

/**
 * Wires A/B events into the app's telemetry. In development it logs to the
 * console; in production it forwards to a global analytics queue when one is
 * present, so this stays inert unless a real collector is installed.
 */
export function initExperiments(): void {
  registerAbSink((event) => {
    if (import.meta.env.DEV) {
      console.debug("[ab]", event.name, {
        experiment: event.experiment,
        variant: event.variant,
        props: event.props,
      });
    }

    const queue = (
      globalThis as typeof globalThis & { dataLayer?: unknown[] }
    ).dataLayer;
    if (Array.isArray(queue)) {
      queue.push({ event: `ab_${event.name}`, ...event });
    }
  });
}
