import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  FileText,
  RotateCcw,
  Search,
  ShieldCheck,
  Video,
  Wrench,
  X,
} from "lucide-react";

import SEO from "@/components/SEO";
import PostCard from "@/features/blog/PostCard";
import { BLOG_POSTS, postText } from "@/features/blog/index";
import { CANONICAL_PATHS, PUBLIC_PATHS } from "@/routes";

const TOOL_LINKS = [
  {
    icon: FileText,
    title: "PDF Tools",
    description: "Merge, split, compress and protect PDFs.",
    href: PUBLIC_PATHS.pdfTool,
  },
  {
    icon: Video,
    title: "Screen Recorder",
    description: "Capture your screen, a window or a tab.",
    href: PUBLIC_PATHS.recorderTool,
  },
  {
    icon: ShieldCheck,
    title: "Privacy & Security",
    description: "Hash text and files, or encode Base64.",
    href: PUBLIC_PATHS.privacySecurity,
  },
];

const TAGS = [
  "All",
  ...Array.from(new Set(BLOG_POSTS.flatMap((post) => post.tags))).sort((a, b) =>
    a.localeCompare(b),
  ),
];

const SEARCH_INDEX = new Map(
  BLOG_POSTS.map((post) => [
    post.slug,
    [post.title, post.description, ...post.tags, postText(post)]
      .join(" ")
      .toLowerCase(),
  ]),
);

export default function BlogPage() {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("All");

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.key !== "/" || event.ctrlKey || event.metaKey) return;
      if (target.closest("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      inputRef.current?.focus();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const tagCounts = useMemo(() => {
    const counts = new Map<string, number>();

    counts.set("All", BLOG_POSTS.length);

    for (const post of BLOG_POSTS) {
      for (const postTag of new Set(post.tags)) {
        counts.set(postTag, (counts.get(postTag) ?? 0) + 1);
      }
    }

    return counts;
  }, []);

  const words = useMemo(
    () => query.toLowerCase().trim().split(/\s+/).filter(Boolean),
    [query],
  );

  const results = useMemo(() => {
    return BLOG_POSTS.filter((post) => {
      const matchesTag = tag === "All" || post.tags.includes(tag);

      if (!matchesTag) return false;

      if (words.length === 0) return true;

      const haystack = SEARCH_INDEX.get(post.slug) ?? "";

      return words.every((word) => haystack.includes(word));
    });
  }, [tag, words]);

  const isFiltering = words.length > 0 || tag !== "All";

  const featured = !isFiltering && results.length > 0 ? results[0] : undefined;

  const rest = featured ? results.slice(1) : results;

  const handleReset = () => {
    setQuery("");
    setTag("All");
  };

  return (
    <>
      <SEO
        title="Blog: Browser Tools and Privacy Guides"
        description="Plain guides to PDF files, screen recording, file hashes and privacy, with tips for getting more done in your browser."
        keywords="browser tools, PDF guides, screen recording, file hash, Base64, privacy, open source, FlagsDev blog"
        canonical={CANONICAL_PATHS.blog}
      />

      <div className="min-h-screen bg-slate-50 pb-24">
        <header className="relative isolate overflow-hidden border-b border-slate-800 bg-slate-950 text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
              maskImage:
                "radial-gradient(ellipse at center, black 15%, transparent 80%)",
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-40 h-[500px] w-[500px] rounded-full bg-indigo-600/15 blur-[120px]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 -left-32 h-[400px] w-[400px] rounded-full bg-blue-500/10 blur-[100px]"
          />

          <div className="relative mx-auto max-w-7xl px-6 pb-16 pt-20 sm:pb-20 sm:pt-24">
            <div className="grid items-center gap-12 lg:grid-cols-[1fr_0.65fr]">
              <div>
                <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-indigo-200">
                  <Wrench className="h-4 w-4" />
                  The FlagsDev Blog
                </div>

                <h1 className="max-w-3xl text-4xl font-black leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Get more done{" "}
                  <span className="bg-gradient-to-r from-indigo-300 via-purple-300 to-blue-300 bg-clip-text text-transparent">
                    in your browser.
                  </span>
                </h1>

                <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                  Practical guides to PDF files, screen recording, file security
                  and the browser technology behind them.
                </p>
              </div>

              <nav
                aria-label="FlagsDev tools"
                className="hidden space-y-3 lg:block"
              >
                {TOOL_LINKS.map(({ icon: Icon, title, description, href }) => (
                  <Link
                    key={href}
                    href={href}
                    className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-indigo-400/40 hover:bg-white/[0.08]"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="flex-1">
                      <span className="block font-bold">{title}</span>
                      <span className="block text-sm text-slate-400">
                        {description}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-indigo-300" />
                  </Link>
                ))}
              </nav>
            </div>

            <div className="relative mx-auto mt-16 max-w-3xl">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              />

              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search all articles"
                placeholder="Search articles..."
                onKeyDown={(event) => event.key === "Escape" && setQuery("")}
                className="w-full rounded-2xl border border-white/15 bg-white py-4 pl-14 pr-20 text-sm text-slate-900 [&::-webkit-search-cancel-button]:hidden shadow-2xl shadow-black/20 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/20 sm:text-base"
              />

              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <kbd className="absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-500 sm:block">
                  /
                </kbd>
              )}
            </div>
          </div>
        </header>

        <div id="articles" className="mx-auto max-w-7xl px-6">
          <section aria-label="Filter by topic" className="mt-10">
            <div className="flex flex-wrap gap-2">
              {TAGS.map((name) => {
                const active = tag === name;
                const count = tagCounts.get(name) ?? 0;

                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTag(name)}
                    className={`
                        inline-flex items-center gap-2
                        rounded-full border px-4 py-2
                        text-sm font-semibold
                        transition-all duration-200
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-indigo-500
                        focus-visible:ring-offset-2
                        ${
                          active
                            ? "border-slate-900 bg-slate-900 text-white shadow-md"
                            : "border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                        }
                      `}
                  >
                    {name}

                    <span
                      className={`
                          rounded-full px-1.5 py-0.5
                          text-[10px] font-bold
                          ${
                            active
                              ? "bg-white/15 text-white"
                              : "bg-slate-200 text-slate-500"
                          }
                        `}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="mb-7 mt-12 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {isFiltering ? "Search results" : "Latest articles"}
            </h2>

            <div className="flex items-center gap-3">
              <span
                role="status"
                aria-live="polite"
                className="text-sm font-semibold text-slate-600"
              >
                {results.length} {results.length === 1 ? "article" : "articles"}
              </span>

              {isFiltering && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {featured && (
            <section aria-label="Latest article" className="mb-8">
              <PostCard post={featured} featured />
            </section>
          )}

          {rest.length > 0 && (
            <section
              aria-label={featured ? "More articles" : "All articles"}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {rest.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </section>
          )}

          {results.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <Search className="h-7 w-7" />
              </div>

              <h2 className="text-xl font-bold text-slate-900">
                No articles found
              </h2>

              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                Try a different keyword or topic.
              </p>

              <button
                type="button"
                onClick={handleReset}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                <RotateCcw className="h-4 w-4" />
                Show all articles
              </button>
            </div>
          )}

          <p className="mt-16 border-t border-slate-200 pt-8 text-center text-sm text-slate-600">
            Want a guide on something else?{" "}
            <Link
              href={PUBLIC_PATHS.contact}
              className="font-semibold text-indigo-700 underline"
            >
              Suggest a topic
            </Link>
            .
          </p>
        </div>
      </div>
    </>
  );
}
