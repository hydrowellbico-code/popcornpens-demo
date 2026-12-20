"""Render the theme's pages with python-liquid (Shopify objects / filters mocked from the captured catalog) and diff
their visible text + image file names against the live captures (reference/html).
Usage: python -I shopify-theme/tools/render_check.py"""
import difflib
import html as htmllib
import json
import os
import re

from liquid import DictLoader, Environment

THEME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJ = os.path.dirname(THEME)
REF = os.path.join(PROJ, "reference")


def read(rel):
    return open(os.path.join(THEME, *rel.split("/")), encoding="utf-8").read()


def prep(src):
    """Shopify-only tags -> plain Liquid/HTML python-liquid understands."""
    src = re.sub(r"{%-?\s*schema\s*-?%}[\s\S]*?{%-?\s*endschema\s*-?%}", "", src)
    src = re.sub(r"{%-?\s*form 'product', p, id: '(\w+)'\s*-?%}",
                 r'<form method="post" action="/cart/add" id="\1" accept-charset="UTF-8" class="shopify-product-form" enctype="multipart/form-data">'
                 r'<input type="hidden" name="form_type" value="product" /><input type="hidden" name="utf8" value="✓" />', src)
    src = re.sub(r"{%-?\s*form 'product'[^%]*-?%}", '<form method="post" action="/cart/add" class="buyform">', src)
    src = re.sub(r"{%-?\s*form 'customer'[^%]*-?%}", '<form method="post" action="/contact#newsletter-form" id="newsletter-form" class="contact-form">', src)
    src = re.sub(r"{%-?\s*endform\s*-?%}", "</form>", src)
    src = re.sub(r"{%-?\s*(?:end)?paginate[^%]*-?%}", "", src)
    return src


class Img(dict):
    def __init__(self, src, alt=""):
        super().__init__(src=src, alt=alt, aspect_ratio=1.0, width=2048, height=2048)

    def __str__(self):
        return self["src"]


def image_url(img, width=None, height=None, crop=None):
    src = img["src"] if isinstance(img, dict) else str(img)
    name = src.split("/")[-1].split("?")[0]
    return f"//cdn/shop/files/{name}?width={width}"


def money(cents):
    return "${:,.2f}".format((cents or 0) / 100)


def loader_files():
    files = {}
    for folder in ("sections", "snippets"):
        for f in os.listdir(os.path.join(THEME, folder)):
            files[f"{folder}/{f}" if folder == "sections" else f[:-7]] = prep(read(f"{folder}/{f}"))
    return files


env = Environment(loader=DictLoader(loader_files()))
env.filters["image_url"] = image_url
env.filters["money"] = money
env.filters["money_without_trailing_zeros"] = lambda c: money(c)[:-3] if (c or 0) % 100 == 0 else money(c)
env.filters["placeholder_svg_tag"] = lambda name: f"<svg data-placeholder='{name}'></svg>"
env.filters["handle"] = lambda s: re.sub(r"[^a-z0-9]+", "-", str(s).lower()).strip("-")
env.filters["json"] = json.dumps

catalog = json.load(open(os.path.join(REF, "products.json"), encoding="utf-8"))["products"][0]
images = [Img(i["src"], "") for i in catalog["images"]]
v = catalog["variants"][0]
variant = {"id": v["id"], "price": round(float(v["price"]) * 100), "compare_at_price": round(float(v["compare_at_price"]) * 100), "available": True}
PRODUCT = {
    "id": catalog["id"], "title": catalog["title"], "handle": catalog["handle"], "url": f"/products/{catalog['handle']}",
    "images": images, "featured_image": images[0], "featured_media": images[0], "price": variant["price"],
    "selected_or_first_available_variant": variant, "has_only_default_variant": True,
}
SETTINGS = json.load(open(os.path.join(THEME, "config", "settings_data.json"), encoding="utf-8"))["current"]
MENUS = {
    "main-menu": {"links": [{"title": "Home", "url": "/", "current": True}, {"title": "Catalog", "url": "/collections/all", "current": False},
                            {"title": "Contact", "url": "/pages/contact", "current": False}]},
    "footer": {"links": [{"title": "Search", "url": "/search", "current": False}]},
}


ADDONS = {}
for ap in json.load(open(os.path.join(PROJ, "src", "data", "addons.json"), encoding="utf-8"))["products"]:
    av = ap["variants"][0]
    ADDONS[ap["handle"]] = {"title": ap["title"], "handle": ap["handle"], "images": [],
                            "selected_or_first_available_variant": {"id": av["id"], "price": round(float(av["price"]) * 100), "available": True}}


def resolve(value):
    if value in ADDONS:
        return ADDONS[value]
    if isinstance(value, str) and value.startswith("shopify://shop_images/"):
        return Img(value.split("/")[-1])
    if value in MENUS:
        return MENUS[value]
    if value == "popcorn-pens":
        return PRODUCT
    return value


