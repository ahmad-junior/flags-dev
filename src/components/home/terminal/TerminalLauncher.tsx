"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { Terminal, X } from "lucide-react";

import FancyTerminalCard from "@/components/home/terminal/FancyTerminalCard";

export default function TerminalLauncher() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { events } = useRouter();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;

    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (window.matchMedia("(pointer: fine)").matches) {
      dialog.querySelector("input")?.focus();
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      dialog.close();
    };
  }, [open]);

  useEffect(() => {
    const close = () => setOpen(false);
    events.on("routeChangeStart", close);
    return () => events.off("routeChangeStart", close);
  }, [events]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open terminal"
        aria-haspopup="dialog"
        title="Open terminal"
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-13 w-13 items-center justify-center rounded-full border border-slate-700 bg-[#0b1120] text-emerald-400 shadow-lg transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2"
      >
        <Terminal size={22} aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        aria-label="FlagsDev terminal"
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto bg-transparent p-0 backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm"
      >
        {open && (
          <>
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close terminal"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-700 shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <FancyTerminalCard showCredit={false} />
          </>
        )}
      </dialog>
    </>
  );
}
