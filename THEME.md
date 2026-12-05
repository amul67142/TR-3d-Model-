# Trident Realty theme (extracted from tridentrealty.co.in)

Extracted on 2026-11-12 from the live home page and the Trident Parktown project page.
The tokens below are wired into `src/app/globals.css`.

## Colours

| Token | Hex | Where Trident uses it |
| --- | --- | --- |
| Navy (primary) | `#1b3765` | Buttons, "Book Online", bottom bar, borders |
| Deep navy | `#092d74` | Footer headings |
| Green (accent) | `#169e49` | Heading underline, hover states, "Enquire Now" tab |
| Ink (text) | `#333333` | Body text and headings |
| Muted | `#6c757d` | Secondary text |
| Line | `#dee2e6` | Card and table borders |
| White | `#ffffff` | Page and header background |

Added for this demo only: navy ink `#0d1f3f` (dark overlays), mist `#f5f6f8` (app page background).

## Fonts

| Role | Font | Notes |
| --- | --- | --- |
| Headings, buttons | **Optima** (Roman 400, Medium 500, Bold 700, Italic) | Self-hosted by Trident. Files copied to `public/trident/fonts/`. |
| Body, navigation | **Open Sans** 400 / 500 / 600 / 700 | Google Fonts, 14px on their site |
| Loaded but barely used | Montserrat, Source Sans Pro, Libre Baskerville | Not used here |

Optima is a commercial Monotype font. The copies here are fine for an internal demo shown to
Trident, but a public deployment needs Trident's own web licence to cover the new domain.
If the files are removed, headings fall back to Belleza (free, Google Fonts).

## Type and component rules

- Section headings: Optima Medium, 30px, uppercase, centred, with a 150px green rule that ends in two dots.
- Hero title: Optima Bold, 35px, uppercase, white, bottom-left over a full-width image.
- Buttons: Optima, uppercase, 16px, 8px 16px padding, 5px radius, 1px navy outline that fills navy on hover. Solid navy buttons turn green on hover.
- Navigation: Open Sans 14px, weight 500, uppercase.
- Cards: white, 1px `#dee2e6` border or a soft `0 0 10px rgba(0,0,0,.12)` shadow, almost square corners.
- Alternate sections use a light grey leaf-pattern background (`public/trident/ui/pattern.webp`).
- Fixed green vertical "Enquire Now" tab on the right edge, WhatsApp button bottom-right (not rebuilt here).

## Assets copied to `public/trident/`

| File | What it is |
| --- | --- |
| `logo.png`, `logo-mobile.png`, `favicon.png` | Trident Realty logo |
| `project-hero.jpg` | Parktown hero (dusk aerial), resized to 2400px |
| `banner.jpg`, `banner-mobile.jpg` | Green "Introducing Trident Parktown" home banner |
| `gallery/g1–g8.webp` | Parktown gallery renders, 1600×1050 (g5 was a thumbnail and was dropped) |
| `amenities/a1–a6` | Amenity line icons |
| `highlights/h1–h7.png` | Key-highlight icons |
| `rera-qr.jpg` | RERA QR code |
| `ui/pattern.webp`, `ui/footer-border.png` | Section pattern and footer border |
| `fonts/Optima*.woff2` | Optima Roman, Medium, Bold, Italic |

## Project content used

Overview text, address, amenities, key highlights, location advantages, FAQs, payment plan names and
RERA numbers are copied from `tridentrealty.co.in/project-detail/trident-parktown` into `src/lib/project.ts`.

Trident lists prices as "on request", so the towers, flat numbers, sizes, rates, availability and
payment milestones in `src/lib/inventory.ts` are sample data.
