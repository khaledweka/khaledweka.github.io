# Portfolio Site Documentation

GitHub Pages portfolio and blog for Khaled Alwakeel. Astro builds the pages from `src/`; shared CSS and JS stay in `public/`.

## Site Structure

```
khaledweka.github.io/
├── src/
│   ├── pages/
│   │   ├── index.astro         # Home (English)
│   │   ├── ar/index.astro      # Home (Arabic, RTL)
│   │   ├── blog/               # Blog listing and /blog/[slug] routes
│   │   └── ar/blog/            # Arabic blog listing
│   ├── content/
│   │   ├── blog/               # One markdown entry per post (listings and routes)
│   │   └── raw/                # HTML fragments for posts marked raw: true
│   ├── layouts/                # Base.astro, Post.astro
│   ├── components/             # PostEntry, PostIndex, HomeSide, header, footer and other page parts
│   └── data/                   # posts, topics, start-here, format, post-body, site, xml
├── public/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   └── main.js
│   └── fonts/
└── docs/
    ├── portfolio-site.md
    ├── database-indexes-and-caching.md
    ├── uber-zero-trust-service-authorization.md
    └── fintech-logistics-architecture.md   # Reference architecture summary
```

Post **bodies** are not translated, except bilingual posts (`lang: bi`), which hold Arabic and English in one article.
`/ar/` contains no post files; its listing links back into `/blog/`. Each listing entry shows ع, EN or both.
Bilingual posts open in the reader's language (saved choice, then browser language).

## How to Add Blog Posts

Home, `/blog/`, and `/ar/blog/` all read `getAllPosts()` in `src/data/posts.ts`. The
blog-post count is `posts.length`. Do not hand-edit those lists.

1. Add `src/content/blog/<slug>.md` with the collection frontmatter (`title`, `excerpt`,
   `date`, `lang`, and Arabic card fields when the listing needs them). `topics` takes ids
   from `src/data/topics.ts`; the first one is shown in listings. `subtitle` is optional.
2. For a preserved HTML article, set `raw: true` and put only the article body in
   `src/content/raw/<slug>.html`: no `<article>`, header, share buttons, back link or
   comments block. Page-only CSS goes in `src/content/raw/<slug>.css`. A bilingual raw post
   needs `<div id="section-ar" …>` followed by `<div id="section-en" …>`.
3. Images go in `public/assets/`. `image` in frontmatter is the absolute `/assets/...` path
   of the preview picture for link previews (and the cover if the post leads the listing).
   Images inside the article can stay relative (`../assets/...`) because the page is served
   at `/blog/<slug>.html`.
4. Headings get ids automatically; the contents list appears from 3 headings up.

A raw HTML file with no matching `.md` entry is not published.

## Blog Listing

The newest 7 posts show as large entries; older posts are one-line rows grouped by year.
Filters use `?topic=` and `?lang=` in the query string, so a filtered list can be shared.

## Home Side Column

`src/components/HomeSide.astro` shows two blocks beside the articles on both home pages. On screens
narrower than 76em (1216px) they drop under the articles.

- **Topics**: counted from the posts at build time, most articles first. Nothing to edit.
- **Start here**: to change the picks, edit the list in `src/data/start-here.ts`. Each item is a file
  name from `src/content/blog` without `.md`, shown in that order. A wrong name, or a post with
  `hidden: true`, stops the build with a message that names it.

## Page Width

`.container` in `styles.css` sets the page to 78rem. Article text, its contents list and the comments
under it keep their own narrower widths, so lines stay readable.

## Languages (AR / EN) and RTL

English is served from the root; Arabic from `/ar/`. Both trees share one stylesheet.

- **Direction** — Arabic pages set `<html lang="ar" dir="rtl">`. `css/styles.css` uses
  CSS **logical properties** (`padding-inline-start`, `border-inline-start`,
  `inset-inline-start`, `text-align: start`) so the layout mirrors automatically.
  When adding CSS, prefer logical properties over `left`/`right` — physical ones do
  not mirror and will break the Arabic layout.
- **Fonts** — self-hosted in `public/fonts`. Markazi Text for headings in both scripts; IBM Plex Sans
  and IBM Plex Sans Arabic for the interface and Arabic articles; Source Serif 4 for English
  articles; IBM Plex Mono for code only. Code blocks are pinned to `direction: ltr`.
- **Language detection** — a small inline script in the `<head>` of the four index pages (home and listing, both languages); posts never redirect (it must run
  before render to avoid a flash of the wrong language) reads `localStorage.lang`;
  with no stored value it falls back to `navigator.languages` and redirects to the
  counterpart URL. It stores the detected value **before** redirecting, so a visitor
  never bounces more than once.
- **Manual switch** — the `.lang-switch` control in the header stores an explicit
  choice in `localStorage.lang`, which always wins over browser detection.
  `counterpartPath()` in `js/main.js` maps a URL to its twin; the inline head script
  duplicates that logic, so **keep the two in sync** if the URL scheme changes.
- **Known limitation** — an English-browser visitor who opens a shared `/ar/` link
  with no stored preference is redirected to the English page. Clicking the switcher
  once makes the choice sticky.
- **Comments** — `js/giscus.js` reads `document.documentElement.lang`, so the widget
  renders in Arabic on `/ar/` pages. Giscus maps threads by `pathname`. Each post has one thread, at
  `/blog/<slug>.html`. `/blog/` and `/blog/index.html` share one thread.
