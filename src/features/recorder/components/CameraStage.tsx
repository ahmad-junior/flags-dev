"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Circle, Square, Video } from "lucide-react";

import {
  getCameraRect,
  positionFromPoint,
} from "@/features/recorder/engine/cameraLayout";
import {
  MAX_CAMERA_SIZE,
  MIN_CAMERA_SIZE,
} from "@/features/recorder/engine/constants";
import type { RecordingEngine } from "@/features/recorder/engine/RecordingEngine";
import { useCameraLayout } from "@/features/recorder/hooks/useCameraLayout";

const STOPS = [0, 0.5, 1];
const ROWS = ["Top", "Middle", "Bottom"];
const COLUMNS = ["left", "center", "right"];

const POSITIONS = STOPS.flatMap((y, row) =>
  STOPS.map((x, column) => ({
    label: `${ROWS[row]} ${COLUMNS[column]}`,
    x,
    y,
  })),
);

const CORNERS = POSITIONS.filter(({ x, y }) => x !== 0.5 && y !== 0.5);

const SHAPES = [
  { value: "rounded", label: "Rounded", icon: Square },
  { value: "circle", label: "Circle", icon: Circle },
] as const;

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const SIZE_KEYS: Record<string, number> = { "+": 1, "=": 1, "-": -1 };

const SNAP_DISTANCE = 0.05;
const snap = (value: number) =>
  STOPS.find((stop) => Math.abs(value - stop) < SNAP_DISTANCE) ?? value;

const clampSize = (size: number) =>
  Math.min(MAX_CAMERA_SIZE, Math.max(MIN_CAMERA_SIZE, size));

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400";

type Gesture =
  | { mode: "move"; id: number; x: number; y: number }
  | {
      mode: "resize";
      id: number;
      x: number;
      y: number;
      dirX: number;
      dirY: number;
      size: number;
      width: number;
      height: number;
    };

function subscribeResize(listener: () => void) {
  window.addEventListener("resize", listener);
  return () => window.removeEventListener("resize", listener);
}
const getScreenAspect = () => window.screen.width / window.screen.height;
const getServerAspect = () => 16 / 9;
const getServerPreview = () => null;

