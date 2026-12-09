"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowUpRight, LockKeyhole, ShieldCheck } from "lucide-react";

import { tools } from "@/constants/tools";
import {
  PDF_TOOL_URLS,
  PRIVACY_SECURITY_TOOL_URLS,
  PUBLIC_PATHS,
} from "@/routes";
import ExternalLinkModal from "@/components/modals/ExternalLinkModal";

const PHRASES = [
  "Your files stay on your device.",
  "Nothing gets uploaded.",
  "No account is required.",
  "Open source. Read the code.",
];

const COMING_SOON_TOOl = new Set(["converter"]);

const CATEGORIES = tools.map((tool) => ({
  name: tool.category,
  slug: tool.slug,
  href: `${PUBLIC_PATHS.tools}/${tool.slug}`,
  icon: tool.icon,
  soon: COMING_SOON_TOOl.has(tool.slug),
}));

const TARGETS: Record<string, string> = {
  ...Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.href])),
  merge: PDF_TOOL_URLS.merge,
  split: PDF_TOOL_URLS.split,
  compress: PDF_TOOL_URLS.compress,
  reorder: PDF_TOOL_URLS.reorder,
  rotate: PDF_TOOL_URLS.rotate,
  delete: PDF_TOOL_URLS.deletePages,
  extract: PDF_TOOL_URLS.extract,
  protect: PDF_TOOL_URLS.protect,
  unlock: PDF_TOOL_URLS.unlock,
  "pdf-to-image": PDF_TOOL_URLS.pdfToImage,
  "image-to-pdf": PDF_TOOL_URLS.imageToPdf,
  "hash-text": PRIVACY_SECURITY_TOOL_URLS.text,
  "hash-file": PRIVACY_SECURITY_TOOL_URLS.file,
  base64: PRIVACY_SECURITY_TOOL_URLS.base64,
};

const COMMANDS = ["help", "ls", "open", "privacy", "clear"];

const MONO =
  "[font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation_Mono',monospace]";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED_MOTION);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

function TypingLine() {
  const reduced = useReducedMotion();
  const [{ index, length, deleting }, setState] = useState({
    index: 0,
    length: 0,
    deleting: false,
  });
  const phrase = PHRASES[index];

  useEffect(() => {
    if (reduced) return;
    const full = !deleting && length === phrase.length;
    const delay = full ? 1800 : deleting ? 28 : 55;

    const timer = window.setTimeout(() => {
      setState((s) => {
        if (full) return { ...s, deleting: true };
        if (s.deleting && s.length === 0)
          return {
            index: (s.index + 1) % PHRASES.length,
            length: 0,
            deleting: false,
          };
        return { ...s, length: s.length + (s.deleting ? -1 : 1) };
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [reduced, length, deleting, phrase]);

  return (
    <p className="min-h-[3.25rem] text-base font-semibold leading-relaxed text-white sm:text-lg">
      <span className="sr-only">{PHRASES.join(" ")}</span>
      <span aria-hidden="true">
        <span className="mr-2 text-emerald-400">&gt;</span>
        {reduced ? PHRASES[0] : phrase.slice(0, length)}
        <span className="ml-0.5 inline-block h-[1.1em] w-2 translate-y-1 bg-emerald-400 motion-safe:animate-pulse" />
      </span>
    </p>
  );
}

function MatrixRain() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || reduced) return;

    const size = 14;
    const chars = "01<>[]{}/$#&*+=";
    let drops: number[] = [];
    let visible = true;

    const resize = new ResizeObserver(() => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      drops = Array.from(
        { length: Math.ceil(canvas.width / size) },
        () => Math.random() * -20,
      );
    });
    resize.observe(canvas);

    // Stop drawing once the card is scrolled out of view
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    view.observe(canvas);

    const timer = window.setInterval(() => {
      if (!visible || document.hidden) return;

      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.14)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#34d399";
      ctx.font = `${size}px monospace`;

      drops.forEach((y, i) => {
        ctx.fillText(
          chars[Math.floor(Math.random() * chars.length)],
          i * size,
          y * size,
        );
        drops[i] = y * size > canvas.height && Math.random() > 0.97 ? 0 : y + 1;
      });
    }, 80);

    return () => {
      window.clearInterval(timer);
      resize.disconnect();
      view.disconnect();
    };
  }, [reduced]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
    />
  );
}

type Log = { cmd: string; text: string; error?: boolean };

