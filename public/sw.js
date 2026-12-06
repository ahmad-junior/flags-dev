import { STATIC_PATHS } from "@/routes";

const CACHE_VERSION = "flagsdev-cache-v1";
const PAGE_CACHE = `${CACHE_VERSION}-pages`;
const ASSET_CACHE = `${CACHE_VERSION}-assets`;

const OFFLINE_URL = STATIC_PATHS.offline;
const PRECACHE_URLS = ["/favicon.ico"];
const STATIC_PREFIXES = ["/_next/static/", "/images/", "/fonts/"];

const NAVIGATION_TIMEOUT_MS = 8000;
const OFFLINE_REFRESH_INTERVAL_MS = 24 * 60 * 60 * 1000;

function isCacheable(response) {
  return (
    response && response.ok && response.type === "basic" && !response.redirected
  );
}

function fetchWithTimeout(request, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  return fetch(request, { signal: controller.signal }).finally(() =>
    clearTimeout(timer),
  );
}

function extractStaticAssetUrls(html) {
  const urls = new Set();
  const pattern = /(?:src|href)=["'](\/_next\/static\/[^"']+)["']/g;
  let match;

  while ((match = pattern.exec(html)) !== null) {
    urls.add(match[1]);
  }

  return [...urls];
}

async function cacheOfflineShell() {
  const response = await fetch(OFFLINE_URL, {
    cache: "reload",
    credentials: "same-origin",
  });

  if (!isCacheable(response)) {
    throw new Error(
      `Offline page ${OFFLINE_URL} is not cacheable (status ${response.status}, redirected: ${response.redirected}).`,
    );
  }

  const html = await response.clone().text();
  const pageCache = await caches.open(PAGE_CACHE);
  await pageCache.put(OFFLINE_URL, response);

  const assetCache = await caches.open(ASSET_CACHE);

  await Promise.all(
    extractStaticAssetUrls(html).map(async (assetUrl) => {
      try {
        const assetResponse = await fetch(assetUrl, { cache: "reload" });

        if (isCacheable(assetResponse)) {
          await assetCache.put(assetUrl, assetResponse);
        }
      } catch (error) {
        console.warn("FlagsDev SW: failed to cache asset", assetUrl, error);
      }
    }),
  );
}

async function refreshOfflineShell() {
  try {
    const cache = await caches.open(PAGE_CACHE);
    const cached = await cache.match(OFFLINE_URL);
    const cachedAt = cached
      ? Date.parse(cached.headers.get("date") || "")
      : NaN;

    if (
      !Number.isNaN(cachedAt) &&
      Date.now() - cachedAt < OFFLINE_REFRESH_INTERVAL_MS
    ) {
      return;
    }

    await cacheOfflineShell();
  } catch (error) {
    console.warn("FlagsDev SW: offline page refresh failed", error);
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      await cacheOfflineShell();
      const pageCache = await caches.open(PAGE_CACHE);

      await Promise.all(
        PRECACHE_URLS.map(async (url) => {
          try {
            await pageCache.add(url);
          } catch (error) {
            console.warn("FlagsDev SW: failed to precache", url, error);
          }
        }),
      );

      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith("flagsdev-") &&
              key !== PAGE_CACHE &&
              key !== ASSET_CACHE,
          )
          .map((key) => caches.delete(key)),
      );

      await self.clients.claim();
    })(),
  );
});

async function handleNavigation(event) {
  try {
    const response = await fetchWithTimeout(
      event.request,
      NAVIGATION_TIMEOUT_MS,
    );

    if (response.status >= 500) {
      throw new Error(`Server responded with ${response.status}`);
    }

    event.waitUntil(refreshOfflineShell());

    return response;
  } catch {
    const cache = await caches.open(PAGE_CACHE);
    return (await cache.match(OFFLINE_URL)) || Response.error();
  }
}

async function handleAsset(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);

  if (cached) return cached;

  try {
    const response = await fetch(request);

    if (isCacheable(response)) {
      await cache.put(request, response.clone());
    }

    return response;
  } catch {
    return Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(event));
    return;
  }

  if (STATIC_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) {
    event.respondWith(handleAsset(request));
  }
});
