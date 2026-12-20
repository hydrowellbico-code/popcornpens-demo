import "server-only";
import fs from "node:fs";
import path from "node:path";

/**
 * GitHub Pages static export (served under /popcornpens-demo/): the captured markup uses root URLs and Shopify CDN
 * size variants (`X_160x160_crop_center.png`) that a dev-server route used to answer. At build time every root URL
 * gets the basePath and every missing size variant points at the local original.
 */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const PUBLIC = path.join(process.cwd(), "public");
const SIZE = /_(?:\d+x\d*|x\d+|pico|icon|thumb|small|compact|medium|large|grande|original|master)(?:_crop_(?:top|center|bottom|left|right))?(?:@\dx)?(?=\.[a-z0-9]+$)/i;
const exists = (rel: string) => {
  const file = path.join(PUBLIC, rel);
  return file.startsWith(PUBLIC) && fs.existsSync(file) && fs.statSync(file).isFile();
};

/** "/cdn/shop/files/X_160x160_crop_center.png?v=1" -> the file that exists in public/ (original when the variant is missing). */
export function cdnUrl(url: string): string {
  const [pathname, query = ""] = url.split(/(?=[?#])/);
  let rel = pathname;
  try {
    rel = decodeURIComponent(pathname);
  } catch {}
  if (!rel.startsWith("/cdn/") || exists(rel)) return url;
  for (const c of [rel.replace(SIZE, ""), rel.replace(SIZE, "").replace(/\.webp$/i, ".png")]) {
    if (c !== rel && exists(c)) return encodeURI(c) + query;
  }
  return url;
}

/** Root URL -> basePath URL (+ CDN variant fallback). Leaves external and already prefixed URLs alone. */
export function withBase(url: string): string {
  if (!url.startsWith("/") || url.startsWith("//") || (BASE && (url === BASE || url.startsWith(`${BASE}/`)))) return url;
  return BASE + cdnUrl(url);
}

export function fixHtml(html: string): string {
  return html
    .replace(/(\s(?:href|src|action|poster|data-[\w-]+)=)(["'])(\/[^"']*)\2/g, (_m, attr, q, url) => `${attr}${q}${withBase(url)}${q}`)
    .replace(/(\ssrcset=)(["'])([^"']*)\2/g, (_m, attr, q, set: string) =>
      `${attr}${q}${set.replace(/(^|,\s*)(\/[^\s,]+)/g, (_x, sep, url) => sep + withBase(url))}${q}`,
    )
    .replace(/url\((["']?)(\/[^)"']+)\1\)/g, (_m, q, url) => `url(${q}${withBase(url)}${q})`)
    .replace(new RegExp(`action="${BASE}/search"`, "g"), `action="${BASE}/search/"`);
}
