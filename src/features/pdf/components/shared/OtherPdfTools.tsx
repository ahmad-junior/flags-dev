import Link from "next/link";
import {
  ArrowRight,
  ArrowUpDown,
  Combine,
  FileImage,
  FileOutput,
  Images,
  Lock,
  type LucideIcon,
  Minimize2,
  RotateCw,
  Scissors,
  Trash2,
  Unlock,
} from "lucide-react";

import { PDF_TOOL_INFO, type PdfToolKey } from "@/features/pdf/toolInfo";
import { PDF_TOOL_URLS, PUBLIC_PATHS } from "@/routes";

const ICONS: Record<PdfToolKey, LucideIcon> = {
  merge: Combine,
  split: Scissors,
  compress: Minimize2,
  reorder: ArrowUpDown,
  rotate: RotateCw,
  deletePages: Trash2,
  extract: FileOutput,
  protect: Lock,
  unlock: Unlock,
  pdfToImage: Images,
  imageToPdf: FileImage,
};

export default function OtherPdfTools({ current }: { current: PdfToolKey }) {
  const others = (Object.keys(PDF_TOOL_URLS) as PdfToolKey[]).filter(
    (key) => key !== current,
  );

  return (
    <section className="mt-16">
      <h2 className="text-center text-3xl font-extrabold tracking-tight text-slate-900">
        More free PDF tools
      </h2>
      <p className="mt-3 text-center text-slate-600">
        Keep working on your document, right in your browser.
      </p>

      <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {others.map((key) => {
          const Icon = ICONS[key];

          return (
            <li key={key}>
              <Link
                href={PDF_TOOL_URLS[key]}
                className="group flex h-full flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-xl"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition duration-300 group-hover:rotate-6 group-hover:bg-gradient-to-br group-hover:from-indigo-600 group-hover:to-purple-600 group-hover:text-white">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <span className="mt-3 font-semibold text-slate-900">
                  {PDF_TOOL_INFO[key].name}
                </span>
                <span className="mt-1 text-xs leading-5 text-slate-500">
                  {PDF_TOOL_INFO[key].tagline}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-8 text-center">
        <Link
          href={PUBLIC_PATHS.pdfTool}
          className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:shadow-xl"
        >
          View all PDF tools
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform group-hover:translate-x-1"
          />
        </Link>
      </div>
    </section>
  );
}
