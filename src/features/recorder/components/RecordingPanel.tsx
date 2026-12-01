"use client";

import { useState } from "react";
import {
  Activity,
  CheckCircle2,
  Download,
  FileVideo,
  Loader2,
  Pause,
  Play,
  Save,
  Square,
  Trash2,
  AlertCircle,
  Clock3,
  HardDrive,
} from "lucide-react";

import ConfirmDeleteDialog from "@/features/recorder/components/ConfirmDeleteDialog";
import SavedRecordings from "@/features/recorder/components/SavedRecordings";
import type { RecordingEngine } from "@/features/recorder/engine/RecordingEngine";
import type { RecorderSnapshot } from "@/features/recorder/engine/types";
import { formatSize, formatTime } from "@/features/recorder/lib/formats";

const button =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

const stopButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-red-600/10 transition-all hover:bg-red-700 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

export default function RecordingPanel({
  engine,
  snapshot,
}: {
  engine: RecordingEngine;
  snapshot: RecorderSnapshot;
}) {
  const { phase, result, warnings, error } = snapshot;

  const live = phase === "recording" || phase === "paused";
  const settled = ["idle", "finished", "error"].includes(phase);

  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="mt-6 space-y-5">
      {(phase === "starting" || phase === "stopping") && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-start gap-4 p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-50">
              <Loader2 className="h-6 w-6 animate-spin text-green-600" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-slate-900">
                {phase === "starting"
                  ? "Preparing your recording"
                  : "Finalizing recording"}
              </h3>

              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                {phase === "starting"
                  ? "Your browser is preparing the selected capture sources. This may take a moment."
                  : "Processing your captured media and preparing the video file."}
              </p>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-1/3 animate-pulse rounded-full bg-green-500" />
              </div>
            </div>
          </div>

          {phase === "starting" && (
            <div className="border-t border-slate-100 px-5 py-3">
              <button type="button" className={button} onClick={engine.cancel}>
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {live && (
        <div
          className={`overflow-hidden rounded-2xl border shadow-sm transition-colors ${
            phase === "paused"
              ? "border-amber-200 bg-amber-50/30"
              : "border-red-200 bg-white"
          }`}
        >
          <div
            className={`flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 ${
              phase === "paused"
                ? "border-amber-100 bg-amber-50"
                : "border-red-100 bg-red-50/70"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`relative flex h-3 w-3 items-center justify-center rounded-full ${
                  phase === "paused" ? "bg-amber-500" : "bg-red-500"
                }`}
              >
                {phase === "recording" && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-red-500 opacity-40" />
                )}
              </span>

              <span
                className={`text-xs font-bold uppercase tracking-wider ${
                  phase === "paused" ? "text-amber-700" : "text-red-700"
                }`}
              >
                {phase === "paused" ? "Recording paused" : "Recording live"}
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/80 bg-white/70 px-2.5 py-1 text-xs font-medium text-slate-500">
              <Activity className="h-3.5 w-3.5" />
              {phase === "paused" ? "On hold" : "Capturing"}
            </span>
          </div>

          <div className="p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Clock3 className="h-4 w-4" />
                  Recording duration
                </div>

                <div className="mt-2 font-mono text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  {formatTime(snapshot.durationMs)}
                </div>

                <p className="mt-1 text-xs text-slate-400">
                  {phase === "paused"
                    ? "Timer paused"
                    : "Elapsed recording time"}
                </p>
              </div>

              {/* File size */}
              <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <HardDrive className="h-4 w-4" />
                  Data captured
                </div>

                <div className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  {formatSize(snapshot.bytes)}
                </div>

                <p className="mt-1 text-xs text-slate-400">
                  Recorded media size
                </p>
              </div>
            </div>

            {phase === "recording" && (
              <div className="mt-4 flex items-center gap-1.5">
                {Array.from({ length: 24 }).map((_, i) => (
                  <span
                    key={i}
                    className="h-1.5 flex-1 rounded-full bg-red-100"
                  />
                ))}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                {phase === "paused"
                  ? "Resume when you're ready to continue."
                  : "Your recording is being captured locally."}
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={button}
                  onClick={phase === "paused" ? engine.resume : engine.pause}
                >
                  {phase === "paused" ? (
                    <Play className="h-4 w-4 fill-current" />
                  ) : (
                    <Pause className="h-4 w-4" />
                  )}
                  {phase === "paused" ? "Resume" : "Pause"}
                </button>

                <button
                  type="button"
                  className={stopButton}
                  onClick={() => void engine.stop()}
                >
                  <Square className="h-4 w-4 fill-current" />
                  Stop recording
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {warnings.map((warning) => (
        <div
          key={warning}
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

          <div>
            <p className="text-sm font-semibold text-amber-800">
              Recording notice
            </p>
            <p className="mt-1 text-sm leading-relaxed text-amber-700">
              {warning}
            </p>
          </div>
        </div>
      ))}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

          <div>
            <p className="text-sm font-semibold text-red-800">
              Recording error
            </p>
            <p className="mt-1 text-sm leading-relaxed text-red-700">{error}</p>
          </div>
        </div>
      )}

      {result && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-green-50/50 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Recording completed
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Your video is ready
                </p>
              </div>
            </div>

            <span className="rounded-lg border border-green-200 bg-white px-2.5 py-1 text-xs font-semibold text-green-700">
              Ready
            </span>
          </div>

          <div className="p-5">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-black shadow-sm">
              <video
                src={result.url}
                controls
                playsInline
                className="max-h-[60vh] w-full bg-black"
              />
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <FileVideo className="h-4 w-4 shrink-0 text-green-600" />

                  <h4
                    className="truncate text-sm font-semibold text-slate-800"
                    title={result.fileName}
                  >
                    {result.fileName}
                  </h4>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 className="h-3.5 w-3.5" />
                    {formatTime(result.durationMs)}
                  </span>

                  <span className="h-1 w-1 rounded-full bg-slate-300" />

                  <span className="inline-flex items-center gap-1.5">
                    <HardDrive className="h-3.5 w-3.5" />
                    {formatSize(result.size)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
              <a
                href={result.url}
                download={result.fileName}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-green-600/10 transition hover:bg-green-700 hover:shadow-md active:scale-[0.98]"
              >
                <Download className="h-4 w-4" />
                Download video
              </a>

              <button type="button" className={button} onClick={engine.dismiss}>
                <Save className="h-4 w-4" />
                Save to library
              </button>

              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-[0.98]"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {result && confirmDelete && (
        <ConfirmDeleteDialog
          name={result.fileName}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            setConfirmDelete(false);
            void engine.discard();
          }}
        />
      )}

      {settled && <SavedRecordings key={phase} hasResult={Boolean(result)} />}
    </div>
  );
}
