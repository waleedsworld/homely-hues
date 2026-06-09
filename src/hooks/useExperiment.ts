import { useCallback, useEffect, useMemo, useRef } from "react";

import {
  type Experiment,
  getVariant,
  trackEvent,
} from "@/lib/ab-testing";

interface UseExperimentResult<V extends string> {
  /** The variant assigned to this visitor for the experiment. */
  variant: V;
  /** True when the assigned variant equals the control (first variant). */
  isControl: boolean;
  /**
   * Records a conversion / interaction event tied to this experiment and the
   * visitor's assigned variant.
   */
  track: (name: string, props?: Record<string, unknown>) => void;
}

/**
 * React hook that resolves the visitor's variant for an experiment and fires a
 * one-time "exposure" event the first time the experiment is rendered.
 *
 * The experiment object is memoised on its `key`, so callers can pass an inline
 * definition without triggering re-assignment on every render.
 */
export function useExperiment<V extends string>(
  experiment: Experiment<V>,
): UseExperimentResult<V> {
  // Freeze the definition to the first render's value keyed by `key`; the
  // variant list is stable for a given experiment key by construction.
  const definition = useMemo(
    () => experiment,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [experiment.key],
  );

  const variant = useMemo(() => getVariant(definition), [definition]);
  const exposedRef = useRef(false);

  useEffect(() => {
    if (exposedRef.current) return;
    exposedRef.current = true;
    trackEvent("exposure", {
      experiment: definition.key,
      variant,
    });
  }, [definition.key, variant]);

  const track = useCallback(
    (name: string, props?: Record<string, unknown>) => {
      trackEvent(name, {
        experiment: definition.key,
        variant,
        props,
      });
    },
    [definition.key, variant],
  );

  return {
    variant,
    isControl: variant === definition.variants[0],
    track,
  };
}
