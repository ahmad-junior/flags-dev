import { useSyncExternalStore } from "react";
import { normalizeLayout } from "@/features/recorder/engine/cameraLayout";

import { DEFAULT_CAMERA_LAYOUT } from "@/features/recorder/engine/constants";
import { CameraLayout } from "@/features/recorder/engine/types";

const STORAGE_KEY = "recorder:camera-layout";

let current: CameraLayout | null = null;
let saveTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function load() {
  try {
    return normalizeLayout(
      JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") ?? {},
    );
  } catch {
    return DEFAULT_CAMERA_LAYOUT;
  }
}

const getSnapshot = () => (current ??= load());
const getServerSnapshot = () => DEFAULT_CAMERA_LAYOUT;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function update(patch: Partial<CameraLayout>) {
  current = normalizeLayout({ ...getSnapshot(), ...patch });
  listeners.forEach((listener) => listener());

  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    } catch {}
  }, 300);
}

export function useCameraLayout() {
  const layout = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  return [layout, update] as const;
}
