# 3D Terms Dictionary

Live: https://3dterms.rslhdyt.dev (also https://3d-terms-dictionary.pages.dev) (Cloudflare Pages project `3d-terms-dictionary`)

- `dict/`: content and drawings. `terms.js` holds the English text, `related.js` the related-term links, `terms.id.js` the Bahasa Indonesia text, and `art1.js` to `art3.js` one drawing per term.
  To add a term: add it to `terms.js`, `terms.id.js` and `related.js`, and add `ART.<id> = () => svgWrap(...)` in an art file (240x160 viewBox, captions under about 34 characters). The build fails if any of these is missing.
- `site/`: extra CSS, the search script and the favicon used by the built site.
- `build.mjs`: runs the drawing code in Node and writes static HTML to `dist/`. No dependencies.
- `og.mjs`: screenshots the 1200x630 preview cards (`.og/`, styled by `site/og.css`) into `dist/og/` with puppeteer's `chrome-headless-shell`. Rendered PNGs are cached in `.og-cache/`.

```sh
node build.mjs && node og.mjs                    # build into dist/, then render social preview PNGs
npx wrangler pages dev dist                      # preview with clean URLs
CLOUDFLARE_ACCOUNT_ID=<your-account-id> \
  npx wrangler pages deploy dist --project-name 3d-terms-dictionary --branch main
```

To show a source link on the About page, set `SOURCE_URL` in `build.mjs`.