def section_obj(data, sid):
    settings = {k: resolve(x) for k, x in data.get("settings", {}).items()}
    blocks = []
    for key in data.get("block_order", []):
        b = data["blocks"][key]
        blocks.append({"type": b["type"], "settings": {k: resolve(x) for k, x in b["settings"].items()}, "shopify_attributes": ""})
    return {"id": sid, "settings": settings, "blocks": blocks}


def schema_defaults(stype):
    m = re.search(r"{%\s*schema\s*%}([\s\S]*?){%\s*endschema\s*%}", read(f"sections/{stype}.liquid"))
    return {s["id"]: s["default"] for s in json.loads(m.group(1)).get("settings", []) if "default" in s}


def render_section(stype, data, sid, ctx):
    data = {**data, "settings": {**schema_defaults(stype), **data.get("settings", {})}}
    tpl = env.get_template(f"sections/{stype}.liquid")
    inner = tpl.render(section=section_obj(data, sid), settings=SETTINGS, **ctx)
    return f'<div id="shopify-section-{sid}" class="shopify-section">{inner}</div>'


def render_template(name, ctx):
    t = json.loads(read(f"templates/{name}.json"))
    return "".join(render_section(t["sections"][k]["type"], t["sections"][k], f"template--x__{k}", ctx) for k in t["order"])


def tokens(html):
    html = re.sub(r"<(script|style)[\s\S]*?</\1>", " ", html)
    html = re.sub(r"<svg[\s\S]*?</svg>", " ", html)
    imgs = [m.split("/")[-1].split("?")[0] for m in re.findall(r'<img[^>]+src="([^"]+)"', html)]
    text = htmllib.unescape(re.sub(r"<[^>]+>", " ", html))
    return text.split() + ["IMG:" + i for i in imgs]


def main_of(path):
    h = open(os.path.join(REF, "html", path), encoding="utf-8").read()
    return re.search(r'<main id="main">([\s\S]*?)</main>', h).group(1)


def compare(label, live, mine):
    a, b = tokens(live), tokens(mine)
    diff = [d for d in difflib.unified_diff(a, b, lineterm="", n=0) if not d.startswith(("---", "+++", "@@"))]
    print(f"{label}: {'IDENTICAL' if not diff else str(len(diff)) + ' token diffs'} ({len(a)} live tokens)")
    for d in diff[:30]:
        print("   ", d)


def part(path, rx):
    h = open(os.path.join(REF, "html", path), encoding="utf-8").read()
    return re.search(rx, h).group(0)


base = {"product": None, "shop": {"name": "PopcornPens USA", "policies": [{"title": "Privacy policy", "url": "/policies/privacy-policy"}]},
        "routes": {"root_url": "/", "cart_url": "/cart", "search_url": "/search"}, "cart": {"item_count": 0, "items": []},
        "collections": {"all": {"products": [PRODUCT]}}}


if __name__ == "__main__":
    # index / product now use the landing layout (scripts/build_landing.py); the previous layout lives on as product.classic
    compare("product (classic)", main_of("products__popcorn-pens.html"), render_template("product.classic", {**base, "product": PRODUCT}))
    for g, rx in [("announcement", r'<div id="shopify-section-announcement"[\s\S]*?</div>\s*</div>'), ("header", r"<header[\s\S]*?</header>"), ("footer", r"<footer[\s\S]*?</footer>")]:
        compare(g, part("index.html", rx), render_section(g, SETTINGS["sections"][g], g, base))
    cart = {"item_count": 2, "total_price": 7998, "items": [{"image": images[0], "url": "/products/popcorn-pens?variant=68811041276035", "product": PRODUCT,
            "quantity": 2, "final_line_price": 7998, "url_to_remove": "/cart/change?id=x&quantity=0", "variant": {"title": "Default Title"}}]}
    compare("cart (filled)", main_of("cart_filled.html"), render_section("main-cart", {}, "main", {**base, "cart": cart}))
    compare("cart (empty)", main_of("cart.html"), render_section("main-cart", {}, "main", base))
    compare("collection all", main_of("collections__all.html"), render_section("main-collection", {}, "main", {**base, "collection": {"title": "Products", "products": [PRODUCT]}}))
    compare("search pen", main_of("search__q_q-pen.html"), render_section("main-search", {}, "main", {**base, "search": {"performed": True, "terms": "pen", "results": [{**PRODUCT, "object_type": "product"}]}}))
    compare("search none", main_of("search__q_q-zzzz.html"), render_section("main-search", {}, "main", {**base, "search": {"performed": True, "terms": "zzzz", "results": []}}))
    compare("404", main_of("404.html"), render_section("main-404", {}, "main", base))
    compare("contact page", main_of("pages__contact.html"), render_section("main-page", {}, "main", {**base, "page": {"title": "Contact", "content": ""}}))
