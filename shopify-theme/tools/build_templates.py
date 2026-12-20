"""Writes templates/*.json and config/settings_data.json of the PopcornPens theme with the live store's content
(texts read from reference/html captures). Usage: python -I shopify-theme/tools/build_templates.py"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def drop_empty(node):
    """Empty text values make Shopify drop a template on upload: leave those settings unset instead."""
    if isinstance(node, dict):
        return {k: drop_empty(v) for k, v in node.items() if v != ""}
    if isinstance(node, list):
        return [drop_empty(v) for v in node]
    return node


def write(rel, data):
    data = drop_empty(data)
    path = os.path.join(ROOT, *rel.split("/"))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(data, fh, indent=2, ensure_ascii=False)
        fh.write("\n")


def blocks(prefix, items):
    """[(type, settings)] -> (blocks dict, block_order list)"""
    out, order = {}, []
    for i, (btype, settings) in enumerate(items, 1):
        key = f"{prefix}_{i}"
        out[key] = {"type": btype, "settings": settings}
        order.append(key)
    return out, order


def section(stype, settings=None, items=None, prefix="b"):
    s = {"type": stype, "settings": settings or {}}
    if items:
        s["blocks"], s["block_order"] = blocks(prefix, items)
    return s


P = lambda t: f"<p>{t}</p>"

BUY = section("main-product", {
    "eyebrow": "Christmas gift for little artists",
    "badge": "Christmas sale on now",
    "tagline": "Draw it. Heat it. Watch it puff into 3D art.",
    "bundles_heading": "Choose your bundle",
    "after_add": "cart",
    "notes": P("Hair dryer and paper are not included. Delivery dates are estimates, so order early for Christmas."),
    "sticky_bar": True,
}, [
    ("chip", {"icon": "palette", "text": "12 bright colors"}),
    ("chip", {"icon": "flame", "text": "Just add heat"}),
    ("chip", {"icon": "star", "text": "Real 3D puff effect"}),
    ("chip", {"icon": "gift", "text": "Gift-ready box"}),
    ("bundle", {"quantity": 1, "label": "1 Pack", "note": "12 puff pens", "tag": "", "discount_code": ""}),
    ("bundle", {"quantity": 2, "label": "2 Packs", "note": "One to gift, one to keep", "tag": "Most popular", "discount_code": ""}),
    ("bundle", {"quantity": 3, "label": "3 Packs", "note": "Stocking fillers sorted", "tag": "Best value", "discount_code": ""}),
    ("trust", {"icon": "truck", "text": "Tracked shipping"}),
    ("trust", {"icon": "lock", "text": "Secure checkout"}),
    ("trust", {"icon": "card", "text": "Major cards accepted"}),
])

DETAILS = section("details", {"heading": "The details", "anchor": ""}, [
    ("item", {"title": "What's included", "open": True, "content": P("12 puff pens in 12 colors: red, orange, yellow, light green, green, light blue, blue, purple, pink, brown, black and white. Paper and hair dryer are not included.")}),
    ("item", {"title": "How it works", "open": False, "content": P("Draw and color as usual. While the ink is still wet and glossy, a grown-up passes a regular hair dryer over the picture. In seconds the ink rises into soft, bumpy 3D art.")}),
    ("item", {"title": "Tips for the best puff", "open": False, "content": P("Lay the color on thick, keep the hair dryer moving a few inches above the paper, and let the art cool for a moment before little fingers squish it.")}),
    ("item", {"title": "Shipping and delivery", "open": False, "content": P("You get a tracking link by email as soon as your order ships. Delivery dates are estimates, so order early for Christmas.")}),
    ("item", {"title": "Our promise", "open": False, "content": P("If your order arrives damaged, faulty or incorrect, email us and we will put it right. See the refund policy for full details.")}),
])

STEPS = [
    ("step", {"icon": "palette", "title": "1. Draw", "text": "Color in any picture with the 12 pens. Thick, juicy lines puff the most."}),
    ("step", {"icon": "flame", "title": "2. Heat", "text": "A grown-up waves a hair dryer over the wet ink for a few seconds."}),
    ("step", {"icon": "star", "title": "3. Puff", "text": "The colors rise into soft 3D art you can see, touch and hang on the tree."}),
]

COMPARE = section("compare", {"heading": "Not your ordinary markers", "us_label": "", "them_label": "Regular markers"}, [
    ("row", {"feature": "Puffs into 3D art", "us": True, "them": False}),
    ("row", {"feature": "Soft raised texture kids can feel", "us": True, "them": False}),
    ("row", {"feature": "Just add heat from a hair dryer", "us": True, "them": False}),
    ("row", {"feature": "Bright color on paper", "us": True, "them": True}),
])

DEAL = section("deal", {
    "kicker": "Christmas deal",
    "heading": "Bundle up and save for the whole crew",
    "text": "Grab a pack for every stocking. Choose one, two or three packs and tick Christmas off the list.",
    "button_label": "Shop the Christmas sale",
    "button_link": "#buy",
})

FAQ = section("faq", {"heading": "Questions, answered"}, [
    ("question", {"question": "How do the pens work?", "answer": P("Draw with the pens, then warm the wet ink with a regular hair dryer. The heat makes the ink puff up into raised 3D art within seconds.")}),
    ("question", {"question": "Is a hair dryer included?", "answer": P("No. Any regular household hair dryer works. The heat step is a job for a grown-up.")}),
    ("question", {"question": "What comes in the box?", "answer": P("12 puff pens in 12 different colors. Paper is not included, so grab any plain paper or card.")}),
    ("question", {"question": "Is it a good Christmas gift?", "answer": P("Yes. It comes in a gift-ready box, it is screen-free, and the first puff gets a reaction every time. Bundles of two and three make easy stocking fillers.")}),
    ("question", {"question": "When will my order arrive?", "answer": P("You get tracking by email once it ships. Delivery dates are estimates, so order early if it is for Christmas.")}),
])

NEWS = section("newsletter", {"heading": "Get new colors and deals first", "text": "Occasional emails. Unsubscribe any time.", "success": ""})

STORY_TEXT = ("Made for kids who love to draw", P("Every picture gets a second act. They draw it, you warm it, and the colors rise off the page into soft, squishy 3D art they cannot stop touching."))
STORY2_TEXT = ("A screen-free gift they'll love", P("No batteries, no apps, no noise. Just pens, paper and the little gasp when the picture puffs up for the first time."))

ORDER = ["main", "details", "story", "features", "story2", "compare", "deal", "reviews", "faq", "newsletter"]


def page_sections(home):
    """Home: the product picked in settings + the section images uploaded to Files. Product page: no section images,
    so story / steps show the product's own photos (2nd and 4th) and story2 the 3rd, like the live product page."""
    buy = json.loads(json.dumps(BUY))
    if home:
        buy["settings"]["product"] = "popcorn-pens"
    img = (lambda f: {"image": f"shopify://shop_images/{f}"}) if home else (lambda f: {})
    return {
        "main": buy,
        "details": DETAILS,
        "story": section("story", {"heading": STORY_TEXT[0], "text": STORY_TEXT[1], "style": "accent", "flip": False, "product_image": 2,
                                   **img("Bright-lifestyle-photo-three-kids-ages_2.png")}),
        "features": section("features", {"heading": "Three steps to puffy art", "product_image": 4,
                                         **img("Studio-e-commerce-product-photo-THREE-o_1.png")}, STEPS),
        "story2": section("story", {"heading": STORY2_TEXT[0], "text": STORY2_TEXT[1], "style": "secondary", "flip": True, "product_image": 3,
                                    **img("Bright-lifestyle-photo-a-smiling-mom-in_2.png")}),
        "compare": COMPARE,
        "deal": DEAL,
        "reviews": {"type": "reviews", "settings": {}},
        "faq": FAQ,
        "newsletter": NEWS,
    }


