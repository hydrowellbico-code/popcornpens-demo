import "server-only";
import data from "../../reference/products.json";
import addons from "@/data/addons.json";

/** Catalog from the store's /products.json (one product: Popcorn Pens) + the two add-on products of the landing page
 * buy box (shipping protection, priority shipping: src/data/addons.json, to create on Shopify from shopify-files/). */
type RawVariant = { id: number; title: string; price: string; compare_at_price: string | null; available: boolean; sku: string | null; requires_shipping: boolean; option1: string | null; option2: string | null; option3: string | null; featured_image: { src: string } | null };
type RawProduct = { id: number; title: string; handle: string; body_html: string; vendor: string; product_type: string; tags: string[]; options: { name: string; values: string[] }[]; variants: RawVariant[]; images: { src: string; width: number; height: number; alt: string | null }[] };

export type Product = RawProduct;
export type Variant = RawVariant;

export const products = (data as unknown as { products: RawProduct[] }).products;
export const addonProducts = (addons as unknown as { products: RawProduct[] }).products;

/** cdn.shopify.com/s/files/1/0804/7404/6595/files/X.png?v=.. -> /cdn/shop/files/X.png (local copy in public/). */
export function localImage(src: string): string {
  const m = src.match(/\/s\/files\/(?:\d+\/)+(files|products)\/([^?]+)/);
  return m ? `/cdn/shop/${m[1]}/${m[2]}` : src;
}

const byVariant = new Map<number, { product: Product; variant: Variant }>();
for (const product of [...products, ...addonProducts]) for (const variant of product.variants) byVariant.set(variant.id, { product, variant });

export const findVariant = (id: number) => byVariant.get(id) ?? null;
export const getProduct = (handle: string) => products.find((p) => p.handle === handle) ?? null;
export const cents = (price: string | null) => (price == null ? null : Math.round(parseFloat(price) * 100));
