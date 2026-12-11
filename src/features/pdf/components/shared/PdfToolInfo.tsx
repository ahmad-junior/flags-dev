import Faq from "@/components/Faq";
import OtherPdfTools from "@/features/pdf/components/shared/OtherPdfTools";
import { PDF_TOOL_INFO, type PdfToolKey } from "@/features/pdf/toolInfo";

export default function PdfToolInfo({ tool }: { tool: PdfToolKey }) {
  const { name, heading, steps, faqs } = PDF_TOOL_INFO[tool];

  return (
    <>
      <section className="mt-16">
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-slate-900">
          {heading}
        </h2>

        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map(([title, text], index) => (
            <li
              key={title}
              className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <span
                aria-hidden="true"
                className="absolute -right-2 -top-5 text-8xl font-black text-indigo-50"
              >
                {index + 1}
              </span>
              <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-sm font-bold text-white">
                {index + 1}
              </span>
              <h3 className="relative mt-4 font-semibold text-slate-900">
                {title}
              </h3>
              <p className="relative mt-1 text-sm leading-6 text-slate-600">
                {text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <Faq items={faqs} subtitle={`Quick answers about ${name} on FlagsDev.`} />

      <OtherPdfTools current={tool} />
    </>
  );
}
