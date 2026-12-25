# Page builder

`node build/build.mjs` writes the creator directory, comparisons, guide, tools, `sitemap.xml`, `robots.txt`, `llms.txt` and `assets/site.css`. It also updates the parts of the hand-written pages between `build:` comments. Needs Node 18 or newer and no packages. Commit what it writes.

| To change | Edit |
| --- | --- |
| Escrow or TDS wording, which pages Google may list | `config.json` |
| What the pages say about payment, and the shared FAQs | `data/wording.mjs` |
| Cities, niches and local tips | `data/places.mjs` |
| Competitor facts and their sources | `data/compare.mjs`, `data/rates.mjs` |
| Prices | `data/homepage.json` in the site folder, then `data/rates.mjs` |

City and niche pages carry a `noindex` tag until they have `minRealCreators` creators who chose to appear. Run `node build/build.mjs --live` now and then: it asks the server for the counts and lists the pages that qualify. To list every page straight away, set `indexDirectory` to `"all"`.

Turn on `escrowLive` or `tdsLive` only after the server setting of the same name is on.