# Previous PopcornPens layout, kept as alternate templates (product.classic / page.home-classic are not used by default)
write("templates/product.classic.json", {"sections": page_sections(False), "order": ORDER})

# Landing layout (section structure of the DoodlePuff product page, PopcornPens look and photos)
B = lambda t: t
LANDING_MAIN = section("lp-main", {
    "rating_text": "Loved by little artists",
    "subtitle": "Kids draw anything they imagine, then one pass with a regular hair dryer turns their flat drawing into soft, raised <b>3D art they can touch</b>.",
    "bundles_heading": "BUNDLE & SAVE",
    "button_label": "👉 Get Yours Now",
    "pay_text": "Visa · Mastercard · Amex · Apple Pay · Google Pay · Shop Pay",
    "sticky_bar": True,
    "sticky_label": "Get Yours Now",
}, [
    ("bullet", {"text": "12 bright colors in one set"}),
    ("bullet", {"text": "Just add heat: any home hair dryer works"}),
    ("bullet", {"text": "Non-toxic, washable ink"}),
    ("bullet", {"text": "A screen-free gift they'll actually play with"}),
    ("bundle", {"quantity": 1, "label": "1 Art Kit", "show_save": False}),
    ("bundle", {"quantity": 2, "label": "2 Art Kits", "tag": "🔥 MOST POPULAR", "show_save": True}),
    ("bundle", {"quantity": 3, "label": "3 Art Kits", "show_save": False}),
    ("addon", {"product": "shipping-protection", "icon": "📦", "title": "+ Shipping protection", "text": "Covers lost, stolen or damaged packages"}),
    ("addon", {"product": "priority-shipping", "icon": "🚚", "title": "+ Priority shipping", "text": "Your order is packed and shipped first"}),
    ("trust", {"icon": "🚚", "text": "Free Shipping"}),
    ("trust", {"icon": "🛡️", "text": "90-Day Guarantee"}),
    ("trust", {"icon": "🔒", "text": "Secure Checkout"}),
    ("tab", {"title": "🎨 What's Included", "open": True, "content": P("12 Popcorn Pens in 12 bright colors: red, orange, yellow, light green, green, light blue, blue, purple, pink, brown, black and white. Hair dryer and paper not included.")}),
    ("tab", {"title": "✨ How It Works", "open": False, "content": "<ol><li><b>Draw</b> on paper or card, squeezing gently for ink flow.</li><li>Wait a few minutes, then <b>heat</b> with any home hair dryer.</li><li><b>Puff!</b> The ink rises into a bumpy popcorn texture in about a minute.</li></ol>"}),
    ("tab", {"title": "🧼 Safe and Washable", "open": False, "content": P("Non-toxic, washable ink that comes off little hands with soap and water. Ages 3+ with adult supervision for the heating step.")}),
    ("tab", {"title": "📦 Shipping and Delivery", "open": False, "content": P("Free shipping on every order. Orders are processed in 1-5 business days and delivered in about 8-14 business days. You'll get a tracking number by email.")}),
    ("tab", {"title": "🛡️ 90-Day Guarantee", "open": False, "content": P("If your little artist doesn't love it, contact us within 90 days and we'll make it right with a refund.")}),
])


