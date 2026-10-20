# CoerIna — CORTIS-inspired Merch Store

One-page storefront at `/` following the uploaded brief, with checkout via WhatsApp (no online payment).

## Photos (from your uploads)
- Kaos: Tour T-Shirt (products 1,3,5) and GREEN Concert T-Shirt (2,4,6)
- Album: Green Green Photobook ver. (all 6)
- Photocard & Stiker: Mystery Pack photocard (all 8)
- Boneka Rajut: Crochet ball keychain (all 5)
- Gantungan & Aksesoris: Mini lightstick keychain (all 6)
- Lightstick photo: used in the hero collage

## Page sections
1. Lime marquee announcement bar
2. Sticky header: CoerIna logo, category links, live search (defaults to "cortis", clear X), favorites heart, cart with count, mobile menu
3. Hero: "YOUR FAVS. YOUR STYLE. YOUR ERA." with product collage, sticker labels, two buttons
4. Category chips with counts (Semua 31, Kaos 6, Album 6, Photocard 8, Rajut 5, Gantungan 6), swipeable on mobile
5. Catalog: dynamic heading, result count, sort (relevan / termurah / termahal / terbaru), price min/max filter with validation, "Gratis Ongkir Saja" toggle; filter drawer on mobile; grid 4/3/2 columns; empty state "Oops! No merch found."
6. Product card: 4:5 photo, category + promo badges, name, Rupiah price, rating, heart, share, Add to Cart, free-shipping tag; hover zoom/lift
7. Product detail popup (opens from `?product=id` links too) with cart, WhatsApp buy, favorite, share
8. Cart side panel: quantities, remove, subtotal, empty message, "Checkout via WhatsApp" to 6281917351293 with auto-filled order message
9. Favorites panel
10. Share via phone share menu or copy link + toast "Link berhasil disalin!"; "Share Store" button
11. Black footer: categories (jump to catalog filtered), address, Kak Sari contact + WhatsApp 6281234567899, © 2026; no social icons until real links given

Cart and favorites survive refresh (saved in the browser). "CORTIS-inspired" wording, no "official" claims; ratings are demo data.

## Design
Off-white base, black ink, lime #C8FF3D accents, mint #B8F3D0; bold display font (e.g. Archivo Black / Bricolage) + clean sans body; grain texture, tape, stars, doodles, scrapbook stickers. Smooth entrance animations respecting reduced-motion.

## Technical details
- Upload images via lovable-assets pointers; single `products.ts` array (31 items) + reusable ProductCard
- Zustand-free React context + localStorage for cart/favorites; filter logic in a pure function with vitest tests (price range, free shipping, sort, search)
- framer-motion for animations, sonner toasts, shadcn Sheet/Dialog
- Route head() metadata for CoerIna