function Prompt() {
  const router = useRouter();
  const [command, setCommand] = useState("");
  const [log, setLog] = useState<Log | null>(null);

  const run = (event: ChangeEvent) => {
    event.preventDefault();
    const raw = command.trim();
    if (!raw) return;

    const [cmd, ...rest] = raw.toLowerCase().split(/\s+/);
    const arg = rest.join("-");
    const reply = (text: string, error = false) =>
      setLog({ cmd: raw, text, error });

    setCommand("");

    switch (cmd) {
      case "help":
        return reply("ls · open <name> · privacy · clear");
      case "ls":
        return reply(Object.keys(TARGETS).join("  "));
      case "privacy":
        return reply(
          "Files are processed in your browser. The site itself uses analytics and ads: see /legal/privacy",
        );
      case "clear":
        return setLog(null);
      case "open": {
        if (!Object.hasOwn(TARGETS, arg))
          return reply(`open: '${arg}' not found. Try 'ls'`, true);
        reply(`opening ${arg}...`);
        return void router.push(TARGETS[arg]);
      }
      default:
        return reply(`command not found: ${cmd}. Try 'help'`, true);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Tab" || e.shiftKey) return;
    const value = command.toLowerCase();
    const isOpen = value.startsWith("open ");
    const query = isOpen ? value.slice(5) : value;
    const match =
      query &&
      (isOpen ? Object.keys(TARGETS) : COMMANDS).find((c) =>
        c.startsWith(query),
      );
    if (!match) return;

    const completed = isOpen
      ? `open ${match}`
      : match === "open"
        ? "open "
        : match;
    if (completed !== command) {
      e.preventDefault();
      setCommand(completed);
    }
  };

  return (
    <div className="rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-xs focus-within:border-emerald-400/50">
      <div
        aria-live="polite"
        className="mb-2 min-h-16 overflow-hidden leading-5"
      >
        {log ? (
          <>
            <p className="text-slate-500">$ {log.cmd}</p>
            <p className={log.error ? "text-rose-400" : "text-emerald-300"}>
              {log.text}
            </p>
          </>
        ) : (
          <p className="text-slate-400">
            Try <span className="text-emerald-300">open merge</span> or{" "}
            <span className="text-emerald-300">help</span>
          </p>
        )}
      </div>
      <form
        onSubmit={run}
        className="flex items-center gap-2 border-t border-white/10 pt-2"
      >
        <span aria-hidden="true" className="text-emerald-400">
          ~$
        </span>
        <input
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label="Terminal command"
          placeholder="type a command"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          className="min-w-0 flex-1 bg-transparent text-base text-white caret-emerald-400 outline-none placeholder:text-slate-600 sm:text-xs"
        />
      </form>
    </div>
  );
}

export default function FancyTerminalCard({ showCredit = true }) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-slate-700/60 bg-[#0b1120] text-left text-slate-300 shadow-[0_30px_70px_-30px_rgba(15,23,42,0.65)] ${MONO}`}
    >
      <div className="flex h-11 items-center justify-between gap-3 border-b border-white/10 bg-white/[0.03] px-4">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        </div>
        <span className="truncate text-[11px] text-slate-400">
          guest@flagsdev: ~
        </span>
        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400">
          <ShieldCheck size={12} aria-hidden="true" />
          LOCAL
        </span>
      </div>

      <div className="relative border-b border-white/10 px-4 py-6 sm:px-6">
        <MatrixRain />
        <div className="relative">
          <p className="mb-3 flex items-center gap-1.5 text-[11px] text-sky-300">
            <LockKeyhole size={11} aria-hidden="true" />$ ./flagsdev
            --process=in-browser
          </p>
          <TypingLine />
        </div>
      </div>

      <div className="space-y-3 p-4 sm:px-6">
        <ul className="grid grid-cols-2 gap-2">
          {CATEGORIES.map(({ name, href, icon: Icon, soon }) => (
            <li key={href} className="min-w-0">
              <Link
                href={href}
                className="group flex h-full items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 transition-colors hover:border-emerald-400/60 hover:bg-emerald-400/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <Icon
                  aria-hidden="true"
                  className="shrink-0 text-emerald-400"
                />
                <span className="min-w-0 flex-1 text-[11px] font-semibold leading-4">
                  {name}
                </span>
                {soon ? (
                  <span className="text-[9px] uppercase text-amber-300">
                    soon
                  </span>
                ) : (
                  <ArrowUpRight
                    size={12}
                    aria-hidden="true"
                    className="shrink-0 text-slate-500 group-hover:text-emerald-300"
                  />
                )}
              </Link>
            </li>
          ))}
        </ul>

        <Prompt />

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          {showCredit && (
            <ExternalLinkModal
              href="https://github.com/ahmad-junior"
              siteName="Muhammad Ahmad's GitHub profile"
              className="inline-flex items-center gap-1 text-slate-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Made with ❤️ by Muhammad Ahmad
              <ArrowUpRight size={12} aria-hidden="true" />
            </ExternalLinkModal>
          )}
        </div>
      </div>
    </div>
  );
}
