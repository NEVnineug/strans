# Strans Service: redesign of the service-station section

A new version of the [strans.ua/sto](https://strans.ua/sto) section: the national Strans network of service stations (СТО) for trucks.
It is a static site with no dependencies, built for lead conversion: booking requests and phone calls.

## Structure

```
src/
  data.mjs     content: services, addresses, phone numbers, FAQ (from the original site only)
  svg.mjs      logo, icon set, the interactive truck diagram
  build.mjs    generator for the HTML pages
docs/          finished site (served by GitHub Pages / any static host)
  index.html                 СТО main page
  sto/<slug>/index.html      8 service pages (slugs match the original URLs)
  kontakty/index.html        contacts
  404.html, sitemap.xml, robots.txt
  assets/css/main.css        design system
  assets/js/main.js          interactions, forms
  assets/fonts/              Onest (self-hosted, Cyrillic + Latin)
```

## Build and preview

```bash
node src/build.mjs
```

```bash
python3 -m http.server 8080 --directory docs
```

`BASE` sets the root path the 404 page uses. The default is `/strans/`, for GitHub Pages.
If the site is served from the domain root, build with `BASE=/ node src/build.mjs`.

## Before launch: what needs connecting

1. **Lead delivery.** Forms send a JSON POST to the address set in `<html data-lead-endpoint="https://...">` or in `window.STRANS_LEAD_ENDPOINT`.
   This can be a CRM webhook, a Telegram bot or Google Apps Script.
   Without it, the request is only written to the console and the user still sees the success screen.
   Fields sent: `phone, name, service, location, message, page, title, ts`, plus UTM tags and gclid/fbclid.
2. **Analytics.** Events `lead_submit`, `lead_modal_open` and `phone_click` go to `window.dataLayer`, ready for GTM / GA4.
3. **Brand.** The logo in `src/svg.mjs` is a typographic placeholder. Replace it with the official SVG.
   Check the brand colours (`--brand*` in `main.css`) against the brandbook.
4. **Photos.** The original site's photos were not available here. The design is built on graphics, so real photos of the stations can be added later.
5. **Canonical/OG.** These assume the site is deployed at `https://strans.ua/sto`. Change `SITE.domain`/`basePath` in `data.mjs` if it lives elsewhere.
