import type { BlogPost } from "./types";

export type { BlogBlock, BlogPost } from "./types";

const posts: BlogPost[] = [
  // Posts to register
];

export const BLOG_POSTS = [...posts].sort((a, b) =>
  b.date.localeCompare(a.date),
);

export const formatPostDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

export const postText = (post: BlogPost) =>
  post.blocks
    .map((block) => {
      if (block.type === "list") return block.items.join(" ");
      if (block.type === "image") return block.caption ?? "";
      return block.text;
    })
    .join(" ");

export const headingId = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const readingMinutes = (post: BlogPost) => {
  return Math.max(1, Math.round(postText(post).split(/\s+/).length / 200));
};
