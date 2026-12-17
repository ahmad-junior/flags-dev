import Head from "next/head";
import { SITE_URL } from "@/routes";

type SEOProps = {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  noIndex?: boolean;
  canonical?: string;
  type?: "website" | "article";
};

const SITE_NAME = "FlagsDev";

const DEFAULTS = {
  title: "FlagsDev | Privacy-First Browser Tools",
  description:
    "Free, open-source browser tools for PDFs, images, and documents. Everything runs locally in your browser. No uploads. No servers. No tracking.",
  keywords:
    "FlagsDev, PDF Tools, Image Tools, Browser Tools, Open Source, Privacy, Image to PDF, Merge PDF, Split PDF, Compress PDF",
  image: "/og-image.png",
};

const BLOCK_INDEXING = process.env.NEXT_PUBLIC_NOINDEX === "true";

const toAbsoluteUrl = (path: string) => new URL(path, SITE_URL).href;

const formatTitle = (title?: string) => {
  if (!title) return DEFAULTS.title;
  return title.trim().endsWith(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
};

export default function SEO({
  title,
  description = DEFAULTS.description,
  keywords = DEFAULTS.keywords,
  image = DEFAULTS.image,
  url,
  noIndex = false,
  canonical,
  type = "website",
}: SEOProps) {
  const pageTitle = formatTitle(title);
  const imageUrl = toAbsoluteUrl(image);
  const canonicalUrl = canonical ? toAbsoluteUrl(canonical) : undefined;
  const pageUrl = canonicalUrl ?? toAbsoluteUrl(url ?? "/");
  const hidden = noIndex || BLOCK_INDEXING;

  return (
    <Head>
      <title>{pageTitle}</title>
      <meta key="description" name="description" content={description} />
      <meta key="keywords" name="keywords" content={keywords} />
      <meta
        key="robots"
        name="robots"
        content={
          hidden
            ? "noindex, nofollow"
            : "index, follow, max-image-preview:large, max-snippet:-1"
        }
      />
      {!hidden && canonicalUrl && (
        <link key="canonical" rel="canonical" href={canonicalUrl} />
      )}

      <meta
        key="google-site-verification"
        name="google-site-verification"
        content="YmqCYrtofhpXCz3qOg6LE7ucjfL-0QHrQ7FwTV5Rzlw"
      />
      <meta
        key="viewport"
        name="viewport"
        content="width=device-width, initial-scale=1"
      />
      <meta key="theme-color" name="theme-color" content="#0f172a" />

      <meta key="og:type" property="og:type" content={type} />
      <meta key="og:site_name" property="og:site_name" content={SITE_NAME} />
      <meta key="og:title" property="og:title" content={pageTitle} />
      <meta
        key="og:description"
        property="og:description"
        content={description}
      />
      <meta key="og:url" property="og:url" content={pageUrl} />
      <meta key="og:image" property="og:image" content={imageUrl} />

      <meta
        key="twitter:card"
        name="twitter:card"
        content="summary_large_image"
      />
      <meta key="twitter:title" name="twitter:title" content={pageTitle} />
      <meta
        key="twitter:description"
        name="twitter:description"
        content={description}
      />
      <meta key="twitter:image" name="twitter:image" content={imageUrl} />

      <link key="icon" rel="icon" href="/favicon.ico" />
      <link
        key="apple-touch-icon"
        rel="apple-touch-icon"
        href="/apple-touch-icon.png"
      />
    </Head>
  );
}
