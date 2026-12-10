"use client";

import { useEffect, useRef, useState } from "react";
import { Settings2 } from "lucide-react";

import {
  useTerminalEffects,
  type EffectKey,
} from "@/components/home/terminal/TerminalEffectsContext";

const EFFECTS: { key: EffectKey; name: string }[] = [
  { key: "typing", name: "Typing effect" },
  { key: "matrixRain", name: "Matrix rain" },
  { key: "cursor", name: "Animated cursor" },
];

export default function TerminalSettings() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const { effects, setEffect, setAll, allEnabled, allDisabled } =
    useTerminalEffects();

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        panelRef.current?.contains(target) ||
        buttonRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-expanded={open}
        aria-controls="flagsdev-effects-panel"
        aria-label="Terminal settings"
        title="Terminal settings"
        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-emerald-400/10 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
          open ? "bg-emerald-400/10 text-emerald-400" : "text-slate-400"
        }`}
      >
        <Settings2 size={16} strokeWidth={1.8} />
      </button>

      {open && (
        <div
          ref={panelRef}
          id="flagsdev-effects-panel"
          role="dialog"
          aria-label="Terminal settings"
          className="absolute right-2 top-14 z-50 max-h-[calc(100%-4rem)] w-60 max-w-[calc(100%-1rem)] overflow-y-auto rounded-md border border-slate-700 bg-[#0b1120] py-1 font-mono text-xs text-slate-300 shadow-xl shadow-black/50"
        >
          <p className="px-3 py-1.5 text-[11px] text-slate-500"># settings</p>

          <ul>
            {EFFECTS.map(({ key, name }) => {
              const enabled = effects[key];

              return (
                <li key={key}>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => setEffect(key, !enabled)}
                    className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors hover:bg-white/5 focus-visible:bg-white/10 focus-visible:outline-none"
                  >
                    <span>{name}</span>
                    <span
                      aria-hidden="true"
                      className={
                        enabled ? "text-emerald-400" : "text-slate-600"
                      }
                    >
                      {enabled ? "[on]" : "[off]"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-1 flex justify-between border-t border-white/10 px-3 pb-1 pt-2 text-[11px]">
            <button
              type="button"
              onClick={() => setAll(true)}
              disabled={allEnabled}
              className="text-emerald-400 hover:underline focus-visible:underline focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 disabled:no-underline"
            >
              enable all
            </button>
            <button
              type="button"
              onClick={() => setAll(false)}
              disabled={allDisabled}
              className="text-slate-400 hover:underline focus-visible:underline focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 disabled:no-underline"
            >
              disable all
            </button>
          </div>
        </div>
      )}
    </>
  );
}
