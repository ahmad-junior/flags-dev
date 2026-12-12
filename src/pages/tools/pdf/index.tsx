import Head from "next/head";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  X,
  Layers,
  SlidersHorizontal,
  Lock,
  RefreshCw,
  LayoutGrid,
  ArrowUpRight,
} from "lucide-react";

import SEO from "@/components/SEO";
import ToolLayout from "@/components/tool-layout/ToolLayout";
import ToolCard from "@/components/tool-layout/ToolCard";
import ToolPrivacyBanner from "@/components/tool-layout/ToolPrivacyBanner";
import AdsenseAd from "@/components/adds/AdsenseAd";

import { pdfTools } from "@/features/pdf/toolData";
import { pdfToolTabs } from "@/features/pdf/toolTabs";
import type { PdfToolCategory } from "@/features/pdf/toolTabs";

import { CANONICAL_PATHS } from "@/routes";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        ["Home", CANONICAL_PATHS.home],
        ["Tools", CANONICAL_PATHS.tools],
        ["PDF Tools", CANONICAL_PATHS.pdfTool],
      ].map(([name, item], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item,
      })),
    },
    {
      "@type": "CollectionPage",
      name: pdfTools.heading,
      url: CANONICAL_PATHS.pdfTool,
      description: pdfTools.description,
      mainEntity: {
        "@type": "ItemList",
        itemListElement: pdfToolTabs.map((tool, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: tool.label,
          url: new URL(tool.href, CANONICAL_PATHS.home).href,
        })),
      },
    },
  ],
};

type CategoryOption = {
  id: PdfToolCategory | "All";
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const categoryOptions: CategoryOption[] = [
  { id: "All", label: "All Tools", icon: LayoutGrid },
  { id: "Organize", label: "Organize", icon: Layers },
  { id: "Optimize", label: "Optimize", icon: SlidersHorizontal },
  { id: "Security", label: "Security", icon: Lock },
  { id: "Convert", label: "Convert", icon: RefreshCw },
];

export default function Page() {
  const [activeCategory, setActiveCategory] = useState<PdfToolCategory | "All">(
    "All",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Press "/" anywhere to focus the search bar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !e.ctrlKey &&
        !e.metaKey &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (
        e.key === "Escape" &&
        document.activeElement === searchInputRef.current
      ) {
        setSearchQuery("");
        searchInputRef.current?.blur();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Precalculate category counts once
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: pdfToolTabs.length };
    for (const tool of pdfToolTabs) {
      counts[tool.category] = (counts[tool.category] || 0) + 1;
    }
    return counts;
  }, []);

  // Filter by both category and search query
  const filteredTools = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return pdfToolTabs.filter((tool) => {
      const matchesCategory =
        activeCategory === "All" || tool.category === activeCategory;

      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      const name = tool.label.toLowerCase();
      const desc = tool.description.toLowerCase();
      const cat = tool.category.toLowerCase();

      return (
        name.includes(normalizedQuery) ||
        desc.includes(normalizedQuery) ||
        cat.includes(normalizedQuery)
      );
    });
  }, [activeCategory, searchQuery]);

  const handleResetFilters = () => {
    setActiveCategory("All");
    setSearchQuery("");
  };

  return (
    <>
      <SEO
        title="Free PDF Tools Online – No Upload, No Sign-Up"
        description="Merge, split, compress, rotate, protect and convert PDFs free in your browser. Open-source tools, no sign-up, and your files are never uploaded."
        keywords="PDF tools, Free PDF tools, Merge PDF, Split PDF, Compress PDF, Rotate PDF, Extract PDF pages, Protect PDF, Unlock PDF, PDF converter, Browser PDF tools, FlagsDev"
        canonical={CANONICAL_PATHS.pdfTool}
      />

      <Head>
        <script
          key="pdf-hub-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </Head>

      <ToolLayout tool={pdfTools}>
        <div className="relative overflow-hidden py-4 sm:py-6">
          {/* Ambient Mesh Gradient & Subtle Grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 left-1/2 -z-10 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-gradient-to-tr from-indigo-500/15 via-purple-500/15 to-pink-500/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-1/3 -z-10 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl"
          />

          {/* Interactive Control Dock: Search + Category Filter Bar */}
          <div className="mb-8 rounded-2xl border border-slate-200/80 bg-white/80 p-3 shadow-sm backdrop-blur-xl sm:p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              {/* Search */}
              <div className="relative order-first lg:order-last lg:w-72">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search tools (press /)"
                  aria-label="Search PDF tools"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Category Segmented Pills */}
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Filter PDF tools by category"
              >
                {categoryOptions.map(({ id, label, icon: Icon }) => {
                  const isActive = activeCategory === id;
                  const count = categoryCounts[id] ?? 0;

                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveCategory(id)}
                      aria-pressed={isActive}
                      className={`group relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                        isActive
                          ? "bg-slate-900 text-white shadow-md shadow-slate-900/15"
                          : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isActive
                            ? "text-indigo-400"
                            : "text-slate-400 group-hover:text-indigo-600"
                        }`}
                      />
                      <span>{label}</span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-xs font-bold transition-colors ${
                          isActive
                            ? "bg-white/15 text-white"
                            : "bg-slate-100 text-slate-500 group-hover:bg-slate-200/70"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active Results Status Bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-800">
                {activeCategory === "All"
                  ? "All PDF Utilities"
                  : `${activeCategory} Utilities`}
              </h2>
              {searchQuery && (
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                  matching “{searchQuery}”
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {(activeCategory !== "All" || searchQuery) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
                >
                  Reset filters
                </button>
              )}
              <span
                role="status"
                className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-xs font-medium text-slate-500 shadow-2xs"
              >
                Showing{" "}
                <strong className="font-semibold text-slate-800">
                  {filteredTools.length}
                </strong>{" "}
                {filteredTools.length === 1 ? "tool" : "tools"}
              </span>
            </div>
          </div>

          {/* Filtered Tools Grid or Empty State */}
          {filteredTools.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/60 px-6 py-16 text-center backdrop-blur-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                No matching PDF tools found
              </h3>
              <p className="mt-1 max-w-md text-sm text-slate-500">
                We couldn&apos;t find any tools matching{" "}
                <span className="font-medium text-slate-700">
                  “{searchQuery}”
                </span>
                {activeCategory !== "All" && ` in ${activeCategory}`}.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                <span>View all tools</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Privacy Banner */}
          <div className="mt-4">
            <ToolPrivacyBanner />
          </div>
        </div>

        <div className="mt-8">
          <AdsenseAd />
        </div>
      </ToolLayout>
    </>
  );
}
