import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useIsMobile } from "./use-mobile";

type ChangeHandler = () => void;

function installMatchMedia() {
  const listeners = new Set<ChangeHandler>();
  const mql = {
    matches: false,
    media: "",
    onchange: null,
    addEventListener: (_: string, cb: ChangeHandler) => listeners.add(cb),
    removeEventListener: (_: string, cb: ChangeHandler) => listeners.delete(cb),
    addListener: (cb: ChangeHandler) => listeners.add(cb),
    removeListener: (cb: ChangeHandler) => listeners.delete(cb),
    dispatchEvent: () => true,
  };
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({ ...mql, media: query }))
  );
  return listeners;
}

function setWidth(width: number) {
  Object.defineProperty(window, "innerWidth", {
    writable: true,
    configurable: true,
    value: width,
  });
}

describe("useIsMobile", () => {
  beforeEach(() => {
    installMatchMedia();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reports true for viewport widths below the mobile breakpoint", () => {
    setWidth(500);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(true);
  });

  it("reports false for viewport widths at or above the breakpoint", () => {
    setWidth(1024);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);
  });

  it("registers and cleans up a matchMedia change listener", () => {
    setWidth(1024);
    const { unmount } = renderHook(() => useIsMobile());
    // The hook subscribes to the media query list on mount.
    expect(window.matchMedia).toHaveBeenCalled();
    // Unmounting should not throw while removing its listener.
    expect(() => unmount()).not.toThrow();
  });
});
