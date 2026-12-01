"use client";

import Image from "next/image";
import {
  Check,
  Clock3,
  Download,
  HardDrive,
  Loader2,
  Pencil,
  Play,
  Trash2,
  Video,
  X,
} from "lucide-react";

import type { SavedRecording, Preview } from "@/features/recorder/engine/types";
import { formatSize, formatTime } from "@/features/recorder/lib/formats";

export default function RecordingCard({
  item,
  preview,
  editing,
  renaming,
  opening,
  busy,
  onPlay,
  onDownload,
  onDelete,
  onEditStart,
  onEditChange,
  onEditCancel,
  onRename,
}: {
  item: SavedRecording;
  preview?: Preview;
  editing: { base: string; extension: string } | null;
  renaming: boolean;
  opening: boolean;
  busy: boolean;
  onPlay: () => void;
  onDownload: () => void;
  onDelete: () => void;
  onEditStart: () => void;
  onEditChange: (base: string) => void;
  onEditCancel: () => void;
  onRename: () => void;
}) {
  const format = item.name.split(".").pop()?.toUpperCase() || "VIDEO";

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-lg hover:shadow-slate-200/60">
      <div className="relative aspect-video overflow-hidden bg-slate-950">
        {preview?.thumbnail ? (
          <Image
            src={preview.thumbnail}
            alt={`Preview of ${item.name}`}
            width={480}
            height={270}
            unoptimized
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-black">
            {preview ? (
              <div className="flex flex-col items-center gap-2">
                <Video className="h-10 w-10 text-slate-500" />
                <span className="text-xs text-slate-500">
                  Preview unavailable
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-7 w-7 animate-spin text-slate-400" />
                <span className="text-xs text-slate-500">
                  Generating preview
                </span>
              </div>
            )}
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/25" />

        <div className="absolute left-3 top-3">
          <span className="rounded-md border border-white/15 bg-black/40 px-2 py-1 text-[10px] font-semibold tracking-wide text-white backdrop-blur-md">
            {format}
          </span>
        </div>

        <div className="absolute bottom-3 right-3">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-black/50 px-2 py-1 text-xs font-medium text-white backdrop-blur-md">
            <Clock3 className="h-3 w-3 text-white/70" />
            {preview?.durationMs ? formatTime(preview.durationMs) : "Unknown"}
          </span>
        </div>

        <button
          type="button"
          onClick={onPlay}
          disabled={busy}
          aria-label={`Play ${item.name}`}
          className="absolute inset-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-400 disabled:cursor-not-allowed"
        >
          <span className="flex h-14 w-14 scale-90 items-center justify-center rounded-full border border-white/30 bg-white/90 text-green-600 opacity-0 shadow-xl backdrop-blur-sm transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
            {opening ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <Play className="ml-1 h-6 w-6 fill-current" />
            )}
          </span>
        </button>

        <div className="pointer-events-none absolute bottom-3 left-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="text-xs font-medium text-white/90">
            Play recording
          </span>
        </div>
      </div>

      <div className="p-4">
        {editing ? (
          <form
            className="flex min-w-0 items-center gap-1.5"
            onSubmit={(event) => {
              event.preventDefault();
              onRename();
            }}
          >
            <input
              autoFocus
              onFocus={(event) => event.target.select()}
              value={editing.base}
              maxLength={100}
              onChange={(event) => onEditChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") onEditCancel();
              }}
              disabled={renaming}
              aria-label="Recording name"
              className="min-w-0 flex-1 rounded-lg border border-green-300 bg-white px-2.5 py-2 text-sm text-slate-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:opacity-50"
            />

            <span className="shrink-0 text-xs text-slate-400">
              {editing.extension}
            </span>

            <button
              type="submit"
              disabled={renaming || !editing.base.trim()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-600 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Save recording name"
              title="Save"
            >
              {renaming ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onEditCancel}
              disabled={renaming}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
              aria-label="Cancel renaming"
              title="Cancel"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <div className="flex min-w-0 items-center gap-2">
            <h4
              className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800"
              title={item.name}
            >
              {item.name}
            </h4>

            <button
              type="button"
              onClick={onEditStart}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 opacity-0 transition hover:bg-green-50 hover:text-green-600 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
              aria-label={`Rename ${item.name}`}
              title="Rename recording"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <HardDrive className="h-3.5 w-3.5 text-slate-400" />
            {formatSize(item.size)}
          </span>

          <span className="h-1 w-1 rounded-full bg-slate-300" />

          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5 text-slate-400" />
            {preview?.durationMs
              ? formatTime(preview.durationMs)
              : "Unavailable"}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3.5">
          <button
            type="button"
            onClick={onPlay}
            disabled={busy}
            className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-3 text-xs font-semibold text-white shadow-sm shadow-green-600/10 transition hover:bg-green-700 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {opening ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
            Play
          </button>

          <button
            type="button"
            onClick={onDownload}
            disabled={busy}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-green-200 hover:bg-green-50 hover:text-green-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label={`Download ${item.name}`}
            title="Download recording"
          >
            <Download className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onDelete}
            disabled={busy}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label={`Delete ${item.name}`}
            title="Delete recording"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
