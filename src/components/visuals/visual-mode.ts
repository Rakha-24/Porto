import { useEffect, useSyncExternalStore } from "react";

export type VisualMode = "2d" | "3d";

let current: VisualMode = "2d";
let started = false;
const listeners = new Set<() => void>();

export function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const context =
      canvas.getContext("webgl2") || canvas.getContext("webgl");
    const supported = Boolean(window.WebGLRenderingContext && context);
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return supported;
  } catch {
    return false;
  }
}

function emit() {
  if (typeof window === "undefined") return;
  listeners.forEach((listener) => listener());
  document.documentElement.dataset.visualMode = current;
  window.dispatchEvent(
    new CustomEvent("visual-mode-change", { detail: { mode: current } })
  );
}

function persist(mode: VisualMode) {
  try {
    localStorage.setItem("visual-mode", mode);
  } catch {
    /* storage can be unavailable */
  }
}

function apply(mode: VisualMode, save: boolean) {
  if (mode !== "2d" && mode !== "3d") return;
  const changed = current !== mode;
  current = mode;
  if (save) persist(mode);
  if (typeof document !== "undefined") {
    document.documentElement.dataset.visualMode = mode;
  }
  if (changed) emit();
}

function detectMode(): VisualMode {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem("visual-mode");
  } catch {
    stored = null;
  }
  if (stored === "2d" || stored === "3d") return stored;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return reduced || !supportsWebGL() ? "2d" : "3d";
}

export function initVisualMode() {
  if (started || typeof window === "undefined") return;
  started = true;

  const fromDocument = document.documentElement.dataset.visualMode;
  const next: VisualMode =
    fromDocument === "2d" || fromDocument === "3d" ? fromDocument : detectMode();
  apply(next, false);

  window.addEventListener("set-visual-mode", (event) => {
    const mode = (event as CustomEvent<{ mode?: string }>).detail?.mode;
    if (mode === "2d" || mode === "3d") apply(mode, true);
  });
}

export function setVisualMode(mode: VisualMode) {
  apply(mode, true);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): VisualMode {
  return current;
}

function getServerSnapshot(): VisualMode {
  return "2d";
}

export function useVisualMode(): VisualMode {
  useEffect(() => {
    initVisualMode();
  }, []);
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
