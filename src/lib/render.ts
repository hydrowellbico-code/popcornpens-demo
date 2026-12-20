import "server-only";
import { findPage, pageKeyForPath, pages, type CapturedPage } from "@/lib/pages";

/**
 * Static export: every page is rendered as captured, with an empty cart. The visitor-dependent parts (cart page
 * lines, search results, header cart count) are rebuilt in the browser by the demo shim (src/demo/shim.js) from
 * the markup the live theme printed in those states (cart_filled, search__q_q-pen, search__q_q-zzzz).
 * Unknown URLs get the captured 404 page (out/404.html).
 */
export const NOT_FOUND_KEY = "404";

/** Captured states that are templates for the shim, not pages of their own. */
export const isTemplateKey = (key: string) => key === "cart_filled" || key.startsWith("search__q_");

const decode = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

export function pageFor(path: string): CapturedPage {
  const key = pageKeyForPath(path);
  return (!isTemplateKey(key) && findPage(key)) || pages[NOT_FOUND_KEY];
}

export function renderPage(path: string) {
  const page = pageFor(path);
  return {
    title: decode(page.title),
    description: page.meta.description ? decode(page.meta.description) : undefined,
    html: page.html,
  };
}
