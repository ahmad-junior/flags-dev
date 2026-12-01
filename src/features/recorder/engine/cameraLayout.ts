import type { CameraLayout } from "./types";
import {
  MIN_CAMERA_SIZE,
  MAX_CAMERA_SIZE,
  DEFAULT_CAMERA_LAYOUT,
} from "./constants";

const clamp = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;

export function normalizeLayout(value: Partial<CameraLayout>): CameraLayout {
  const base = DEFAULT_CAMERA_LAYOUT;

  return {
    x: clamp(value.x, 0, 1, base.x),
    y: clamp(value.y, 0, 1, base.y),
    size: clamp(value.size, MIN_CAMERA_SIZE, MAX_CAMERA_SIZE, base.size),
    shape: value.shape === "circle" ? "circle" : "rounded",
  };
}

export function getCameraRect(
  layout: CameraLayout,
  frameWidth: number,
  frameHeight: number,
) {
  const margin = Math.min(frameWidth, frameHeight) * 0.02;
  const aspect = layout.shape === "circle" ? 1 : 4 / 3;

  let width = frameWidth * layout.size;
  let height = width / aspect;
  const maxHeight = frameHeight - margin * 2;
  if (height > maxHeight) {
    height = maxHeight;
    width = height * aspect;
  }

  const freeX = Math.max(0, frameWidth - width - margin * 2);
  const freeY = Math.max(0, frameHeight - height - margin * 2);

  return {
    x: margin + layout.x * freeX,
    y: margin + layout.y * freeY,
    width,
    height,
    margin,
    freeX,
    freeY,
  };
}

export function positionFromPoint(
  layout: CameraLayout,
  left: number,
  top: number,
  frameWidth: number,
  frameHeight: number,
) {
  const { margin, freeX, freeY } = getCameraRect(
    layout,
    frameWidth,
    frameHeight,
  );

  return {
    x: freeX ? clamp((left - margin) / freeX, 0, 1, 0) : 0,
    y: freeY ? clamp((top - margin) / freeY, 0, 1, 0) : 0,
  };
}
