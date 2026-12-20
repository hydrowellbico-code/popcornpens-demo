# PopcornPens USA — Shopify notification e-mails

Shopify's default notification structure and wording, styled like popcornpensusa.com (store.css: `#c8102e` red
buttons with the dark-red shadow, `#1c1414` ink, cream background, rounded system font, dark footer with the
"Explore" / "Your order" columns and the privacy policy link).

- `*.liquid`: paste into Shopify admin → Settings → Notifications → (template) → Edit code.
- `preview/*.html`: renders with sample data (python-liquid).
- Rebuild: `python -I shopify-notifications/make_notifications.py`

Templates: order confirmation, shipping confirmation, abandoned checkout, order cancelled, refund,
customer account welcome, contact form received, gift card created.