def landing(home):
    main = json.loads(json.dumps(LANDING_MAIN))
    if home:
        main["settings"]["product"] = "popcorn-pens"
    return {
        "layout": "landing",
        "sections": {
            "bar": section("lp-bar", {}, [("message", {"text": t}) for t in [
                "🎄 CHRISTMAS SALE: 33% OFF", "🚚 FREE SHIPPING ON EVERY ORDER", "🛡️ 90-DAY MONEY-BACK GUARANTEE", "🎨 SCREEN-FREE FUN FOR KIDS"]]),
            "header": section("lp-header", {"logo": "shopify://shop_images/Popcorn_Pens_Santa_Logo_1.png", "logo_height": 48, "contact_label": "Contact", "contact_link": "/pages/contact"}),
            "main": main,
            "steps": section("lp-steps", {"heading": "Draw. Heat. PUFF!", "lead": "Three simple steps and their drawing comes to life.", "tinted": True}, [
                ("step", {"title": "Draw", "text": "Draw anything on paper: rainbows, hearts, names, dinosaurs."}),
                ("step", {"title": "Heat", "text": "Wave a regular hair dryer over the drawing for about a minute."}),
                ("step", {"title": "Puff!", "text": "Watch the ink rise into soft, bumpy 3D art they can touch."}),
            ]),
            "split": section("lp-split", {"image": "shopify://shop_images/Bright-lifestyle-photo-three-kids-ages_2.png", "heading": "Made for kids who love to draw", "flip": False, "tinted": False,
                                          "text": P("Regular coloring gets boring fast. Popcorn Pens give every drawing a \"wow\" moment: the colors swell up into a soft, squishy popcorn texture kids can't stop touching. It turns a rainy afternoon into their favorite activity.")}),
            "split2": section("lp-split", {"image": "shopify://shop_images/Bright-lifestyle-photo-a-smiling-mom-in_2.png", "heading": "A screen-free gift they'll love", "flip": True, "tinted": True,
                                           "text": P("Looking for something besides another tablet game? Popcorn Pens keep kids creating for hours, fit perfectly in a stocking, and work for birthdays, holidays and rainy days at home. Perfect for siblings, cousins and classmates too.")}),
            "compare": section("lp-compare", {"heading": "Popcorn Pens vs. Regular Markers", "lead": "Regular markers stay flat. Popcorn Pens drawings puff up into raised 3D art.",
                                              "us_label": "Popcorn Pens", "them_label": "Others"}, [
                ("row", {"feature": "Puffs up into real 3D art", "us": True, "them": False}),
                ("row", {"feature": "Soft raised texture you can feel", "us": True, "them": False}),
                ("row", {"feature": "Just add heat", "us": True, "them": False}),
                ("row", {"feature": "12 bright colors", "us": True, "them": True}),
            ]),
            "guarantee": section("lp-marquee", {"text": "🛡️ 90-Day Money-Back Guarantee"}),
            "faq": section("lp-faq", {"heading": "Common Questions"}, [("question", {"question": q, "answer": P(a)}) for q, a in [
                ("How do Popcorn Pens work?", "Kids draw on paper like with any marker. Then you wave a hair dryer over the drawing and the special ink puffs up into a raised 3D texture."),
                ("Is a hair dryer included?", "No, any regular home hair dryer works. Hold it close at an angle and keep it moving over the whole drawing."),
                ("Is it safe and washable?", "Yes, the ink is non-toxic and washes off hands with soap and water. An adult should handle the hair dryer for younger kids."),
                ("What surfaces does it work on?", "It works best on paper and card: drawing paper, coloring pages, greeting cards and journals."),
                ("How long does shipping take?", "Shipping is free. Orders are processed in 1-5 business days and delivered in about 8-14 business days, with tracking."),
                ("Does it make a good gift?", "It's one of our favorite gifts for kids ages 3+: screen-free, creative, and fun for siblings to share."),
            ]]),
            "footer": section("lp-footer", {"contact_label": "Contact", "contact_link": "/pages/contact"}),
        },
        "order": ["bar", "header", "main", "steps", "split", "split2", "compare", "guarantee", "faq", "footer"],
    }


