import { useCallback, useEffect, useState } from "react";
import {
  Mic,
  Settings2,
  ChevronDown,
  ChevronRight,
  Check,
  Loader2,
  X,
  Monitor,
  ShieldCheck,
} from "lucide-react";

import {
  CheckStatus,
  RecordingSource,
  DeviceId,
} from "@/features/recorder/types";
import PermissionHelp from "@/features/recorder/components/PermissionHelp";

import { useOutputFormats } from "@/features/recorder/hooks/useOutputFormats";
import { useQualityOptions } from "@/features/recorder/hooks/useQualityOptions";

import CameraStage from "@/features/recorder/components/CameraStage";

import { useRecorder } from "@/features/recorder/hooks/useRecorder";
import RecordingPanel from "@/features/recorder/components/RecordingPanel";
import {
  getLightMimeType,
  getSafeCaptureSettings,
} from "@/features/recorder/lib/performance";

import {
  recordingSourceCards,
  defaultSettings,
  audioOptions,
  advancedFPSOptions,
  OutputFormat,
  Quality,
} from "@/features/recorder/constants";

import {
  ensureDevicePermission,
  getPermissionStatus,
} from "@/features/recorder/lib/permissions";

const selectClass =
  "w-full appearance-none rounded-xl border border-zinc-200 bg-white py-3 pl-4 pr-10 text-sm text-zinc-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-50";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400";

const corners = [
  "left-3 top-3 rounded-tl-lg border-l-2 border-t-2",
  "right-3 top-3 rounded-tr-lg border-r-2 border-t-2",
  "bottom-3 left-3 rounded-bl-lg border-b-2 border-l-2",
  "bottom-3 right-3 rounded-br-lg border-b-2 border-r-2",
];

