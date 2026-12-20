import { addonProducts, cents, localImage, products } from "@/lib/catalog";
import { pages } from "@/lib/pages";
import { fixHtml, withBase } from "@/lib/static";

// Exported as out/demo-data.json: catalogue + captured cart/search states for the demo shim (src/demo/shim.js).
export const dynamic = "force-static";

const slim = (addon: boolean) => (p: (typeof products)[number]) => ({
  id: p.id,
  title: p.title,
  handle: p.handle,
  addon,
  body_html: p.body_html,
  vendor: p.vendor,
  product_type: p.product_type,
  tags: p.tags ?? [],
  options: p.options,
  images: p.images.map((i) => ({ src: withBase(localImage(i.src)), width: i.width, height: i.height, alt: i.alt })),
  variants: p.variants.map((v) => ({
    id: v.id,
    title: v.title,
    price: cents(v.price),
    compare_at_price: cents(v.compare_at_price),
    available: v.available,
    sku: v.sku,
    requires_shipping: v.requires_shipping,
    option1: v.option1,
    option2: v.option2,
    option3: v.option3,
    featured_image: v.featured_image ? withBase(localImage(v.featured_image.src)) : null,
  })),
});

export function GET() {
  return Response.json({
    products: [...products.map(slim(false)), ...addonProducts.map(slim(true))],
    templates: {
      cart_filled: fixHtml(pages.cart_filled.html),
      search_results: fixHtml(pages["search__q_q-pen"].html),
      search_empty: fixHtml(pages["search__q_q-zzzz"].html),
    },
  });
}