write("templates/index.json", landing(True))
write("templates/product.json", landing(False))
for name, stype in [("cart", "main-cart"), ("collection", "main-collection"), ("list-collections", "main-list-collections"),
                    ("search", "main-search"), ("page", "main-page"), ("blog", "main-blog"), ("article", "main-article"),
                    ("404", "main-404")]:
    write(f"templates/{name}.json", {"sections": {"main": {"type": stype, "settings": {}}}, "order": ["main"]})

ticker = [("message", {"text": t}) for t in ["Christmas sale on now", "The gift that puffs", "Tracked delivery", "Secure checkout"]]
write("config/settings_data.json", {
    "current": {
        "color_red": "#c8102e",
        "color_red_dark": "#9d0d24",
        "color_cream": "#fff8f1",
        "color_green": "#136f4a",
        "sections": {
            "announcement": section("announcement", {"countdown_label": "Christmas sale ends in", "countdown_end": "2026-12-15T23:59:59-05:00"}, ticker),
            "header": section("header", {"logo": "shopify://shop_images/Popcorn_Pens_Santa_Logo_1.png", "logo_height": 48, "menu": "main-menu"}),
            "lp-cart-drawer": section("lp-cart-drawer", {"heading": "Your cart 🛒", "ship_text": "🚚 Free shipping on your order", "note": "🛡️ 90-day money-back guarantee · Secure checkout",
                                                         "min_total": 30, "min_text": "Add a Popcorn Pens kit to check out.", "checkout_label": "Checkout 🔒", "empty_text": "Your cart is empty"}),
            "footer": section("footer", {"tagline": "Puffy 3D art for little artists."},
                              [("menu", {"heading": "Explore", "menu": "main-menu"}), ("menu", {"heading": "Your order", "menu": "footer"})]),
        },
    },
    "presets": {"Default": {"color_red": "#c8102e", "color_red_dark": "#9d0d24", "color_cream": "#fff8f1", "color_green": "#136f4a"}},
})
print("templates + settings_data written")
