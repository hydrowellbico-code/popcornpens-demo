import "server-only";
import pagesData from "@/data/pages.json";

/** One captured storefront page (scripts/prepare.py). */
export type CapturedPage = {
  title: string;
  meta: Record<string, string>;
  stylesheets: string[];
  styles: string;
  body: Record<string, string>;
  html: string;
};

export const pages = pagesData as unknown as Record<string, CapturedPage>;

/** URL path -> key of the captured page ("/products/popcorn-pens" -> "products__popcorn-pens"). */
export function pageKeyForPath(path: string): string {
  let segs: string[];
  try {
    segs = path.split("/").filter(Boolean).map(decodeURIComponent);
  } catch {
    segs = path.split("/").filter(Boolean);
  }
  if (segs.length === 0) return "index";
  // /collections/<c>/products/<p> renders the product page, like Shopify
  if (segs[0] === "collections" && segs[2] === "products" && segs[3]) return `products__${segs[3]}`;
  return segs.join("__");
}

export function findPage(key: string): CapturedPage | null {
  return pages[key] ?? null;
}
