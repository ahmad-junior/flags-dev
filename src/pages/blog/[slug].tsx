import { Fragment } from "react";

import type { GetStaticPaths, GetStaticProps } from "next";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { ArrowLeft } from "lucide-react";

import AdSenseAd from "@/components/adds/AdsenseAd";
import SEO from "@/components/SEO";
import {
  BLOG_POSTS,
  formatPostDate,
  headingId,
  readingMinutes,
  type BlogPost,
} from "@/features/blog/index";
import PostCard from "@/features/blog/PostCard";
import { CANONICAL_PATHS, PUBLIC_PATHS, SITE_URL } from "@/routes";

type Props = { post: BlogPost };

const REPO_POSTS_URL = `${PUBLIC_PATHS.gitHubRepo}/blob/main/src/features/blog/posts`;
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

export default function BlogPostPage({ post }: Props) {
  const headings = post.blocks.flatMap((block) =>
    block.type === "h2" ? [block.text] : [],
  );

  const midAdIndex =
    post.blocks.flatMap((block, index) =>
      block.type === "h2" ? [index] : [],
    )[2] ?? -1;

  const shared = (other: BlogPost) =>
    other.tags.filter((tag) => post.tags.includes(tag)).length;
  const morePosts = BLOG_POSTS.filter((other) => other.slug !== post.slug)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, 2);
  const url = `${CANONICAL_PATHS.blog}/${post.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        author: { "@type": "Person", name: post.author },
        publisher: { "@type": "Organization", name: "FlagsDev", url: SITE_URL },
        image: `${SITE_URL}${post.cover.src}`,
        mainEntityOfPage: url,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          ["Home", CANONICAL_PATHS.home],
          ["Blog", CANONICAL_PATHS.blog],
          [post.title, url],
        ].map(([name, item], index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
          item,
        })),
      },
    ],
  };

  const renderBlock = (block: BlogPost["blocks"][number], index: number) => {
    if (block.type === "image") {
      return (
        <figure key={index} className="mt-8">
          <Image
            src={block.src}
            alt={block.alt}
            width={1200}
            height={630}
            unoptimized
            className="h-auto w-full rounded-2xl border border-slate-200"
          />
          {block.caption && (
            <figcaption className="mt-2 text-center text-sm text-slate-500">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    }
    if (block.type === "h2") {
      return (
        <h2
          key={index}
          id={headingId(block.text)}
          className="mt-10 scroll-mt-24 text-2xl font-bold text-slate-900"
        >
          {block.text}
        </h2>
      );
    }
    if (block.type === "list") {
      return (
        <ul
          key={index}
          className="mt-4 list-disc space-y-2 pl-6 leading-7 text-slate-700"
        >
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={index} className="mt-5 leading-8 text-slate-700">
        {block.text}
      </p>
    );
  };

  return (
    <>
      <SEO
        title={post.title}
        description={post.description}
        canonical={url}
        type="article"
        image={post.cover.src}
      />
      <Head>
        <script
          key="blog-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
      </Head>
      {ADSENSE_CLIENT && (
        <Script
          id="adsense"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
      )}

      <div className="bg-white px-6 py-12">
        <article className="mx-auto max-w-2xl">
          <Link
            href={PUBLIC_PATHS.blog}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> All posts
          </Link>

          <header className="mt-6 border-b border-slate-200 pb-6">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {post.title}
            </h1>
            <p className="mt-3 text-sm text-slate-500">
              {post.author}
              {" · "}
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              {" · "}
              {readingMinutes(post)} min read
            </p>
          </header>

          <Image
            src={post.cover.src}
            alt={post.cover.alt}
            width={1200}
            height={630}
            unoptimized
            priority
            className="mt-8 h-auto w-full rounded-2xl"
          />

          {headings.length > 1 && (
            <nav
              aria-label="On this page"
              className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5"
            >
              <p className="text-sm font-bold text-slate-900">On this page</p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {headings.map((heading) => (
                  <li key={heading}>
                    <a
                      href={`#${headingId(heading)}`}
                      className="text-indigo-600 hover:underline"
                    >
                      {heading}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {post.blocks.map((block, index) => (
            <Fragment key={`${post.slug}-${index}`}>
              {index === midAdIndex && <AdSenseAd />}
              {renderBlock(block, index)}
            </Fragment>
          ))}

          <AdSenseAd key={`${post.slug}-end`} />

          <aside className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="font-bold text-slate-900">Try it yourself</h2>
            <ul className="mt-3 flex flex-wrap gap-3">
              {post.related.map((tool) => (
                <li key={tool.href}>
                  <a
                    href={tool.href}
                    className="inline-block rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-600"
                  >
                    {tool.label}
                  </a>
                </li>
              ))}
            </ul>
          </aside>

          <aside className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <h2 className="font-bold text-slate-900">Found a mistake?</h2>
            <p className="mt-1 text-sm leading-6 text-slate-700">
              <Link
                href={PUBLIC_PATHS.contact}
                className="font-semibold text-indigo-700 underline"
              >
                Contact us
              </Link>{" "}
              with the article title, or{" "}
              <a
                href={`${REPO_POSTS_URL}/${post.slug}.ts`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-700 underline"
              >
                suggest a fix on GitHub
              </a>
              .
            </p>
          </aside>
        </article>

        <section className="mx-auto mt-16 max-w-3xl">
          <h2 className="mb-5 text-xl font-bold text-slate-900">
            Keep reading
          </h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {morePosts.map((other) => (
              <PostCard key={other.slug} post={other} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = () => ({
  paths: BLOG_POSTS.map((post) => ({ params: { slug: post.slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<Props> = ({ params }) => {
  const post = BLOG_POSTS.find((item) => item.slug === params?.slug);
  return post ? { props: { post } } : { notFound: true };
};
