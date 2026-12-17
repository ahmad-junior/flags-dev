import Image from "next/image";
import Link from "next/link";

import { formatPostDate, readingMinutes, type BlogPost } from "./index";
import { PUBLIC_PATHS } from "@/routes";

type Props = { post: BlogPost; featured?: boolean };

export default function PostCard({ post, featured = false }: Props) {
  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 focus-within:ring-2 focus-within:ring-indigo-500 hover:-translate-y-1 hover:shadow-xl ${
        featured ? "md:flex-row md:items-center" : ""
      }`}
    >
      <Image
        src={post.cover.src}
        alt={post.cover.alt}
        width={1200}
        height={630}
        unoptimized
        priority={featured}
        className={`h-auto w-full ${featured ? "md:w-3/5" : ""}`}
      />
      <div className={`flex flex-1 flex-col p-6 ${featured ? "md:p-8" : ""}`}>
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
          {post.tags.join(" · ")}
        </p>
        <h3
          className={`mt-2 font-bold text-slate-900 group-hover:text-indigo-600 ${
            featured ? "text-2xl" : "text-lg"
          }`}
        >
          <Link
            href={`${PUBLIC_PATHS.blog}/${post.slug}`}
            className="outline-none after:absolute after:inset-0"
          >
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {post.description}
        </p>
        <p className="mt-auto pt-4 text-xs text-slate-500">
          <time dateTime={post.date}>{formatPostDate(post.date)}</time>
          {" · "}
          {readingMinutes(post)} min read
        </p>
      </div>
    </article>
  );
}