export default function CameraStage({ engine }: { engine: RecordingEngine }) {
  const [layout, setLayout] = useCameraLayout();
  const preview = useSyncExternalStore(
    engine.subscribe,
    engine.getPreview,
    getServerPreview,
  );
  const screenAspect = useSyncExternalStore(
    subscribeResize,
    getScreenAspect,
    getServerAspect,
  );
  const [videoAspect, setVideoAspect] = useState(0);
  const [gesture, setGesture] = useState<Gesture | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const gestureRef = useRef<Gesture | null>(null);

  const aspect = (preview && videoAspect) || screenAspect;
  const frameWidth = aspect * 1000;
  const rect = getCameraRect(layout, frameWidth, 1000);

  const toStyle = (box: typeof rect) => ({
    left: `${(box.x / frameWidth) * 100}%`,
    top: `${box.y / 10}%`,
    width: `${(box.width / frameWidth) * 100}%`,
    height: `${box.height / 10}%`,
    borderRadius: layout.shape === "circle" ? "50%" : "6% / 8%",
  });

  const resizing = gesture?.mode === "resize" ? gesture : null;
  const dirX =
    resizing?.dirX ?? (rect.x + rect.width / 2 > frameWidth / 2 ? -1 : 1);
  const dirY = resizing?.dirY ?? (rect.y + rect.height / 2 > 500 ? -1 : 1);

  const handleOffset = layout.shape === "circle" ? "calc(14.6% - 22px)" : -22;

  useEffect(() => {
    engine.setCameraLayout(layout);
  }, [engine, layout]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !preview) return;

    video.srcObject = preview;
    void video.play().catch(() => {});

    return () => {
      video.srcObject = null;
    };
  }, [preview]);

  const readAspect = () => {
    const video = videoRef.current;
    if (video?.videoHeight) {
      setVideoAspect(video.videoWidth / video.videoHeight);
    }
  };

  const begin = (next: Gesture) => {
    gestureRef.current = next;
    setGesture(next);
  };

  const startMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();

    const box = event.currentTarget.getBoundingClientRect();
    begin({
      mode: "move",
      id: event.pointerId,
      x: event.clientX - box.left,
      y: event.clientY - box.top,
    });
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.focus();
  };

  const startResize = (event: PointerEvent<HTMLSpanElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();

    const box = event.currentTarget.parentElement!.getBoundingClientRect();
    begin({
      mode: "resize",
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dirX,
      dirY,
      size: layout.size,
      width: box.width,
      height: box.height,
    });
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = gestureRef.current;
    const stage = stageRef.current?.getBoundingClientRect();
    if (!stage || current?.id !== event.pointerId) return;

    if (current.mode === "resize") {
      const growX = (event.clientX - current.x) * current.dirX;
      const growY = (event.clientY - current.y) * current.dirY;
      const scale = 1 + (growX / current.width + growY / current.height) / 2;

      setLayout({ size: clampSize(current.size * scale) });
      return;
    }

    const next = positionFromPoint(
      layout,
      event.clientX - stage.left - current.x,
      event.clientY - stage.top - current.y,
      stage.width,
      stage.height,
    );

    setLayout(
      event.altKey
        ? next
        : { ...next, x: snap(next.x ?? layout.x), y: snap(next.y ?? layout.y) },
    );
  };

  const endGesture = () => {
    gestureRef.current = null;
    setGesture(null);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey) return;

    const grow = SIZE_KEYS[event.key];
    if (grow) {
      event.preventDefault();
      setLayout({ size: clampSize(layout.size + grow * 0.02) });
      return;
    }

    const direction = ARROWS[event.key];
    if (!direction) return;
    event.preventDefault();

    const step = event.shiftKey ? 0.1 : 0.02;
    setLayout({
      x: layout.x + direction[0] * step,
      y: layout.y + direction[1] * step,
    });
  };

  const toggleShape = () =>
    setLayout({ shape: layout.shape === "circle" ? "rounded" : "circle" });

  const moving = gesture?.mode === "move";
  const sizePercent = Math.round(
    ((layout.size - MIN_CAMERA_SIZE) / (MAX_CAMERA_SIZE - MIN_CAMERA_SIZE)) *
      100,
  );

  return (
    <section
      aria-label="Camera layout"
      className="w-full p-3 text-white sm:p-4"
    >
      <div
        className="mx-auto w-full overflow-hidden rounded-xl bg-zinc-900 ring-1 ring-white/10"
        style={{ maxWidth: `calc(55vh * ${aspect})` }}
      >
        <div
          ref={stageRef}
          className="relative w-full select-none"
          style={{ aspectRatio: aspect }}
        >
          {preview ? (
            <video
              ref={videoRef}
              muted
              playsInline
              autoPlay
              onLoadedMetadata={readAspect}
              onResize={readAspect}
              className="pointer-events-none h-full w-full object-contain"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-zinc-900"
            >
              <div className="absolute inset-x-[9%] bottom-[17%] top-[11%] overflow-hidden rounded-lg border border-white/10 bg-white/5">
                <div className="flex h-[11%] items-center gap-1.5 border-b border-white/10 px-3">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="h-1.5 w-1.5 rounded-full bg-white/25"
                    />
                  ))}
                </div>
                <div className="flex h-[89%] gap-[5%] p-[5%]">
                  <div className="w-1/4 rounded bg-white/5" />
                  <div className="flex flex-1 flex-col gap-[7%]">
                    <div className="h-[9%] w-2/3 rounded bg-white/15" />
                    <div className="h-[6%] w-full rounded bg-white/10" />
                    <div className="h-[6%] w-5/6 rounded bg-white/10" />
                    <div className="flex-1 rounded bg-white/5" />
                  </div>
                </div>
              </div>
              <div className="absolute bottom-[4%] left-1/2 h-[7%] w-1/3 -translate-x-1/2 rounded-lg bg-white/10" />
              <p className="absolute inset-x-0 top-[2%] text-center text-[10px] text-white/60 sm:text-xs">
                Your screen appears here while recording
              </p>
            </div>
          )}

          {moving && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            >
              {CORNERS.map(({ label, x, y }) => (
                <span
                  key={label}
                  className="absolute border-2 border-dashed border-white/50"
                  style={toStyle(
                    getCameraRect({ ...layout, x, y }, frameWidth, 1000),
                  )}
                />
              ))}
              {layout.x === 0.5 && (
                <span className="absolute inset-y-0 left-1/2 w-px bg-indigo-400" />
              )}
              {layout.y === 0.5 && (
                <span className="absolute inset-x-0 top-1/2 h-px bg-indigo-400" />
              )}
            </div>
          )}

          <div
            role="button"
            tabIndex={0}
            aria-label="Camera. Drag or use the arrow keys to move, plus and minus to resize, Enter to change shape."
            onPointerDown={startMove}
            onPointerMove={onPointerMove}
            onPointerUp={endGesture}
            onPointerCancel={endGesture}
            onLostPointerCapture={endGesture}
            onDoubleClick={toggleShape}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                if (!event.repeat) toggleShape();
                return;
              }
              onKeyDown(event);
            }}
            className={`group absolute flex touch-none items-center justify-center border-2 shadow-xl shadow-black/40 outline-none focus-visible:ring-4 focus-visible:ring-indigo-400 ${
              moving
                ? "cursor-grabbing border-indigo-300"
                : "cursor-grab border-white"
            } ${
              preview
                ? "bg-transparent"
                : `bg-indigo-600 ${gesture ? "" : "transition-all duration-300 ease-out motion-reduce:transition-none"}`
            }`}
            style={toStyle(rect)}
          >
            {!preview && <Video className="h-1/3 w-1/3 text-white" />}

            {/* Large touch area around a small visible dot */}
            <span
              aria-hidden="true"
              onPointerDown={startResize}
              onDoubleClick={(event) => event.stopPropagation()}
              className="absolute flex h-11 w-11 touch-none items-center justify-center"
              style={{
                [dirX > 0 ? "right" : "left"]: handleOffset,
                [dirY > 0 ? "bottom" : "top"]: handleOffset,
                cursor: dirX === dirY ? "nwse-resize" : "nesw-resize",
              }}
            >
              <span className="h-4 w-4 rounded-full border-2 border-indigo-600 bg-white shadow transition group-hover:scale-125 motion-reduce:transition-none" />
            </span>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-zinc-400">
        Drag the camera to move it, pull the dot to resize, and double-click to
        change its shape.
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 rounded-2xl bg-white/5 p-3">
        <div
          role="group"
          aria-label="Camera position"
          className="grid grid-cols-3 rounded-xl border border-white/15 p-1"
        >
          {POSITIONS.map(({ label, x, y }) => {
            const active = layout.x === x && layout.y === y;

            return (
              <button
                key={label}
                type="button"
                aria-label={label}
                title={label}
                aria-pressed={active}
                onClick={() => setLayout({ x, y })}
                className={`group/spot flex h-7 w-10 items-center justify-center rounded-md ${focusRing}`}
              >
                <span
                  className={`rounded-full transition-all motion-reduce:transition-none ${
                    active
                      ? "h-3 w-5 bg-indigo-400"
                      : "h-1.5 w-1.5 bg-white/35 group-hover/spot:h-2.5 group-hover/spot:w-2.5 group-hover/spot:bg-white"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <label className="flex min-h-11 min-w-48 flex-1 items-center gap-3 text-sm font-medium">
          Size
          <input
            type="range"
            min={MIN_CAMERA_SIZE}
            max={MAX_CAMERA_SIZE}
            step={0.01}
            value={layout.size}
            onChange={(event) =>
              setLayout({ size: Number(event.target.value) })
            }
            aria-valuetext={`${sizePercent}% of the size range`}
            className={`h-11 w-full accent-indigo-400 ${focusRing}`}
          />
        </label>

        <div
          role="group"
          aria-label="Camera shape"
          className="flex gap-1 rounded-xl bg-black/40 p-1"
        >
          {SHAPES.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={layout.shape === value}
              onClick={() => setLayout({ shape: value })}
              className={`flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium transition ${focusRing} ${
                layout.shape === value
                  ? "bg-white text-zinc-900"
                  : "text-zinc-300 hover:bg-white/10"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
