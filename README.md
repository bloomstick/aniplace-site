# place family hub — apps/animedream/site (ani.place)

Static family hub for **Aniplace** and **Mangaplace**, no runtime build step
(generated assets and catalog shards are committed). The monorepo is the
source; the published mirror is the GitHub Pages repo
`bloomstick/aniplace-site` (see [Deploy](#deploy)).

Russian only for v1. The two products share one page: a warm paper zine
hosted by the pink fox mascot, two asymmetric “rooms”, the original straight
Aniplace screenshots in a contact sheet, an interactive install guide and
GitHub-first release links.

| File | Purpose |
|---|---|
| `index.html` | Family landing: mascot hero, Aniplace / Mangaplace rooms, screenshot contact sheet, install teaser, release ledger, FAQ |
| `install.html` | Three-stage install wizard (app → device → exact guide), plus a static no-JS fallback |
| `changelog.html` | «Что нового»: ruled history of Aniplace / Mangaplace releases from GitHub, with a static no-JS fallback and both GitHub release links |
| `styles.css` | Paper palette, zine layout, sticker/tape details, wizard, responsive rules, reduced-motion handling |
| `changelog.css` | Changelog-only timeline, version entries, release-note typography, empty/failed states |
| `app.js` | Header, mobile menu, seamless marquee, screenshot rail, lightbox, scroll reveals |
| `analytics.js` | Cookieless Umami loader + `window.aniTrack()`: pageviews, download/store/install/outbound events, `ref`/UTM attribution in sessionStorage; configured for the `ani.place` website |
| `install.js` | App/device choice, URL deep links, release-aware result, copy-to-clipboard, wizard navigation |
| `changelog.js` | GitHub changelog resolver, 30-minute session cache, safe Markdown renderer for untrusted release bodies |
| `download.js` | S3-first download resolver for both apps (GitHub fallback); fills version/date/size/SHA links and flips Mangaplace from “soon” to real buttons |
| `download/` | Stable download aliases (`/download/manga/latest`, `/download/manga/windows/latest`, `/download/anime/latest`, `/download/anime/windows/latest`): start the current stable builds on the `bckt` S3 host in a hidden frame, then open the install guide (no blank tab, no release lookup) |
| `campaign/` | Aniplace-only ad landing (`index.html`, `campaign.css`, `campaign.js`, `og-campaign.png`): animated midnight hero, design-concept screens, Android-first direct APK / RuStore CTAs, desktop QR, optional Windows install, dedicated share card |
| `go/` | RuStore-free copy of the ad landing (`index.html`, `go.css`, `go.js`, `og-go.png`): same midnight hero and direct-APK flow as `campaign/`, no store mentions or buttons |
| `catalog/` | Public title pages at `/catalog/<slug>-<id>` (`index.html`, `catalog.css`, `catalog.js`, `data/titles-*.json`, per-title `<slug>-<id>.html` crawler shims): cover, names, description, genres/tags and facts; the same play-button CTA opens the app or installs it. `/catalog/` itself is a prerendered hub listing the 400 most-voted titles, A–Z |
| `manga/` | Public manga pages at `/manga/...` (`index.html`, `manga.js`, `data/titles.json`, per-slug shims: `<slug>.html` bare, `<src>/<dir>.html` nested): cover, names, description and genre/tag chips; same play-button CTA, Mangaplace edition. Built by `build_manga_catalog.py` from the WS2 map + `data/manga_meta.json`; zero pages until the map lands |
| `robots.txt` | Crawler policy: allow every path and point at `https://ani.place/sitemap.xml` |
| `sitemap.xml` | Generated `<loc>`-only URL set for every catalog and manga title page plus `/`, `/install.html`, `/changelog.html`, `/catalog/`; written by `tools/site/make_sitemap.py`, committed |
| `404.html` | GitHub Pages fallback: forwards `/catalog/...` and `/manga/...` to their shells with the original path preserved (the shell restores the pretty URL), otherwise shows a small not-found page |
| `.well-known/assetlinks.json` | Android App Links verification: `place.ani` (Aniplace) and `place.ani.manga` (Mangaplace), release + debug signing fingerprints |
| `.nojekyll` | Disables Jekyll so GitHub Pages serves `.well-known/assetlinks.json` (dot-directories are otherwise omitted) |
| `assets/` | `mascot.png` (source art) + `mascot.webp` / `mascot-360.webp`, both app icons, `favicon.png`, `grain.png` (texture); `shots/` (Aniplace straight screens `app-*.webp`, 720×1384, plus Mangaplace RuStore frames `mp-*.png`, 1080×1920); `qr-install.svg`, `og-cover.png` (generated) |

## Campaign landing (`campaign/`)

Aniplace-only conversion page for paid traffic: **https://ani.place/campaign/**.
One job: install the app on Android. The primary CTA is always the signed
Android APK served directly from the GitHub release, on every platform;
RuStore is the secondary path (hidden only on iOS). Desktop shows a QR to the
live Android install wizard; Windows is an optional `<details>` block with
its setup steps, never the primary CTA. iPhone/iPad get an honest no-build
note and no store link.

| File | Purpose |
|---|---|
| `campaign/index.html` | Campaign page: hero, design-concept screens, features, Android install, optional Windows details, FAQ, final CTA |
| `campaign/campaign.css` | Source for the midnight-poster design, 3D phone stack, aurora, marquee, rail progress, responsive and reduced-motion rules |
| `campaign/campaign.js` | Source for Android-primary release links, counters, reveals, parallax/tilt, screenshot rail, lightbox, sticky bar |
| `campaign/campaign.min.css`, `campaign/campaign.min.js` | Generated minified assets served by the page; edit the source files above, then regenerate with `npx --yes esbuild … --minify` |
| `campaign/fonts/` | Self-hosted Caveat, Manrope and Unbounded variable faces for Cyrillic, Latin and Latin-ext; Unbounded Cyrillic is the only preloaded face |
| `campaign/mockups/` | Eight optimized design-concept screens: seven 720×1558 phone screens and a 900×595 Windows screen, plus committed 320/480-wide WebP renditions (and a 720-wide Windows copy) selected with `srcset` |
| `campaign/qr-android.svg` | Generated QR to `https://ani.place/install.html?app=aniplace&os=android`, shown on desktop |

**Design.** A midnight screening poster rather than a second copy of the paper
hub: deep plum ground, signal red/pink light, Unbounded headlines, the
cozy-modern design-concept screens as the product imagery, and the fox mascot
as host. The page labels them «макеты»; they are a design direction, not
shipped-app captures. Motion is CSS-first; `campaign.js` adds only pointer
parallax, tilt, scroll reveals and the rail. `prefers-reduced-motion` disables
all of it.

**CTA contract.** Every download link is a real `<a>` in the HTML, so the page
works before the script. `data-dl-primary` links start at the versionless
same-origin `/download/anime/latest` alias and `data-dl-windows` links at
`/download/anime/windows/latest`; they are then upgraded to the newest build:
S3 first (`<S3_BASE>aniplace/latest.js`,
`S3_BASE = https://3a4bb16ee9b5156df4f9712cffe6d7a4.bckt.ru/downloads/`,
published by the admin panel's **Downloads** screen and loaded with a script
tag, so no CORS is involved),
GitHub second (`ani.campaign.release.v4`, 10-minute session cache, 8s timeout).
When S3 has no manifest and the GitHub API is rate-limited or unreachable, the
same versionless aliases are painted and cached; there are no versioned
fallback constants to bump. `data-dl-label`,
`data-dl-meta`, `data-dl-size`, `data-version`, `data-sha-link`,
`data-dl-windows` and `data-release-link` are filled from the resolved release.
`data-dl-primary` always resolves to the Android APK; it never switches to
Windows. A normal click starts that file in a hidden frame and then opens the
install wizard's result step at `/install?app=aniplace&os=android&step=3&started=1`
(`install/index.html` forwards to `install.html`), where the instructions and
the «Скачивание началось» note live; modifier clicks keep the browser's own
behaviour. `data-platform` on `<html>` handles visibility only: RuStore CTAs
(`data-android-only`) hide on iOS, the optional Windows `<details>`
(`data-windows-optional`) hides on Android/iOS, and the QR card shows on
desktop. The Android steps stay the no-JS default because Android is the
campaign's primary path.

**Assets.** Product imagery comes from `campaign/mockups/`: seven 720×1558
phone screens and one 900×595 Windows screen optimized from
`docs/static/design/aniplace-cozy-modern/`. The family hub keeps its own
straight `../assets/shots/` captures. The campaign also reuses the mascot, app
icon and grain from `../assets/`. Relative links reach the hub, changelog and
privacy page; GitHub/RuStore destinations are absolute. There is no build step. Campaign mockups are screen-only exports: the
design concept's numbered presentation pins and baked phone bezel are
intentionally absent, so the page draws one frame around each screen.
`campaign/qr-android.svg` is generated by
`python apps/animedream/tools/site/make_campaign_qr.py`; it points at the live
Android install wizard, so the QR remains useful before the campaign itself is
published. Re-run it only if that URL moves.

**Share card.** `campaign/og-campaign.png` (1200×630) is generated from the
real mascot, catalog/title screens, app icon, grain and the app's own
Unbounded/Manrope variable fonts by
`python apps/animedream/tools/site/make_campaign_og.py`. `og:image`,
`og:image:secure_url`, `twitter:image` and the JSON-LD `image` point at it;
re-run the script after brand art or headline changes. The sibling hub pages
keep the family `assets/og-cover.png` card.

## Go landing (`go/`)

RuStore-free copy of the campaign page for paid traffic:
**https://ani.place/go/**. Same midnight-poster design, same conversion job
(direct Android APK install), same CTA contract, same tooling — but no store
mentions anywhere: no RuStore buttons, no `data-android-only` hooks, no store
wording in meta/OG/FAQ copy, and the share card footer reads `ani.place/go`.
The page is a full copy, not a skin: `go/index.html`, `go/go.css`,
`go/go.js` (session cache key `ani.go.release.v2`), `go/go.min.css`,
`go/go.min.js`, plus its own `go/fonts/`, `go/mockups/`,
`go/qr-android.svg` and `go/og-go.png`. The generator scripts emit both
variants in one run (`make_campaign_og.py`, `make_campaign_qr.py`,
`make_campaign_screens.py`); keep `campaign/` and `go/` in step when the
design or copy changes.

**Local preview.** From `apps/animedream/site`: `python -m http.server 8000`,
then open `http://localhost:8000/campaign/` or `http://localhost:8000/go/`.

**Telegram Mini App** (`go/tg.js` + `go/tg.min.js`, built with esbuild
like the rest). Outside Telegram the file returns before loading
anything, so browser visitors pay zero extra requests and the page
behaves exactly as above. Inside Telegram (the `tgWebApp*` query
Telegram appends, or the Telegram UA) it loads `telegram-web-app.js`
and: `ready()` + `expand()`, header/background `#0b0810`; every
`[data-dl-primary]` tap first tries the direct send — `POST
{initData}` to `DL_ENDPOINT` (top of `tg.js`, empty by default), where
the bot (`POST /api/dl`, see `tools/telegram-bot/`) HMAC-validates the
user and drops the cached APK straight into their chat, no START
needed. This is the only path that works for returning users: a
`t.me/bot?start=` link delivers its payload solely on the very first
START, so their taps would otherwise reach no bot-side event at all.
On `{ok:true}` the page shows «Файл уже в чате» and closes itself.
Anything else (no endpoint configured, network failure, `need_start`
for first-timers, no cached build) falls back to opening
`https://t.me/aniplacebot?start=apk_<version>` via
`Telegram.WebApp.openTelegramLink` with an «отправь туда /start» note —
and bare `/start` answers with the welcome plus the latest build, so
the fallback lands for everyone. Either way the QR card and the
Windows block hide and `go.js` yields via `window.__aniTgMode`.

`BOT_USERNAME` at the top of `tg.js` must match the BotFather username
and `BOT_USERNAME` in the bot backend's `bot.env`; `DL_ENDPOINT` needs
a public HTTPS URL of the bot's `--pair-port` (VPS, or a tunnel for a
local PC, e.g. `cloudflared tunnel --url http://localhost:8087` —
`http://` LAN URLs are blocked as mixed content from the `https://`
page). Change constants, rebuild `tg.min.js`.

**BotFather setup** (operator, once): `/newbot` (username
`@aniplacebot`) → `/newapp` → attach to the bot, URL
`https://ani.place/go/`, short name e.g. `go`. Telegram links the app
as `t.me/aniplacebot/go`; promoting that link (channel post, Telegram
Ads) opens the landing inside Telegram with the bot one tap away. The
bot process must be running (`tools/telegram-bot/run.cmd`) or taps
land in an empty chat.

**Deploy.** Same as the hub (see [Deploy](#deploy)): mirror this folder over
`bloomstick/aniplace-site` with `robocopy /MIR`, keep `CNAME`, commit,
push. The campaign is a subfolder, so it publishes at `ani.place/campaign/`
with the hub untouched.

## Title pages (`catalog/`)

One public page per covered title: **https://ani.place/catalog/&lt;slug&gt;-&lt;id&gt;**
(e.g. `/catalog/kovboy-bibop-1`). The slug is cosmetic; the trailing id is
authoritative. The page shows the S3 cover, RU/EN names, description, genres
and tags, rating/votes, type/status/year/season, episode count, studio,
director, source work, release date, age rating, licence and Shikimori/MAL
links.

**Routing.** GitHub Pages cannot rewrite a pretty path to one file, so each
title ships a crawler shim at `catalog/<slug>-<id>.html` (generated by
`build_catalog.py`, committed). GitHub Pages serves the shim with HTTP 200
for the pretty shared URL `/catalog/<slug>-<id>`; chat crawlers
(Telegram/WhatsApp) never run JavaScript, so they read the shim's own
`<title>`/Open Graph tags (`<name> — в приложении Аниплейс`, plot with a
watch-in-app tail, `og:image` cover) plus the `al:android:*` App Links
hooks, and the preview card renders. The shim body is also real content, not
a blank interstitial: a visible `<h1>` title, the poster `<img>`, the
description paragraph and genre chips render without JavaScript, so a plain
HTTP fetch reads the page. Human browsers follow the shim's instant redirect
to `/catalog/?path=<original>`. The shell reads `path`, calls
`history.replaceState` back to the pretty URL, and then does its work — the
address bar and canonical URL stay `/catalog/<slug>-<id>`. Anything without
a numeric `-<id>` (or a retired id with no shim) falls through to `404.html`
and shows the not-found state.

**Visibility gate (fail closed).** A hidden title must never reach the
published tree, and the site enforces that explicitly in two places instead
of relying on the cover/meta intersection:

1. `build_catalog.py` resolves the owner hidden set with
   `visibility_guard.py` from `tools/anime_db/overrides/visibility.json`
   (tombstones directly, `title` rules by id, `franchise` rules through the
   strict `dream:` component graph in `tools/anime_db/build/out/linked/`,
   `genre`/`tag`/`facet` purges through the emitted `meta-*.json` rows). Every
   covered row in that set is dropped before shards and shims are written.
   A hidden row that survives the filter, an unknown rule scope or mode, a
   malformed entry or a missing franchise graph aborts the build; there is
   no bypass flag. The run reports counts only
   (`visibility: hidden cover ids=… rows dropped=…`).
2. The same guard audits the built tree and exits 1 on any leak:

```powershell
python apps/animedream/tools/site/visibility_guard.py --check apps/animedream/site
python apps/animedream/tools/site/visibility_guard.py --self-test
python apps/animedream/tools/site/visibility_guard.py --filter   # hidden ids as JSON
```

`--check` scans catalog shims, shard rows, manga shims and rows, and any
`sitemap*.xml`, printing per-surface counts and `leaks=…` (never hidden ids).
Point it at the same catalog source the build used (`--catalog <dir>`, or
`--catalog-url` for the public snapshot) so franchise expansion reads the
same graph. `--self-test` builds a throwaway fixture tree, proves a clean
tree exits 0, then plants a hidden id in a shim, a shard row, a sitemap URL
and a manga page and proves each exits 1. Treat the check as a required
post-build step; run it again after `build_catalog.py` writes the committed
tree.

**Hub.** `/catalog/` itself is a landing page, not an empty shell: the
committed `index.html` carries a prerendered A–Z list of the 400
most-voted titles (by `votes`) linking to their pretty pages, a catalog
`<title>`/description and its own canonical
`https://ani.place/catalog/`. `catalog.js` renders a title only when the
URL carries one (`?path=` or `/catalog/<slug>-<id>`); without a title
context it leaves the hub in place instead of painting the empty state. A
tiny head script picks the visible shell before first paint, so a title
visit never flashes the hub, and the hub keeps working with JavaScript
disabled. The 400-link sample is static content, not a runtime index —
refresh it from `catalog/data/titles-*.json` when the snapshot changes.

**Data.** The site is still static and has no runtime catalog API. The
published DreamDB snapshot is compiled once into per-id-range shards:

```powershell
python apps/animedream/tools/site/build_catalog.py
# or from a local tools/anime_db build:
python apps/animedream/tools/site/build_catalog.py --catalog tools/anime_db/build/out
```

`build_catalog.py` reads `manifest.json`, the `meta-*.json` chunks and
`covers.json` from the public `bloomstick/anime-db` `v1` tag (or the local
directory). It keeps only titles present in the S3 cover inventory (the same
“no cover = not visible” rule as the app) and writes 256-id buckets under
`catalog/data/titles-<bucket>.json`:

```json
{"version":1,"coverBase":"https://…/covers/","rows":{"1":{"id":1,"slug":"kovboy-bibop","name":"Ковбой Бибоп",…}}}
```

The same run writes the shim next to the shell
(`catalog/<slug>-<id>.html`), deleting retired shims first, so every
committed cover-gated row has exactly one preview page and no dead file
lingers after a snapshot republish.

The page computes `floor(id / 256)` and fetches exactly that one file — a
same-origin request, roughly 2–160 KB, no meta-chunk scan and no CORS. Every
shard carries the cover base URL as published by the S3 index, so the site
never hard-codes a second copy of it. Empty/absent buckets are a 404 and the
page shows the honest not-found state. Regenerate the data whenever the
DreamDB snapshot or cover inventory changes; the generated files are
committed, like the OG cards and QR assets.

**App Links.** The Android manifest declares an `autoVerify` intent filter
for `https://ani.place/catalog/`; `assetlinks.json` carries the release
signing key (from the shipped release APK) and a debug key. On a normal
Android browser the OS opens Aniplace directly when it is installed, before
the page loads. `packages/dream_core`’s `parseDreamLink` turns the URL into
the canonical `dream:<id>` link, which the shell’s existing deep-link handler
already opens. Messenger in-app browsers don't dispatch verified links, so
the shims carry `al:android:*` meta for those clients and the shell fires
one silent `aniplace://title/dream:<id>` frame on Android (installed → the
app opens the title; otherwise it fails silently and the page stays). In an
in-app browser that does not dispatch HTTPS App Links,
the page’s CTA uses an `intent://` URL with `S.browser_fallback_url` instead.

**CTA contract.** The button is the app’s play button on paper: red card,
white play medallion, uppercase eyebrow, bold target, chevron.

- **Android:** an `intent://title/dream%3A<id>#Intent;scheme=aniplace;package=place.ani;…`
  URL. If Aniplace is installed, it opens the title; otherwise the fallback
  loads `/install.html?app=aniplace&os=android&step=3&started=1&auto=1`,
  which starts the current APK and shows the instruction step.
- **Windows / macOS / Linux:** the same install URL (label
  «Установить Aniplace»), so one tap downloads the APK and opens the guide.
  Windows additionally shows a QR card for the phone.
- **iOS:** no build exists; the action is hidden and an honest note points
  the visitor to Android.
- The install page (`download.js` + `install.js`) is shared with the rest of
  the site. `auto=1` is the only new install-wizard mode: it starts the asset after a
  short release-resolution delay, and only for the title-page fallback (a QR
  or a normal wizard visit never auto-downloads). The versionless
  `/download/anime/latest` fallback in `download.js` means an immediate tap
  still gets a live file.

**Verification.** `apps/animedream/tools/site/smoke` serves the shipped tree
with GitHub-Pages-style 404 handling and checks the pretty URL, the single
shard request, the S3 cover, the desktop install hand-off and auto-download,
the Android `intent://` URL, the missing-title state, and the assetlinks
fingerprints. It needs no network.

## Manga title pages (`manga/`)

One public page per WS2-mapped manga title: bare MangaLib ids at
**https://ani.place/manga/195--naruto**, provider slugs nested with no
colon and no percent-encoding (e.g. `/manga/readmanga/martial_peak` for
`readmanga:martial_peak`) per the WS1 contract in `dream_core`
(`buildMangaCatalogLink` / `parseDreamLink`; only `[A-Za-z0-9_.-]` stays
verbatim). The old `%3A` single-file shims 404d on GitHub Pages (Pages
decodes `%3A` before lookup; Windows cannot create colon filenames), so
the nested shape is required. The page shows the cover (source-CDN
passthrough, family OG card when the map entry carries none), names,
description and genre/tag chips.

**Routing.** Same crawler-shim trick as `catalog/`, one directory over:
bare ids ship a shim at `manga/<slug>.html`, provider slugs at
`manga/<src>/<dir>.html` (generated, committed; the build prunes the
retired `%3A` single files), served with HTTP 200 for the pretty shared URL;
chat crawlers read that title's `<title>`/Open Graph tags
(`<name> — в приложении Mangaplace`, «читать в приложении Mangaplace»
tail, cover `og:image`) plus the `al:android:*` (`mangaplace://title/<slug>`,
package `place.ani.manga`) and `twitter:app:*` hooks. Human browsers follow
the instant redirect to `/manga/?path=<original>`; the shell restores the
pretty URL with `replaceState`. Anything uncovered (or the whole surface
while sources are uncrawled) falls through to `404.html` with a 404 status and
shows the honest not-found state.

**Data.** `apps/animedream/tools/site/build_manga_catalog.py` reads the
slug set from the WS2 map (`apps/mangaplace/assets/anime_manga.json`,
`{"version":1,"links":{animeId:[slugs]}}`) plus the full-catalog snapshot
(`site/catalog/manga_catalog/manga-*.json`, sharded 500/shard, written by
`tools/site/crawl_manga_catalog.py` from the reachable-source listings —
ReadManga fully, MangaLib bounded, Remanga best-effort) and the display
fields from `site/manga/data/manga_meta.json`
(`{"version":1,"titles":[{slug,name,...}]}`), then writes
`site/manga/data/titles.json` (`{"version":1,"rows":{slug:row}}`,
keyed by the raw provider slug exactly as `parseDreamLink` decodes it)
plus the shims, deleting retired ones. Slugs whose repo-relative shim
path exceeds 200 chars are excluded with a loud warning (stock Windows
git cannot check out longer paths; 29 ReadManga titlestrips hit this).
The build also writes `apps/mangaplace/assets/manga_served_slugs.json`
(`{"version":1,"slugs":[...]}`, the exact served set) — the app's share
gate reads it (skip with `--no-served-asset`):

```powershell
python apps/animedream/tools/site/build_manga_catalog.py
# or: --map <path> --meta <path> --snapshot-dir <dir> (defaults above)
```

An empty slug set is a green build publishing zero pages (the surface
stays deployable while sources are uncrawled); a non-empty set is
strict — a served slug without metadata, or without its shim after the
write, fails the build. Regenerate and commit whenever the map,
snapshot or metadata changes. `manga_meta.json` display fields come from
`tools/site/refresh_manga_meta.py` (mapped slugs, detail-fetched) merged
with `tools/site/crawl_manga_catalog.py --write-meta` (crawled long
tail, curated detail rows kept verbatim):

```powershell
python apps/animedream/tools/site/refresh_manga_meta.py
python apps/animedream/tools/site/build_manga_catalog.py --map apps/animedream/site/catalog/anime_manga.json
```

**Visibility gate (fail closed).** The manga surface has its own owner
file, `tools/anime_db/overrides/manga_visibility.json`, with the minimal
schema `{"rules": [], "removed": []}`: `removed` lists raw provider slugs,
and `rules` entries take `scope` `slug` (hide that slug), `genre`/`tag`
(purge every row carrying the label) with `id` plus optional `reason`/
`created`. The file is required — missing, malformed or unknown-scope
input fails the build. Manga rows also inherit the anime hidden set
through the WS2 map: every slug linked from a hidden anime id
(`visibility.json` tombstones/rules) is hidden. Filtered slugs are dropped
before `titles.json` and the shims are written, and a survivor aborts the
build. The build logs counts only (`visibility: hidden slugs dropped=…`);
`visibility_guard.py --check apps/animedream/site` audits the built tree
and catches a planted manga shim or `titles.json` row.

**App Links.** The Mangaplace manifest declares an `autoVerify` intent
filter for `https://ani.place/manga/` (see the `goal/manga-app-links`
stream); `assetlinks.json` carries its release signing key (alias
`mangaplace`, `C:/my/keys/fingerprint.txt`) plus the shared debug key.
On Android the OS opens installed Mangaplace directly; messenger in-app
browsers get the `al:android:*` meta, the shell fires one silent
`mangaplace://title/<slug>` frame, and the page CTA uses an `intent://`
URL with `S.browser_fallback_url` to
`/install.html?app=mangaplace&os=android&step=3&started=1&auto=1`.
`auto=1` is app-generic: it starts the current Android asset for either
app (Mangaplace resolves to null, honestly "soon", until its first
release).

## Search discovery (`robots.txt`, `sitemap.xml`)

`/robots.txt` allows every path and points crawlers at
`https://ani.place/sitemap.xml`. The sitemap is generated from the same
committed rows the pages render, and is committed too:

```powershell
python apps/animedream/tools/site/make_sitemap.py           # write sitemap.xml
python apps/animedream/tools/site/make_sitemap.py --check   # validate it
```

The script reads every `catalog/data/titles-*.json` shard and
`manga/data/titles.json` and emits `<loc>`-only entries for
`https://ani.place/catalog/<slug>-<id>`, the manga pretty paths
(`/manga/<seg>`, `/manga/<src>/<dir>`) and the static pages `/`,
`/install.html`, `/changelog.html`, `/catalog/`. Order is deterministic
(static pages, catalog by id, manga by URL); duplicate URLs or more than
50,000 entries fail the run.

The build is strict about the page set: every row must have its committed
shim, and every shim under `catalog/` or `manga/` must map back to a row —
missing and orphan files are reported with counts and a sample. `--check`
also verifies the committed `sitemap.xml` against those rows, the shims
and the canonical order, so a stale file fails instead of shipping.
Regenerate and commit both the sitemap and the shims whenever
`build_catalog.py` / `build_manga_catalog.py` publishes a new snapshot.

## Design intent

The direction is **a handmade zine for two apps**, not a dark SaaS landing:

- The mascot is the host: a sticker sheet on the hero, taped to the page,
  with a speech bubble. She is the reason the page has a face; keep her
  singular. Do not add a second character or wallpaper the page with art.
- The paper is cream, the ink is warm near-black, and the accent is the app
  red. Pink and butter are small, physical accents (tape, stamps, checkmarks),
  never large gradients.
- The hero pairs the mascot with one real catalog screen in a straight frame.
  “Место” is the red word with a hand-drawn underline; the old handmade
  greeting becomes a Caveat note (“заходи, тут уютно”).
- Aniplace and Mangaplace are two rooms on the page, not tabs. Aniplace is a
  red-headed white room with a real title-page screen; Mangaplace is a navy
  cover with a centred “soon” story and an M watermark. The asymmetry is
  intentional: one app is alive, the other is honestly not.
- Screenshots are a manga contact sheet: numbered frames, page-sheet border,
  a washi-tape corner, arrows and an `01 / 06` counter. The selected frame
  gets a red frame and red shadow, so the arrows still read as progress when
  the remaining frames are already visible. No dots, no carousel chrome, no
  “листай свайпом” explanation.
- Installation is a short three-step tease on the landing; `install.html` is
  the real app/device wizard with Android unknown-sources and Windows
  SmartScreen branches, an optional file check and a “stuck?” decision tree.
- Releases are a ledger table, not two cards. Aniplace is live; Mangaplace’s
  row and room flip from “soon” to real buttons when a release appears.
- The changelog is the same ledger continued as a ruled history: a version
  timeline per app, the latest entry open, older entries folded into
  `<details>`, and release notes set as editorial copy rather than a card grid.
- The FAQ is an editorial two-column list; the footer is a colophon with a
  “продолжение следует” note.

Keep the page free of the old template tells: numbered eyebrow labels,
identical section rhythm, equal product cards with tabs, a dots carousel,
a three-column trust row, neon glows and glass blur.

## Palette & type

| Token | Value | Role |
| --- | --- | --- |
| `--paper` | `#fdf4ec` | main ground, matches the mascot sheet |
| `--paper-2` | `#f7e9dc` | screenshot / release bands |
| `--ink` | `#2a2027` | text, borders, footer ground |
| `--red` | `#e11d48` | Aniplace actions, stamps, checks |
| `--red-deep` | `#b0133a` | small red text on paper |
| `--navy` | `#202a4a` | Mangaplace room |
| `--pink` | `#ffb6cf` | tape, footer links, selection |
| `--butter` | `#ffe4a3` | Mangaplace stamps and checks |
| `--ink-soft` | `#6d5a63` | secondary copy on paper |

- Display: **Unbounded** (500–800) — headlines, versions, step numbers.
- Body/UI: **Manrope** (400–800) — copy, controls, navigation.
- Hand: **Caveat** (500–600) — margin notes, mascot caption, footer sign-off.
  Use it for a few short lines only; it is a spice, not body copy.
- The three families are self-hosted as subset `woff2` files under
  `campaign/fonts/` (`unicode-range` split per face); there is no Google Fonts
  request, and the page must remain readable with the system fallback.

The red and navy are the app brands; keep them in step with
`apps/animedream/lib/src/brand/aniplace_brand.dart` and the Mangaplace
lockup. The old three.js hero is gone; the page is CSS + small vanilla
scripts.

## Download resolution (`download.js`)

Every download CTA is a normal link in the HTML, so the page works before
the script runs. Static links and the no-JS path use the versionless
same-origin aliases under `/download/`: `/download/anime/latest`,
`/download/anime/windows/latest`, `/download/manga/latest` and
`/download/manga/windows/latest`. Each alias starts the current stable file
on the public downloads host in a hidden frame, then opens
`/install.html` at the result step; a direct link and the install steps stay
visible if JavaScript is disabled. The public host is the `bckt` S3 row
(`S3_BASE = https://3a4bb16ee9b5156df4f9712cffe6d7a4.bckt.ru/downloads/`);
no release lookup and no version constant is involved. The legacy
`dl.ani.place` front stays available for other content, but it is not the
website's download base: Chrome treats its new hostname as an uncommon
download for the unsigned Windows installer. The script upgrades those links
in this order:

1. **S3 latest** — `<S3_BASE><app>/latest.js`, written by the admin panel's
   **Downloads** screen and loaded with a `<script>` tag into
   `window.__aniLatest[<app>]`. A publish overwrites the stable names and
   deletes every older object under that app prefix, so the script always
   describes the one current build; `latest.json` carries the same data for
   tooling. `S3_BASE` in `download.js`, `campaign.js` and `go.js` must match
   the `bckt` row's `downloadsBase` in `data/hosts/table.json` (Hosts screen).
   The legacy `releases_public_base_url` in
   `repo/tools/cover_thumbs/config/upload.json` is only the fallback when the
   Hosts table has no downloads rows.
2. **GitHub** — only when S3 has no usable manifest (404, bad body or a
   network error). Aniplace hub: `bloomstick/aniplace-releases`; Mangaplace
   hub: `moeplace/mangaplace-releases`.
- Cached in `sessionStorage` for 30 minutes after either source resolves;
  8-second timeout per request. The key was bumped to `v4` so a cached
  GitHub-only or `dl.ani.place` resolution cannot outlive the bckt switch.
- The bucket does **not** need CORS: `latest.js` is loaded as a script, which
  browsers do not subject to the cross-origin fetch rules. `latest.json` is
  still published for tooling and for any client that fetches it; those
  readers need the usual `Access-Control-Allow-Origin`.
- On API failure, the versionless `/download/...` aliases are painted and
  cached; they always start the current build and then open the install
  guide, so no constant needs bumping when a release rotates filenames.
  `latest.js` still fills version, date, size, SHA and release links whenever
  it resolves.
- Mangaplace stays **soon** until a release with an APK or Windows asset
  exists, then the room, the ledger row and the wizard flip to real buttons
  automatically. No code change is needed on the first Mangaplace release.

`data-dl-app` + `data-dl-os` are the CTA contract; `data-release-app` +
`data-release-field` fill version, date, sizes, release URL, SHA URL and
watch URL. `<html data-platform>` carries the detected OS (the early inline
script sets `android` before the stylesheet so Windows offers never flash
on a phone).

- `data-dl-icon` swaps the CTA glyph to the target platform
  (`i-android` / `i-windows`; generic download when there is no direct file).
- `data-dl-ready="1"` marks a CTA with a real asset. A normal click opens
  that file in a separate tab and opens
  `install.html?app=…&os=…&step=3&started=1`; the result shows the
  “Скачивание началось. Не скачивается? Повторить” note as a full-width
  strip directly above the wizard card. Opening the guide
  in the current tab must never cancel the attachment, which is why the file
  gets its own tab. If the popup is blocked, a hidden frame starts the file
  before the guide navigation.
- The install result and retry are normal `target="_blank"` links; they
  reveal the started note and let the browser start the file in a new tab.
  Modifier clicks keep the browser’s own behaviour.
- On Android the landing hides every Windows file/offer and the wizard skips
  the device step; desktop (Windows/macOS/Linux) keeps the Android/Windows
  choice. `data-os-only="windows"` and `data-dl-platform="windows"` are the
  CSS hooks.

**Windows asset matching:** the resolver accepts both
`*-windows-setup.exe` and `*-windows.zip`, because the release pipeline has
shipped both. The UI labels the asset by `kind`; keep the install copy
generic enough for either.

## Site analytics (Umami)

The public pages report to a self-hosted, cookieless Umami instance at
`https://stats.ani.place`; nothing is sent to a third party. `analytics.js`
loads the tracker and exposes `window.aniTrack(name, props)`.

- **Operator setup:** the `ani.place` website is created in the self-hosted
  Umami instance and its ID is set in `UMAMI_WEBSITE_ID`. If the instance
  is rebuilt, recreate the website and update the constant; an empty ID
  keeps the helper a no-op.
- **Shells only:** `index.html`, `install.html`, `changelog.html`,
  `campaign/index.html`, `go/index.html`, `catalog/index.html` and
  `manga/index.html` include the script. Per-title catalog/manga shims and
  `404.html` never do; their behaviour is unchanged.
- **Events:** `pageview` (sent explicitly; the tracker's automatic pageview
  is disabled so the queued stream stays ordered), `download_click`
  (`app`, `os`, `version`), `store_click` (`app`, `store`), `install_step`
  (`app`, `os`, `step`) and `outbound_click` (`github` / `telegram`).
  `download.js`, `install.js`, `campaign.js`, `go.js` and Telegram mode add
  the events without changing release resolution or fallbacks.
- **Attribution:** `?ref=` and `?utm_source=` are captured into
  `sessionStorage` (`ani.attribution.v1`), attached to every event and
  appended to install links, including dynamically generated ones. No
  cookies and no long-lived storage are used.
- **No live network in tests:** set `window.__ANI_ANALYTICS__ =
  { websiteId, host }` before `analytics.js` runs to point the loader at a
  stub. The smoke test uses this; production keeps the constants above.

## Changelog page (`changelog.html`)

The «Что нового» page is a public, Russian-only history of versions. It is
static HTML plus `changelog.js`; there is no build step.

- **Source:** exactly two GitHub endpoints, both with `per_page=10`:
  `bloomstick/aniplace-releases` and `moeplace/mangaplace-releases`. The
  request sends `Accept: application/vnd.github+json` and aborts after 8s.
  Drafts and prereleases are skipped; the remaining releases are sorted
  newest-first.
- **Cache:** parsed releases live in `sessionStorage` under
  `place.changelog.v1` for 30 minutes. This is a separate key from
  `download.js` (`place.releases.v4`), so the two features cannot poison
  each other. Failures are not cached, so the next visit can retry.
- **Fallback:** the source note and both GitHub release links are static
  HTML, and a `<noscript>` note points no-JS visitors at both release
  feeds. A failed or rate-limited API renders a compact per-app “GitHub не
  ответил” state with its own release link — never an empty page or an
  error wall. Mangaplace with no public releases says so honestly and
  links to its GitHub releases.
- **Safe Markdown:** release bodies are untrusted. `renderMarkdown()`
  escapes the entire body first, then adds only its own markup for ATX
  headings, paragraphs, unordered/ordered lists, bold, italic, inline
  code, http(s) links, fenced code and line breaks. Raw HTML is never
  parsed; link URLs are restricted to `http:`/`https:` and normalized with
  `new URL()`. The release link itself only accepts `https://github.com/…`
  and otherwise falls back to the app’s releases page. Keep this order if
  the renderer changes.
- **Header download:** the page deliberately uses a plain `install.html`
  link, not the `data-dl` hook. It therefore does not load `download.js`
  and makes no extra API calls; platform-aware direct downloads remain on
  the landing and install pages. `app.js` is included so the mobile menu
  and scroll reveals work.
- **Footer:** «Что нового» sits in the «Ещё» column on `index.html`,
  `install.html` and the page itself; the current page carries
  `aria-current="page"`. The footer app icons link back to their rooms.

## Install wizard (`install.js`)

- Query contract: `install.html?app=aniplace&os=android`. Both params deep-link
  straight to step 3, which is what shared links use. The wizard also writes
  `&step=N`, so a refresh keeps the stage the visitor was on instead of
  jumping to the finished guide. A landing CTA adds `&started=1`; the result
  then shows the download-started strip above the wizard and the retry link.
  The wizard scroll keeps that strip in view when it appears.
- On Android the device step is removed: the progress becomes
  `01 Приложение` / `02 Инструкция`, the result is always the APK, and the
  header download always targets Android. On desktop the three-stage flow
  (app / device / guide) stays.
- `app=mangaplace` is selectable and explains the coming-soon state; it does
  not pretend a build exists.
- The result header, file name, size, download target, SHA link and checksum
  command all follow the selected app/device and the resolved release.
- Android + Aniplace results also show the “Или из RuStore” link; Windows
  hides it.
- Copy buttons use the Clipboard API with an `execCommand` fallback for older
  WebViews.
- No JS: the wizard is hidden and a static short guide remains visible.

## Generated assets

```powershell
python apps/animedream/tools/site/build_catalog.py  # catalog/data/titles-*.json shards
python apps/animedream/tools/site/build_manga_catalog.py  # manga/data/titles.json + per-slug shims (map + catalog snapshot; zero pages while both are empty)
python apps/animedream/tools/site/make_og.py       # family OG card + 64px favicon
python apps/animedream/tools/site/make_campaign_og.py  # campaign/og-campaign.png + go/og-go.png
python apps/animedream/tools/site/make_campaign_qr.py  # campaign/qr-android.svg + go/qr-android.svg
python apps/animedream/tools/site/make_campaign_screens.py  # 320/480 mockup renditions for campaign/ and go/
npx --yes esbuild apps/animedream/site/campaign/campaign.css --minify --outfile=apps/animedream/site/campaign/campaign.min.css
npx --yes esbuild apps/animedream/site/campaign/campaign.js --minify --outfile=apps/animedream/site/campaign/campaign.min.js
npx --yes esbuild apps/animedream/site/go/go.css --minify --outfile=apps/animedream/site/go/go.min.css
npx --yes esbuild apps/animedream/site/go/go.js --minify --outfile=apps/animedream/site/go/go.min.js
python apps/animedream/tools/site/make_qr.py       # assets/qr-install.svg
python apps/animedream/tools/site/make_grain.py    # assets/grain.png
python apps/animedream/tools/site/make_mascot.py   # assets/mascot.webp + mascot-360.webp
python apps/animedream/tools/site/make_app_shots.py --shots-dir <captures>
# ^ trims status/gesture bars from the raw 1080x2400 device shots
#   (raw captures are not committed: personal library; see store README)
```

`make_og.py` downloads Unbounded + Manrope into `tools/site/.assets`
(gitignored) on first run. Re-run it after a palette, headline or mascot
change; the PNG is committed. The QR points at
`https://ani.place/install.html`.

## Anime ↔ manga link map (`catalog/anime_manga.json`)

`catalog/anime_manga.json` maps DreamDB anime ids to manga provider slugs
for the future anime→manga cross-link:
`{"version":1,"links":{"13867":["7965--chainsaw-man"]}}`. Slug forms match
the app's qualified slugs (see `manga_source.dart` in Mangaplace): bare
`NNNN--slug` (MangaLib), `remanga:<dir>` (Remanga),
`readmanga:<linkName>` (ReadManga). The seed (2026-11-25) links 110 of the
3,750 manga-source anime rows, backed by 1,122 cached manga records; the
rest are triaged in `link_report.json` with their best sub-threshold
candidates for manual confirmation.

| File | Purpose |
|---|---|
| `catalog/anime_manga.json` | the map (`{"version":1,"links":{...}}`, numeric-sorted keys) |
| `catalog/link_report.json` | summary counts + `unresolved` + `dead` (pruned) slugs |
| `catalog/links_override.json` | manual `links` (always win) + `exclude` (kill a wrong fuzzy hit) |
| `catalog/manga_snapshot/snapshot.json` | checked-in manga search cache |
| `tools/site/link_anime_manga.py` | the kept builder (next to `build_catalog.py`) |

Rerun (from the repo root):

```powershell
python apps/animedream/tools/site/link_anime_manga.py --live --top 50  # refresh snapshot, then rebuild
python apps/animedream/tools/site/link_anime_manga.py          # offline rebuild (no network)
python apps/animedream/tools/site/link_anime_manga.py --prune  # validate links, drop dead slugs
```

Matching: manga-source rows only (`isMangaSourceLabel` rule), manual
override first, then Shikimori/MAL id join, then normalized-name fuzzy at
`--threshold` (default 0.85); below threshold the anime stays `unresolved`.
Offline reruns are byte-identical (sorted keys, no timestamps). MangaplaceApi
is deliberately not used; Remanga search sits behind DDoS-Guard and 403s from
some networks (recorded in the report, never fatal).

## Screenshots

`assets/shots/app-*.webp` are 720×1384 straight crops of the original
1080×2400 device captures (status and gesture bars trimmed, no perspective,
no marketing phone frame). The raw captures are deliberately not committed
because they can contain the tester's personal library; the RuStore
marketing frames (`docs/store/rustore/01-catalog.png` …) are a separate
store artifact, not the site source.

`campaign/mockups/*.webp` (and their `go/mockups/` copies) are exported from
the cozy-modern design concept in
`docs/static/design/aniplace-cozy-modern/`, not shipped-app captures. The
campaign and go pages call them «макеты» and keep the family hub's real captures
separate; do not present the concept exports as device screenshots.

Mangaplace frames (`assets/shots/mp-*.png`) are byte-identical copies of the six
R4b RuStore frames (`apps/mangaplace/docs/store/rustore/01-catalog.png` …):
store composition (background, headline) with real app UI inside — not drawn
mockups. Do not add drawn mockups; when straight Mangaplace captures land,
prefer them over the store frames.

## Deploy

`ani.place` is GitHub Pages from **`bloomstick/aniplace-site`** (source:
`main` / root, `CNAME` = `ani.place`). Mirror this folder over a checkout of
that repo, keep its `CNAME`, then commit and push:

```powershell
robocopy apps/animedream/site <aniplace-site> /MIR /XD .git /XF CNAME
# /MIR makes the checkout an exact mirror: a title retired or renamed in
# source loses its page (and its catalog/<slug>-<id>.html shim) on the
# mirror too. /E only copied, so retired pages stayed live and crawlable.
# /MIR deletes anything in <aniplace-site> that is not in source — that is
# why CNAME stays excluded above (and stays committed in the mirror repo):
# without the exclusion the custom domain would be deleted and ani.place
# would drop.
# Hidden files still copy: .nojekyll and .well-known/assetlinks.json
# are required for App Links verification.
git -C <aniplace-site> add -A
git -C <aniplace-site> commit -m "Deploy family hub from dream-monorepo"
git -C <aniplace-site> push origin main
```

After deploying, audit that the mirror really matches source (GitHub API,
no token needed; exit 1 means stale pages are still live):

```powershell
python apps/animedream/tools/site/audit_mirror.py
python apps/animedream/tools/site/audit_mirror.py --json
python apps/animedream/tools/site/audit_mirror.py --hidden '[1234, 5678]'
```

`stale` lists files still on the mirror but gone from source; `--hidden`
additionally fails on a leftover `catalog/<slug>-<id>.html` shim for a
retired id.

After the first deploy, verify the App Links file publicly:
`https://ani.place/.well-known/assetlinks.json` must return 200 JSON (not
404 HTML). If it does not, `.nojekyll` did not reach the published repo root
or the hosting root differs from the domain root.

The old standalone Mangaplace landing (`apps/mangaplace/site`) is retired and
deleted. The hub carries the Mangaplace presentation in-page. To consolidate,
point that subdomain at `https://ani.place/#mangaplace` (or a small redirect
page); do not keep two drifting Mangaplace landings.

## Local preview

```powershell
cd apps/animedream/site
python -m http.server 8000
# open http://localhost:8000/ or /changelog.html
# title page (plain python server has no 404 bridge):
# http://localhost:8000/catalog/?path=/catalog/kovboy-bibop-1
```

Use the smoke test's Pages-style server to exercise the real pretty URL
(`/catalog/kovboy-bibop-1`, served from the title's shim) and the `404.html`
bridge for unknown ids.

## Smoke test

`apps/animedream/tools/site/smoke` drives the shipped pages in headless
Chromium against a local server with GitHub-Pages path handling
(`/campaign/`, `/go/` and extensionless `/install`) and stubs every S3/GitHub response,
so it needs no credentials and no network:

```powershell
cd apps/animedream/tools/site/smoke
npm install
npx playwright install chromium   # first time only
npm test
```

It asserts that the campaign and go CTAs start the APK and land on `/install`'s final
step with «Скачивание началось», that `download.js`, `campaign.js` and `go.js` take
version, size, SHA and links from `latest.js` first, and that they fall back
to the GitHub API when that manifest is missing, malformed or has no APK. The
title-page block serves the pretty URL like GitHub Pages (now HTTP 200 from
the per-title shim, which the browser follows into the shell), checks the
crawler shim tags (app-naming title, cover `og:image`, `al:android:*` hooks)
for every shard row including the shared season-2 title, checks the single
shard request and S3 cover, exercises the
desktop install hand-off and its automatic APK start, checks the Android
`intent://` URL, the silent auto-open frame and the missing-title state, and
validates the App Links fingerprints, `.nojekyll` and the known-good download
fallback. It also covers search discovery: `/robots.txt` and
`/sitemap.xml` serve 200, the sitemap parses as XML, lists every row plus
the hub, repeats no URL and never names an id missing from the shards;
`/catalog/` serves 200 with its own canonical and 400 title links, with and
without JavaScript. The analytics block asserts the shell includes, the
no-op state while the website ID is empty, queue flushing through a stubbed
`stats.ani.place/script.js`, and `download_click`/`store_click` payloads
carrying the session `ref`. With a real
`tools/cover_thumbs/config/upload.json` present (or `--config <path>`), it
also checks the site's S3 base against the admin publisher's derived public
base. See the smoke test's `README.md` for flags and scope.

## Pending

- Deploy the hub to `bloomstick/aniplace-site` and decide the retired
  Mangaplace subdomain redirect.
- Mangaplace is live: the room, ledger row and wizard resolve from
  `moeplace/mangaplace-releases` via `download.js` (S3 first, GitHub fallback).
- The old `banner-hero.png`, `group-greeting.png`, `mio.webp` and
  `poster-dream.webp` are still unused by the hub (only `mascot.png` is the
  live host). Keep them only if another page still references them,
  otherwise remove in a cleanup pass.