export default function RecorderStudio() {
  const formatOptions = useOutputFormats();

  const [sources, setSources] = useState<RecordingSource[]>(
    defaultSettings.sources,
  );

  const qualityOptions = useQualityOptions();
  const [quality, setQuality] = useState<Quality>(
    defaultSettings.quality as Quality,
  );

  const [fps, setFps] = useState(defaultSettings.fps);
  const [audio, setAudio] = useState(defaultSettings.audio);
  const [format, setFormat] = useState<OutputFormat>(
    defaultSettings.format as OutputFormat,
  );
  const [advanced, setAdvanced] = useState(defaultSettings.advanced);

  const [pending, setPending] = useState<RecordingSource | null>(null);
  const [limitNote, setLimitNote] = useState("");
  const [showMicrophoneOptions, setShowMicrophoneOptions] = useState(false);

  const activeFormat =
    formatOptions.find((o) => o.value === format)?.value ??
    formatOptions[0]?.value;

  const activePreset =
    qualityOptions.find((o) => o.value === quality) ?? qualityOptions[0];

  const { engine, snapshot, busy } = useRecorder();

  const startRecording = () => {
    if (!activeFormat) return;

    const camera = sources.includes("camera");
    const safe = getSafeCaptureSettings({
      height: activePreset.height,
      frameRate: Number.parseInt(String(fps), 10) || 30,
      bitrate: activePreset.bitrate,
      camera,
    });

    setLimitNote(
      safe.limited
        ? `Recording at up to ${safe.maxHeight}p, ${safe.frameRate} FPS to keep your device responsive.`
        : "",
    );

    void engine.start({
      mimeType: getLightMimeType(activeFormat),
      maxHeight: safe.maxHeight,
      videoBitsPerSecond: safe.videoBitsPerSecond,
      frameRate: safe.frameRate,
      microphone: sources.includes("microphone"),
      camera,
      systemAudio: String(audio).includes("system"),
    });
  };

  useEffect(() => {
    const verifyDefaults = async () => {
      for (const id of ["microphone", "camera"] as const) {
        if ((await getPermissionStatus(id)) !== "ready") {
          setSources((current) => current.filter((item) => item !== id));
        }
      }
    };

    void verifyDefaults();
  }, []);

  const [help, setHelp] = useState<{
    device: DeviceId;
    status: CheckStatus;
    attempts: number;
  } | null>(null);

  const selectDevice = useCallback((device: DeviceId) => {
    setSources((current) =>
      current.includes(device) ? current : [...current, device],
    );
    setHelp(null);
  }, []);

  const closeHelp = useCallback(() => setHelp(null), []);

  const requestSource = async (device: DeviceId) => {
    setPending(device);
    let status: CheckStatus = "error";

    try {
      status = await ensureDevicePermission(device);
    } catch (error) {
      console.warn(`Could not access the ${device}`, error);
    } finally {
      setPending(null);
    }

    if (status === "ready") {
      selectDevice(device);
      return;
    }

    setHelp((current) => ({
      device,
      status,
      attempts: current?.device === device ? current.attempts + 1 : 1,
    }));
  };

  const toggleSource = (source: RecordingSource) => {
    if (source === "microphone") {
      if (sources.includes("microphone")) {
        setSources((current) =>
          current.filter((item) => item !== "microphone"),
        );
      } else {
        setShowMicrophoneOptions(true);
      }

      return;
    }

    if (sources.includes(source)) {
      setSources((current) => current.filter((item) => item !== source));
    } else {
      setSources((current) => [...current, source]);
    }
  };

  const openDialog = useCallback((node: HTMLDialogElement | null) => {
    if (node && !node.open) node.showModal();
  }, []);

  const screenOn = sources.includes("screen");
  const micOn = sources.includes("microphone");
  const canStart =
    screenOn && Boolean(activeFormat) && pending === null && !busy;

  const status = busy
    ? {
        text: "Recording session active",
        dot: "bg-red-500 animate-pulse motion-reduce:animate-none",
      }
    : !activeFormat
      ? { text: "No supported recording format", dot: "bg-amber-400" }
      : !screenOn
        ? { text: "Turn on screen capture to record", dot: "bg-amber-400" }
        : pending !== null
          ? { text: "Waiting for permission", dot: "bg-amber-400" }
          : { text: "Ready to record", dot: "bg-emerald-400" };

  return (
    <main className="min-h-screen px-3 py-4 text-zinc-900 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-3 px-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Recording Studio
          </h1>

          <p className="flex items-center gap-2 text-sm text-zinc-600">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Processed in your browser. No uploads, no account.
          </p>
        </header>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-4">
            <section
              aria-label="Studio"
              className="rounded-[28px] bg-zinc-900 p-3 text-white shadow-2xl shadow-zinc-900/20 sm:p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-3 pt-1 text-sm">
                <p
                  role="status"
                  className="flex items-center gap-2.5 font-medium"
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${status.dot}`} />
                  {status.text}
                </p>
                <p className="text-zinc-400">
                  {activePreset?.label ?? "Default quality"}
                </p>
              </div>

              <div
                className={`relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-2xl bg-black ring-1 transition ${
                  sources.includes("camera") ? "" : "sm:aspect-video"
                } ${busy ? "ring-red-500/70" : "ring-white/10"}`}
              >
                {sources.includes("camera") ? (
                  <div className="w-full">
                    <CameraStage engine={engine} />
                  </div>
                ) : (
                  <>
                    {corners.map((position) => (
                      <span
                        key={position}
                        aria-hidden="true"
                        className={`pointer-events-none absolute h-7 w-7 border-white/40 ${position}`}
                      />
                    ))}

                    <div className="flex flex-col items-center px-8 py-10 text-center">
                      <Monitor
                        className="h-10 w-10 text-zinc-500"
                        strokeWidth={1.5}
                      />
                      <h2 className="mt-4 text-lg font-semibold">
                        Choose what to share when you start
                      </h2>
                      <p className="mt-2 max-w-sm text-sm leading-relaxed text-zinc-400">
                        Your browser will ask you to pick your entire screen, a
                        window or a browser tab.
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-3 flex flex-col gap-3 xl:flex-row xl:items-stretch">
                <div
                  role="group"
                  aria-label="Capture sources"
                  className="grid flex-1 grid-cols-3 gap-2"
                >
                  {recordingSourceCards.map((source) => {
                    const Icon = source.icon;
                    const selected = sources.includes(source.id);
                    const waiting = pending === source.id;

                    return (
                      <button
                        key={source.id}
                        type="button"
                        onClick={() => toggleSource(source.id)}
                        disabled={
                          busy || (pending !== null && source.id !== "screen")
                        }
                        aria-pressed={selected}
                        aria-busy={waiting}
                        title={source.description}
                        className={`flex min-w-0 flex-col items-center gap-2 rounded-2xl px-1 py-3 text-center transition sm:flex-row sm:gap-3 sm:px-3 sm:text-left disabled:cursor-not-allowed disabled:opacity-50 ${focusRing} ${
                          selected
                            ? "bg-white text-zinc-900"
                            : "bg-white/5 text-zinc-300 enabled:hover:bg-white/10"
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            selected
                              ? "bg-indigo-600 text-white"
                              : "bg-white/10"
                          }`}
                        >
                          {waiting ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                          ) : (
                            <Icon className="h-5 w-5" />
                          )}
                        </span>

                        <span className="min-w-0 max-w-full">
                          <span className="block break-words text-[11px] sm:text-sm font-semibold leading-tight">
                            {source.title}
                          </span>
                          <span
                            className={`mt-0.5 block text-xs ${
                              selected ? "text-zinc-500" : "text-zinc-400"
                            }`}
                          >
                            {waiting ? "Allow access" : selected ? "On" : "Off"}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={!canStart}
                  onClick={startRecording}
                  className={`inline-flex min-h-16 items-center justify-center gap-3 rounded-2xl bg-red-600 px-7 font-semibold text-white transition enabled:hover:bg-red-500 enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-zinc-400 ${focusRing}`}
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Starting...
                    </>
                  ) : (
                    <>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-current">
                        <span className="h-3 w-3 rounded-full bg-current" />
                      </span>
                      Start recording
                    </>
                  )}
                </button>
              </div>
            </section>

            {busy && limitNote && (
              <p
                role="status"
                className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
              >
                {limitNote}
              </p>
            )}

            <div className="rounded-3xl bg-white p-5 shadow-sm empty:hidden">
              <RecordingPanel engine={engine} snapshot={snapshot} />
            </div>
          </div>

          <aside className="rounded-2xl bg-white p-5 shadow-sm lg:sticky lg:top-20">
            <h2 className="text-lg font-semibold">Settings</h2>

            <fieldset
              disabled={busy}
              className="mt-5 space-y-6 disabled:opacity-60"
            >
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-zinc-700">
                  Video quality
                </legend>

                <div className="space-y-1 rounded-2xl bg-zinc-100 p-1">
                  {qualityOptions.map(({ value, label }) => {
                    const checked = activePreset?.value === value;

                    return (
                      <label
                        key={value}
                        className="relative block cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="quality"
                          value={value}
                          checked={checked}
                          onChange={() => setQuality(value as Quality)}
                          className="peer sr-only"
                        />
                        <span
                          className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 ${
                            checked
                              ? "bg-white font-semibold text-zinc-900 shadow-sm"
                              : "text-zinc-600 hover:bg-white/60"
                          }`}
                        >
                          {label}
                          {checked && (
                            <Check className="h-4 w-4 shrink-0 text-indigo-600" />
                          )}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-zinc-700">
                  Output format
                </span>
                <span className="relative block">
                  <select
                    value={activeFormat ?? ""}
                    onChange={(e) => setFormat(e.target.value as OutputFormat)}
                    disabled={formatOptions.length === 0}
                    className={selectClass}
                  >
                    {formatOptions.length === 0 && (
                      <option value="">No supported format</option>
                    )}
                    {formatOptions.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                </span>
              </label>

              <div>
                <p className="mb-2 text-sm font-medium text-zinc-700">
                  Microphone
                </p>
                <button
                  type="button"
                  onClick={() => toggleSource("microphone")}
                  disabled={pending !== null}
                  aria-pressed={micOn}
                  className={`flex w-full items-center gap-3 rounded-xl border border-zinc-200 px-4 py-3 text-left text-sm transition enabled:hover:border-zinc-300 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
                >
                  <Mic
                    className={`h-4 w-4 shrink-0 ${micOn ? "text-indigo-600" : "text-zinc-400"}`}
                  />
                  <span className="min-w-0 flex-1 truncate">
                    {micOn
                      ? (audioOptions.find((option) => option.value === audio)
                          ?.label ?? "Microphone on")
                      : "Off"}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-indigo-600">
                    {micOn ? "Turn off" : "Set up"}
                    {!micOn && <ChevronRight className="h-4 w-4" />}
                  </span>
                </button>
              </div>

              <div className="border-t border-zinc-100 pt-4">
                <button
                  type="button"
                  onClick={() => setAdvanced(!advanced)}
                  aria-expanded={advanced}
                  className={`flex w-full items-center justify-between rounded-lg py-1 text-sm font-medium text-zinc-700 transition hover:text-indigo-600 ${focusRing}`}
                >
                  <span className="flex items-center gap-2">
                    <Settings2 className="h-4 w-4" />
                    Advanced settings
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${advanced ? "rotate-180" : ""}`}
                  />
                </button>

                {advanced && (
                  <fieldset className="mt-4">
                    <legend className="mb-2 text-sm font-medium text-zinc-700">
                      Frame rate
                    </legend>
                    <div className="flex flex-wrap gap-1 rounded-2xl bg-zinc-100 p-1">
                      {advancedFPSOptions.map(({ value, label }) => {
                        const checked = String(fps) === String(value);

                        return (
                          <label
                            key={value}
                            className="relative flex-1 cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="fps"
                              value={value}
                              checked={checked}
                              onChange={() => setFps(String(value))}
                              className="peer sr-only"
                            />
                            <span
                              className={`block whitespace-nowrap rounded-xl px-3 py-2 text-center text-sm transition peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 ${
                                checked
                                  ? "bg-white font-semibold text-zinc-900 shadow-sm"
                                  : "text-zinc-600 hover:bg-white/60"
                              }`}
                            >
                              {label}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-500">
                      Actual resolution and frame rate depend on your browser,
                      hardware and capture source.
                    </p>
                  </fieldset>
                )}
              </div>
            </fieldset>
          </aside>
        </div>

        {showMicrophoneOptions && (
          <dialog
            ref={openDialog}
            onClose={() => setShowMicrophoneOptions(false)}
            aria-labelledby="microphone-title"
            className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white p-6 text-zinc-900 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="microphone-title" className="text-lg font-semibold">
                  Set up your microphone
                </h3>
                <p className="mt-1 text-sm text-zinc-500">
                  Choose an audio input. Your browser may ask for permission.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMicrophoneOptions(false)}
                className={`rounded-xl p-2 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 ${focusRing}`}
                aria-label="Close microphone settings"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <label className="mt-6 block">
              <span className="mb-2 block text-sm font-medium text-zinc-700">
                Audio input
              </span>
              <span className="relative block">
                <select
                  value={audio}
                  onChange={(event) => setAudio(event.target.value)}
                  className={selectClass}
                >
                  {audioOptions.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              </span>
            </label>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowMicrophoneOptions(false)}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-600 transition hover:bg-zinc-100 ${focusRing}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  void requestSource("microphone");
                  setShowMicrophoneOptions(false);
                }}
                disabled={audio === "none"}
                className={`rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition enabled:hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
              >
                Turn on microphone
              </button>
            </div>
          </dialog>
        )}

        {help && (
          <PermissionHelp
            device={help.device}
            status={help.status}
            attempts={help.attempts}
            busy={pending !== null}
            onRetry={() => void requestSource(help.device)}
            onGranted={selectDevice}
            onClose={closeHelp}
          />
        )}
      </div>
    </main>
  );
}
