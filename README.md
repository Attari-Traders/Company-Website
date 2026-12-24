# Attari Traders website

A static website with no framework and nothing to install. Node.js is only needed to rebuild it.

- `src/content.mjs`: contact details, site address, founder's name and message, social links and page text
- `src/catalogue.json`: products and specifications, taken from the product catalogue
- `src/styles.css`, `src/main.js`, `src/assets/`: design, behaviour and images
- `docs/`: the finished website. Do not edit it by hand

After any change, rebuild with:

    node build.mjs

## Publishing

Upload the contents of `docs/` to any web host, or on GitHub choose Settings > Pages > Deploy from a branch > `main` and `/docs`.

If the site moves to its own domain, change `url` in `src/content.mjs` and rebuild, so that search engines get the right address.
