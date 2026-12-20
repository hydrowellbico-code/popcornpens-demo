import type { Metadata } from "next";
import { RawHtml } from "@/components/RawHtml";
import { isTemplateKey, pageFor, renderPage } from "@/lib/render";
import { pages } from "@/lib/pages";
import { fixHtml, withBase } from "@/lib/static";

export const dynamicParams = false;

/** One static page per captured storefront page ("products__popcorn-pens" -> /products/popcorn-pens/). */
export function generateStaticParams() {
  return Object.keys(pages)
    .filter((key) => !isTemplateKey(key) && key !== "404")
    .map((key) => ({ slug: key === "index" ? [] : key.split("__") }))
    // Next.js reserves /404: the captured theme 404 is exported here and copied to out/404.html after the build.
    .concat({ slug: ["page-not-found"] });
}

const pathOf = (slug?: string[]) => `/${(slug ?? []).join("/")}`;

export async function generateMetadata({ params }: PageProps<"/[[...slug]]">): Promise<Metadata> {
  const r = renderPage(pathOf((await params).slug));
  return { title: { absolute: r.title }, description: r.description };
}

/** Every storefront URL: the captured page body (theme markup + store.js / landing.js) and its head styles. */
export default async function StorePage({ params }: PageProps<"/[[...slug]]">) {
  const path = pathOf((await params).slug);
  const page = pageFor(path);
  const { class: className = "", ...bodyAttrs } = page.body ?? {};
  const bodyScript = `document.body.className=${JSON.stringify(className)};${Object.entries(bodyAttrs)
    .map(([k, v]) => `document.body.setAttribute(${JSON.stringify(k)},${JSON.stringify(v)});`)
    .join("")}`;
  return (
    <>
      {page.stylesheets.map((href) => (
        <link key={href} rel="stylesheet" href={withBase(href)} precedence="theme" />
      ))}
      {page.styles ? (
        <style href={`page-styles-${path}`} precedence="theme">
          {fixHtml(page.styles.replace(/<\/?style[^>]*>/g, ""))}
        </style>
      ) : null}
      <script dangerouslySetInnerHTML={{ __html: bodyScript }} />
      <RawHtml className="pp-page" html={fixHtml(renderPage(path).html)} />
    </>
  );
}
