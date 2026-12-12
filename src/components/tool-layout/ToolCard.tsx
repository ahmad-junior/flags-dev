import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";

import { ToolTab } from "@/components/tool-layout/types";

interface ToolCardProps {
  tool: ToolTab;
}

export default function ToolCard({ tool }: ToolCardProps) {
  const Icon = tool.icon;
  const hasHref = Boolean(tool.href);

  return (
    <article
      className={`group relative h-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white/90 p-1 shadow-sm backdrop-blur-xl transition-all duration-300 ${
        hasHref
          ? "focus-within:ring-2 focus-within:ring-indigo-500 hover:-translate-y-1.5 hover:border-indigo-500/40 hover:shadow-2xl hover:shadow-indigo-500/10"
          : ""
      }`}
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gradient-to-br from-indigo-500/10 to-purple-500/0 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative rounded-[22px] bg-white p-6 transition-colors duration-300 group-hover:bg-gradient-to-b group-hover:from-white group-hover:to-slate-50/50">
        <div className="flex items-start justify-between">
          <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-50 text-slate-700 shadow-sm transition-all duration-300 group-hover:border-indigo-500 group-hover:bg-indigo-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-indigo-500/30">
            <Icon className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
          </div>

          {hasHref && (
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-sm transition-all duration-300 group-hover:border-indigo-200 group-hover:bg-indigo-50 group-hover:text-indigo-600">
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </div>
          )}
        </div>

        <div className="mt-6">
          <h3 className="text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-indigo-600">
            {hasHref ? (
              <Link
                href={tool.href}
                className="outline-none after:absolute after:inset-0"
              >
                {tool.label}
              </Link>
            ) : (
              tool.label
            )}
          </h3>

          {tool.description && (
            <p className="mt-2.5 min-h-[48px] text-sm leading-relaxed text-slate-600">
              {tool.description}
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          {hasHref ? (
            <span
              aria-hidden="true"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 group-hover:text-indigo-600"
            >
              Launch tool
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          ) : (
            <span className="text-sm font-semibold text-slate-400">
              Coming soon
            </span>
          )}

          {tool.help?.href && (
            <Link
              href={tool.help.href}
              title={tool.help.label}
              className="relative z-10 inline-flex items-center gap-1.5 rounded-lg bg-slate-100/80 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900"
            >
              <BookOpen className="h-3 w-3" />
              Docs
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
