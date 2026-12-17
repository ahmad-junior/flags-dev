import type { BlogBlock } from "./types";

export const h2 = (text: string): BlogBlock => ({ type: "h2", text });
export const h3 = (text: string): BlogBlock => ({ type: "h3", text });
export const p = (text: string): BlogBlock => ({ type: "p", text });
export const list = (...items: string[]): BlogBlock => ({
  type: "list",
  items,
});

export const image = (
  name: string,
  alt: string,
  caption?: string,
): BlogBlock => ({
  type: "image",
  src: `/images/blog/${name}`,
  alt,
  caption,
});

export const cover = (name: string, alt: string) => ({
  src: `/images/blog/${name}.png`,
  alt,
});
