import Link from "next/link";
import {
  ArrowRight,
  MessageCircleQuestion,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { STATIC_PATHS } from "@/routes";

export type FaqItem = {
  question: string;
  answer: string;
};

type FaqProps = {
  items: FaqItem[];
  title?: string;
  subtitle?: string;
};

export default function Faq({ items, title, subtitle }: FaqProps) {
  return (
    <div className="mx-auto max-w-4xl">
      {(title || subtitle) && (
        <header className="mb-8 text-center sm:mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/80 px-3 py-1.5 text-xs font-semibold tracking-wide text-indigo-700 shadow-sm">
            <MessageCircleQuestion aria-hidden="true" className="h-3.5 w-3.5" />
            FREQUENTLY ASKED QUESTIONS
          </span>

          {title && (
            <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {title}
            </h2>
          )}

          {subtitle && (
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
              {subtitle}
            </p>
          )}

          <div className="mx-auto mt-6 h-1 w-12 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500" />
        </header>
      )}

      <div className="space-y-3">
        {items.map(({ question, answer }, index) => (
          <details
            key={question}
            name="faq"
            open={index === 0}
            className="
                                group overflow-hidden rounded-2xl
                                border border-white bg-white/75
                                shadow-sm ring-1 ring-slate-200
                                backdrop-blur-sm
                                transition-all duration-300
                                hover:-translate-y-0.5 hover:shadow-lg
                                open:bg-white open:shadow-lg
                                open:ring-2 open:ring-indigo-400/70
                            "
          >
            <summary
              className="
                                flex cursor-pointer list-none items-center
                                gap-4 rounded-2xl p-5
                                focus-visible:outline-2
                                focus-visible:outline-offset-2
                                focus-visible:outline-indigo-500
                                [&::-webkit-details-marker]:hidden
                                sm:p-6
                            "
            >
              <span
                className="
                                    flex h-9 w-9 shrink-0 items-center
                                    justify-center rounded-xl
                                    bg-slate-100 text-xs font-bold
                                    text-slate-500
                                    transition-all duration-300
                                    group-open:bg-gradient-to-br
                                    group-open:from-indigo-600
                                    group-open:to-purple-600
                                    group-open:text-white
                                "
              >
                {String(index + 1).padStart(2, "0")}
              </span>

              <h3
                className="
                                    min-w-0 flex-1 text-sm font-semibold
                                    leading-6 text-slate-900
                                    transition-colors
                                    group-hover:text-indigo-700
                                    group-open:text-indigo-700
                                    sm:text-base
                                "
              >
                {question}
              </h3>

              <span
                className="
                                    flex h-8 w-8 shrink-0 items-center
                                    justify-center rounded-lg
                                    bg-slate-100 text-slate-500
                                    transition-all duration-300
                                    group-open:bg-indigo-50
                                    group-open:text-indigo-600
                                "
              >
                <Plus
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-300 group-open:rotate-45"
                />
              </span>
            </summary>

            <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-in-out group-open:grid-rows-[1fr]">
              <div className="overflow-hidden">
                <p
                  className="
                                        border-t border-slate-100
                                        pb-5 pl-5 pr-5 pt-4
                                        text-sm leading-7 text-slate-600
                                        sm:pb-6 sm:pl-[4.75rem] sm:pr-6
                                    "
                >
                  {answer}
                </p>
              </div>
            </div>
          </details>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-5 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10">
            <ShieldCheck
              aria-hidden="true"
              className="h-6 w-6 text-emerald-400"
            />
          </div>

          <div>
            <h3 className="font-semibold text-white">Still have a question?</h3>
            <p className="mt-1 text-sm leading-6 text-slate-400">
              Can&apos;t find what you&apos;re looking for? We&apos;re here to
              help.
            </p>
          </div>
        </div>

        <Link
          href={STATIC_PATHS.contact}
          className="
                            group/link inline-flex shrink-0 items-center
                            justify-center gap-2 rounded-xl
                            bg-white px-5 py-3 text-sm font-semibold
                            text-slate-900 shadow-sm
                            transition-all duration-200
                            hover:-translate-y-0.5 hover:bg-indigo-50
                            hover:shadow-lg
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-white
                        "
        >
          Contact us
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-1"
          />
        </Link>
      </div>
    </div>
  );
}