- **`hreflang`** — The four index pages declare en, ar and x-default; posts declare only their own address. The host is `SITE` in `src/data/site.ts`.

## Blog Images (Singleton Post)

For the "Why Servers Crash" blog post, copy your two slide images to:
- `public/assets/blog/singleton-problem.png` (first slide: problem & solution)
- `public/assets/blog/singleton-solution.png` (second slide: problem → solution → considerations) Recommended size: 400x400px or larger (square).

## How to Update CV Content

Edit both `src/pages/index.astro` and `src/pages/ar/index.astro`.

- **About**: `.intro` (role, tagline, `.contact-list`) plus the `.about-text` paragraph under Experience.
- **Experience**: Edit the `.timeline` section; each `.timeline-item` is one role.
- **Skills**: Edit the `.skills-grid`; each `.skill-category` has a title and `.skill-tags`.
- **Certifications**: Edit the `.cert-grid`.

## Homepage stats

The home page shows badges under the contact details (`ProfileStats.astro`) and a small row in the footer (`Footer.astro`, home only). Counters count only on `khaledweka.github.io` (`IS_LIVE` in `js/main.js`); add a custom domain there if one is set up. Constants live at the top of `js/main.js` (`GITHUB_PAGES_*`, `GITHUB_USER_*`, `COUNT_API_BASE`, `COUNT_*`). Counters use [Abacus](https://abacus.jasoncameron.dev/) (same `/hit` and `/get` shape as the old CountAPI); the former `api.countapi.xyz` host no longer resolves.

| Stat | Source |
|------|--------|
| **Page views** (badge) | Abacus `hit` key `homepage` on each home load (`initVisitorCounter`). External hit-badge images (e.g. hits.seeyoufarm) were removed: they often fail due to ad blockers, **503** responses, or third-party outages. |
| **GitHub followers**, **Repositories** (badges) | One GitHub GET `/users/{owner}` (`initGithubUserStats`): `followers` and `public_repos`, kept in `localStorage` key `github-user` for 1 hour. |
| **Articles** (badge) | `posts.length` at build time. |
| **Follow on X** (badge) | Plain link, no number. |
| **Blog views** (footer) | Abacus key `blog-views-total`: `get` on the home page (`initBlogViewsDisplay`); `hit` on every load of a URL whose path matches `/blog` (`initBlogViewsIncrement`). Counts aggregate blog section page loads, not uniques. Before any blog page has loaded, `get` returns 404 and the UI shows **0**. |
| **Site updated** (footer) | GitHub GET `/repos/{owner}/{repo}` (`initGithubRepoStats`): `pushed_at`. |

If Abacus or GitHub fails, the affected badge stays hidden and the affected footer stat shows **—**. With scripts off, only Articles and Follow on X show. `.js .profile-stats` in `styles.css` reserves the rows the late badges need on narrow screens; adjust it if badges are added or removed. Abacus rate limit: **30 requests per 10 seconds per IP**. GitHub unauthenticated limit is about **60 requests/hour per IP**. Change `GITHUB_PAGES_OWNER` / `GITHUB_PAGES_REPO` in `main.js` if the repo moves.

**Other ideas:** privacy-friendly analytics (e.g. GoatCounter) in `<head>`, or Shields.io badges instead of live API calls.

## Theme System

- Dark/light mode toggle in the header.
- The inline script in `Base.astro` sets the theme before the page paints; the choice is saved
  only when the visitor uses the toggle, under `localStorage` key `theme` (language uses a
  separate `lang` key, so switching language preserves the chosen theme).
- First visit uses `prefers-color-scheme` if no stored preference.
- **Colours:** variables at the top of `public/css/styles.css`. Inside diagrams `--color-accent`
  becomes indigo, because the brick-red accent would look like `--color-danger`.
- **Calligraphy:** the name in the header of Arabic pages is `src/components/NameCalligraphy.astro` (outlines,
  with the real text beside it for screen readers). The faded letters behind the top of every page are
  `public/assets/calligraphy-letters.svg`, placed by `body::before` in `styles.css`. Both are drawn from the
  font Layla Diwani by Mohammed Isam (SIL Open Font License, text in `public/fonts/OFL-layla-diwani.txt`),
  with thickened, smoothed strokes and a redrawn alif. The font file itself is not on the site.

## Feeds and Sharing

- `/rss.xml` and `/sitemap.xml` are built from the post list; `/robots.txt` points to the sitemap.
- Open Graph and Twitter tags come from `Base.astro`. `image` in a post's frontmatter is its preview
  picture; the default is `/assets/og-default.png`.

## Deployment to khaledweka.github.io

For the site to be live at **https://khaledweka.github.io**, the repository must be under the GitHub account `khaledweka` and named `khaledweka.github.io`.

### Steps

1. Push to `main`:
   ```bash
   git push origin main
   ```
2. On GitHub: Settings → Pages → Source: GitHub Actions. Every push to `main` runs `.github/workflows/deploy.yml`, which builds and publishes `dist/`.

## Custom Domain

Set the domain in **Settings** → **Pages** and configure DNS. Then update `SITE` in `src/data/site.ts`, `site` in `astro.config.mjs`, the sitemap address in `public/robots.txt`, and `IS_LIVE` in `public/js/main.js`.
