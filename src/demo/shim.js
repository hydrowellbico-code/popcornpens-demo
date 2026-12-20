/*
 * Portfolio demo shim (GitHub Pages, static hosting).
 * The original theme scripts (store.js / landing.js) talk to Shopify's AJAX endpoints (/cart.js, /cart/add.js,
 * /cart/change.js, /products/<handle>.js). There is no server here, so this file answers them in the browser from a
 * localStorage cart and the exported catalogue (demo-data.json), and rebuilds the visitor-dependent parts of the
 * captured pages: cart page lines, search results and the header cart count. Checkout and forms are disabled.
 */
(function () {
  "use strict";
  var BASE = "__BASE__";
  var KEY = "pp_demo_cart";
  var nativeFetch = window.fetch ? window.fetch.bind(window) : null;
  var dataPromise = null;

  window.Shopify = window.Shopify || {};
  window.Shopify.routes = { root: BASE + "/" };

  function data() {
    if (!dataPromise) dataPromise = nativeFetch(BASE + "/demo-data.json").then(function (r) { return r.json(); });
    return dataPromise;
  }
  function localPath(pathname) {
    var p = pathname;
    if (BASE && (p === BASE || p.indexOf(BASE + "/") === 0)) p = p.slice(BASE.length);
    return p.length > 1 ? p.replace(/\/$/, "") : "/";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (x) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[x];
    });
  }
  function money(c) {
    return "$" + (c / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function notice(text) {
    window.alert(text);
  }
  function paymentDisabled() {
    notice("Portfolio demo: checkout disabled.");
  }

  /* ---------- cart state ---------- */
  function load() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (c && Array.isArray(c.lines)) return c;
    } catch (e) {}
    return { note: "", attributes: {}, lines: [] };
  }
  function save(c) {
    try {
      localStorage.setItem(KEY, JSON.stringify(c));
    } catch (e) {}
  }
  function uid() {
    return Math.random().toString(16).slice(2, 14);
  }
  function findVariant(d, id) {
    for (var i = 0; i < d.products.length; i++) {
      var p = d.products[i];
      for (var j = 0; j < p.variants.length; j++) if (p.variants[j].id === Number(id)) return { product: p, variant: p.variants[j] };
    }
    return null;
  }
  function lineKey(l) {
    return l.variantId + ":" + l.uid;
  }
  function clean(d, c) {
    c.lines = c.lines.filter(function (l) { return l.qty > 0 && findVariant(d, l.variantId); });
    return c;
  }
  function addLine(c, variantId, qty, properties) {
    var props = JSON.stringify(properties || {});
    for (var i = 0; i < c.lines.length; i++) {
      if (c.lines[i].variantId === variantId && JSON.stringify(c.lines[i].properties || {}) === props) {
        c.lines[i].qty += qty;
        return c.lines[i];
      }
    }
    var line = { uid: uid(), variantId: variantId, qty: qty, properties: properties || {} };
    c.lines.unshift(line);
    return line;
  }
  function findLine(c, ref) {
    if (ref.line) return c.lines[ref.line - 1];
    if (ref.id == null) return undefined;
    var id = String(ref.id);
    for (var i = 0; i < c.lines.length; i++) {
      if (id.indexOf(":") > -1 ? lineKey(c.lines[i]) === id : String(c.lines[i].variantId) === id) return c.lines[i];
    }
    return undefined;
  }
  function setQty(c, ref, q) {
    var l = findLine(c, ref);
    if (!l) return false;
    l.qty = Math.max(0, q);
    c.lines = c.lines.filter(function (x) { return x.qty > 0; });
    return true;
  }
  function itemJson(d, l) {
    var f = findVariant(d, l.variantId), p = f.product, v = f.variant;
    var price = v.price || 0;
    var image = null;
    for (var i = 0; i < p.images.length; i++) if (p.images[i].src === v.featured_image) image = p.images[i];
    image = image || p.images[0] || null;
    var defaultOnly = p.variants.length === 1 && v.title === "Default Title";
    return {
      id: v.id, variant_id: v.id, key: lineKey(l), properties: l.properties || {}, quantity: l.qty,
      title: defaultOnly ? p.title : p.title + " - " + v.title,
      price: price, original_price: price, discounted_price: price, final_price: price,
      line_price: price * l.qty, original_line_price: price * l.qty, final_line_price: price * l.qty,
      total_discount: 0, discounts: [], sku: v.sku || "", grams: 0, vendor: p.vendor, taxable: true,
      product_id: p.id, product_has_only_default_variant: defaultOnly, gift_card: false,
      url: BASE + "/products/" + p.handle + "?variant=" + v.id,
      featured_image: image ? { aspect_ratio: image.width / image.height, alt: p.title, height: image.height, url: image.src, width: image.width } : null,
      image: image ? image.src : null,
      handle: p.handle, requires_shipping: v.requires_shipping, product_type: p.product_type, product_title: p.title,
      variant_title: defaultOnly ? null : v.title,
      variant_options: [v.option1, v.option2, v.option3].filter(function (o) { return o != null; }),
      line_level_discount_allocations: [], line_level_total_discount: 0, variant_compare_at_price: v.compare_at_price,
      quantity_rule: { min: 1, max: null, increment: 1 }, has_components: false,
    };
  }
  function cartJson(d, c) {
    var items = clean(d, c).lines.map(function (l) { return itemJson(d, l); });
    var total = items.reduce(function (s, i) { return s + i.final_line_price; }, 0);
    return {
      token: "demo", note: c.note, attributes: c.attributes, original_total_price: total, total_price: total,
      total_discount: 0, total_weight: 0, item_count: items.reduce(function (s, i) { return s + i.quantity; }, 0),
      items: items, requires_shipping: items.some(function (i) { return i.requires_shipping; }), currency: "USD",
      items_subtotal_price: total, cart_level_discount_applications: [],
    };
  }
  function count(c) {
    return c.lines.reduce(function (s, l) { return s + l.qty; }, 0);
  }

  /* ---------- fake Shopify AJAX API ---------- */
  function respond(obj, status) {
    return new Response(JSON.stringify(obj), { status: status || 200, headers: { "Content-Type": "application/json" } });
  }
  function error(status, description, message) {
    return respond({ status: status, message: message || "Cart Error", description: description }, status);
  }
  function formToObject(entries) {
    var out = {};
    entries.forEach(function (pair) {
      var parts = pair[0].replace(/\]/g, "").split("["), node = out;
      parts.forEach(function (part, i) {
        var key = part === "" ? String(Object.keys(node).length) : part;
        if (i === parts.length - 1) node[key] = pair[1];
        else node = node[key] = node[key] || {};
      });
    });
    return out;
  }
  function readBody(init, search) {
    var body = formToObject(Array.from(search.entries()));
    var raw = init && init.body;
    if (!raw) return body;
    if (typeof raw === "string") {
      try {
        return Object.assign(body, raw.trim().charAt(0) === "{" ? JSON.parse(raw) : formToObject(Array.from(new URLSearchParams(raw).entries())));
      } catch (e) {
        return body;
      }
    }
    if (raw instanceof FormData || raw instanceof URLSearchParams) return Object.assign(body, formToObject(Array.from(raw.entries())));
    return body;
  }
  function list(v) {
    return Array.isArray(v) ? v : v && typeof v === "object" ? Object.keys(v).map(function (k) { return v[k]; }) : [];
  }
  function int(v, fallback) {
    var n = parseInt(String(v), 10);
    return isFinite(n) ? n : fallback;
  }
  function applyUpdates(d, c, updates) {
    if (!updates || typeof updates !== "object") return;
    var keys = Object.keys(updates);
    if (Array.isArray(updates) || keys.every(function (k) { return /^\d+$/.test(k) && Number(k) < 1000; })) {
      list(updates).forEach(function (q, i) { if (c.lines[i]) c.lines[i].qty = Math.max(0, int(q, c.lines[i].qty)); });
    } else {
      keys.forEach(function (ref) {
        var q = int(updates[ref], 0);
        if (!setQty(c, { id: ref }, q) && q > 0 && findVariant(d, ref)) addLine(c, Number(ref), q, {});
      });
    }
    c.lines = c.lines.filter(function (l) { return l.qty > 0; });
  }
  function cartAction(d, action, body) {
    var c = clean(d, load());
    switch (action) {
      case "add": {
        var requested = body.items ? list(body.items) : body.id != null ? [{ id: body.id, quantity: body.quantity, properties: body.properties }] : [];
        if (!requested.length) return error(400, "Parameter Missing or Invalid: Required parameter missing or invalid: items", "Parameter Missing or Invalid");
        var added = [];
        for (var i = 0; i < requested.length; i++) {
          var f = findVariant(d, int(requested[i].id, -1));
          if (!f) return error(404, "Cannot find variant");
          if (!f.variant.available) return error(422, "The product '" + f.product.title + "' is already sold out.");
          added.push(addLine(c, f.variant.id, Math.max(1, int(requested[i].quantity, 1)), requested[i].properties || {}));
        }
        save(c);
        var items = added.map(function (l) { return itemJson(d, l); });
        return respond(body.items ? { items: items } : items[0]);
      }
      case "change": {
        var q = int(body.quantity, NaN);
        if (isNaN(q)) return error(400, "Parameter Missing or Invalid: Required parameter missing or invalid: quantity", "Parameter Missing or Invalid");
        if (!setQty(c, { id: body.id, line: body.line != null ? int(body.line, 0) : undefined }, q)) return error(400, "Cannot find line item to update");
        save(c);
        return respond(cartJson(d, c));
      }
      case "update":
        if (typeof body.note === "string") c.note = body.note;
        if (body.attributes) c.attributes = Object.assign({}, c.attributes, body.attributes);
        applyUpdates(d, c, body.updates);
        save(c);
        return respond(cartJson(d, c));
      case "clear":
        c.lines = [];
        save(c);
        return respond(cartJson(d, c));
    }
    return error(404, "Not found", "Not Found");
  }
  function productJs(d, handle, asJson) {
    var p = null;
    for (var i = 0; i < d.products.length; i++) if (d.products[i].handle === handle && !d.products[i].addon) p = d.products[i];
    if (!p) return error(404, "Not Found", "Not Found");
    if (asJson) return respond({ product: Object.assign({}, p, { image: p.images[0] || null }) });
    return respond({
      id: p.id, title: p.title, handle: p.handle, description: p.body_html, vendor: p.vendor, type: p.product_type,
      tags: p.tags, price: Math.min.apply(null, p.variants.map(function (v) { return v.price || 0; })),
      compare_at_price: p.variants[0] ? p.variants[0].compare_at_price : null,
      available: p.variants.some(function (v) { return v.available; }),
      images: p.images.map(function (i) { return i.src; }), featured_image: p.images[0] ? p.images[0].src : null,
      options: p.options, variants: p.variants, url: BASE + "/products/" + p.handle,
    });
  }

  if (nativeFetch) {
    window.fetch = function (input, init) {
      var url;
      try {
        url = new URL(typeof input === "string" ? input : input.url, location.href);
      } catch (e) {
        return nativeFetch(input, init);
      }
      if (url.origin !== location.origin) return nativeFetch(input, init);
      var p = localPath(url.pathname), m;
      if (p === "/cart.js" || p === "/cart.json") return data().then(function (d) { return respond(cartJson(d, load())); });
      if ((m = p.match(/^\/cart\/(add|change|update|clear)(?:\.js|\.json)?$/))) {
        var body = readBody(init, url.searchParams);
        return data().then(function (d) { var r = cartAction(d, m[1], body); updateBadges(); return r; });
      }
      if ((m = p.match(/^\/products\/([^/]+)\.(js|json)$/))) {
        var handle = decodeURIComponent(m[1]), asJson = m[2] === "json";
        return data().then(function (d) { return productJs(d, handle, asJson); });
      }
      return nativeFetch(input, init);
    };
  }

  /* ---------- page rebuilds ---------- */
  function between(html, start, end) {
    var i = html.indexOf(start), j = html.indexOf(end, i + start.length);
    if (i < 0 || j < 0) return null;
    return { before: html.slice(0, i), part: html.slice(i, j + end.length), after: html.slice(j + end.length) };
  }
  function withCount(html, n) {
    var out = html.replace(/<span class="cartbtn__n">\d+<\/span>/, "").replace(/(class="lp-cart"[\s\S]*?<\/svg>)<i>\d+<\/i>/, "$1");
    if (!n) return out;
    return out
      .replace(/(<a class="cartbtn"[\s\S]*?)(<\/a>)/, "$1<span class=\"cartbtn__n\">" + n + "</span>$2")
      .replace(/(class="lp-cart"[\s\S]*?<\/svg>)/, "$1<i>" + n + "</i>");
  }
  function updateBadges() {
    var n = count(load());
    document.querySelectorAll(".cartbtn").forEach(function (a) {
      var s = a.querySelector(".cartbtn__n");
      if (!n) { if (s) s.remove(); return; }
      if (!s) { s = document.createElement("span"); s.className = "cartbtn__n"; a.appendChild(s); }
      s.textContent = n;
    });
    document.querySelectorAll(".lp-cart").forEach(function (a) {
      var i = a.querySelector("i");
      if (!n) { if (i) i.remove(); return; }
      if (!i) { i = document.createElement("i"); a.appendChild(i); }
      i.textContent = n;
    });
  }
  function replacePage(html) {
    var root = document.querySelector(".pp-page");
    if (root) root.innerHTML = html;
  }
  function renderCart(d) {
    var c = clean(d, load());
    if (!c.lines.length) return;
    var t = d.templates.cart_filled;
    var parts = between(t, '<div class="line">', "<strong>$79.98</strong>\n        </div>");
    if (!parts) return;
    var cart = cartJson(d, c);
    var lines = cart.items.map(function (item) {
      var popcorn = item.handle === "popcorn-pens";
      var line = parts.part
        .split(BASE + "/products/popcorn-pens?variant=68811041276035").join(esc(item.url))
        .split("68811041276035:25b06cf3a90072dc10919ecca2401709").join(encodeURIComponent(item.key))
        .split("Popcorn Pens").join(esc(item.product_title))
        .replace('value="2"', 'value="' + item.quantity + '"')
        .replace("<strong>$79.98</strong>", "<strong>" + money(item.final_line_price) + "</strong>");
      if (!popcorn) line = line.replace(/src="[^"]+"/, 'src="' + esc(item.image || "") + '"').replace(/<img src=""[^>]*>/, "");
      return line;
    });
    var foot = parts.after.replace("<strong>$79.98</strong>", "<strong>" + money(cart.total_price) + "</strong>");
    replacePage(withCount(parts.before + lines.join("") + foot, cart.item_count));
  }
  function renderSearch(d, q) {
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return;
    var found = d.products.filter(function (p) {
      if (p.addon) return false;
      var text = [p.title, p.body_html.replace(/<[^>]+>/g, " "), p.vendor, p.product_type].concat(p.tags || []).join(" ").toLowerCase();
      return terms.every(function (t) { return text.indexOf(t) > -1; });
    });
    var html = (found.length ? d.templates.search_results : d.templates.search_empty)
      .replace(/(<input id="q" type="search" name="q" value=")[^"]*"/, "$1" + esc(q) + '"');
    if (found.length) {
      var parts = between(html, '<a class="card"', "</a>");
      if (!parts) return;
      var cards = found.map(function (p, i) {
        return parts.part
          .replace(/href="[^"]*"/, 'href="' + BASE + "/products/" + p.handle + "?_pos=" + (i + 1) + '&_ss=r"')
          .split("Popcorn Pens").join(esc(p.title))
          .replace(/src="[^"]+"/, function (m) { return p.handle === "popcorn-pens" ? m : 'src="' + esc(p.images[0] ? p.images[0].src : "") + '"'; })
          .replace("<span>$39.99</span>", "<span>" + money(p.variants[0].price || 0) + "</span>");
      });
      html = parts.before + cards.join("\n") + parts.after;
    } else {
      html = html.replace('No results for "zzzz".', 'No results for "' + esc(q) + '".');
    }
    replacePage(withCount(html, count(load())));
    var n = found.length;
    var title = "Search: " + n + " result" + (n === 1 ? "" : "s") + ' found for "' + q + '" | PopcornPens USA';
    document.title = title;
    // Next.js re-applies the static <title> after hydration: set it again once that is done.
    setTimeout(function () { document.title = title; }, 1500);
  }

  function onReady() {
    // Bundles with a discount code / "buy now" go through /discount/<code> and /checkout on Shopify: keep them on the cart.
    document.querySelectorAll("[data-code]").forEach(function (el) { el.removeAttribute("data-code"); });
    document.querySelectorAll('[data-after="checkout"]').forEach(function (el) { el.setAttribute("data-after", "cart"); });
    updateBadges();
    var p = localPath(location.pathname);
    if (p === "/cart") data().then(renderCart);
    if (p === "/search") {
      var q = (new URLSearchParams(location.search).get("q") || "").trim();
      if (q) data().then(function (d) { renderSearch(d, q); });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", onReady);
  else onReady();

  /* ---------- links and forms that would need a server ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var url;
    try {
      url = new URL(a.getAttribute("href"), location.href);
    } catch (err) {
      return;
    }
    if (url.origin !== location.origin) return;
    var p = localPath(url.pathname);
    if (p === "/checkout" || p.indexOf("/checkouts/") === 0) {
      e.preventDefault();
      paymentDisabled();
    } else if (p === "/cart/change") {
      e.preventDefault();
      data().then(function (d) {
        var c = clean(d, load());
        setQty(c, { id: url.searchParams.get("id"), line: url.searchParams.get("line") ? int(url.searchParams.get("line"), 0) : undefined }, int(url.searchParams.get("quantity"), 0));
        save(c);
        location.reload();
      });
    }
  }, true);

  document.addEventListener("submit", function (e) {
    var form = e.target;
    var action;
    try {
      action = localPath(new URL(form.getAttribute("action") || location.href, location.href).pathname);
    } catch (err) {
      return;
    }
    if (action === "/search") return;
    if (action === "/cart") {
      e.preventDefault();
      if (e.submitter && e.submitter.name === "checkout") {
        paymentDisabled();
        return;
      }
      var inputs = form.querySelectorAll('input[name="updates[]"]');
      data().then(function (d) {
        var c = clean(d, load());
        applyUpdates(d, c, Array.prototype.map.call(inputs, function (i) { return i.value; }));
        save(c);
        location.reload();
      });
    } else if (action === "/contact" || action.indexOf("/dns_opt_out") === 0 || action.indexOf("/account") === 0) {
      e.preventDefault();
      notice("Portfolio demo: form disabled, no data is sent.");
    }
  }, true);
})();
