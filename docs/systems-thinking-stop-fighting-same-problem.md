# Systems Thinking: Stop Fighting the Same Problem

Bilingual blog post (Egyptian Arabic + English) on systems thinking applied to recurring production and engineering problems.

## Files

| Path | Role |
|------|------|
| `src/content/blog/systems-thinking-stop-fighting-same-problem.md` | Collection entry (`raw: true`, bilingual card) |
| `src/content/raw/systems-thinking-stop-fighting-same-problem.html` | Article fragment (lang tabs: AR default, EN) |
| `src/content/raw/systems-thinking-stop-fighting-same-problem.css` | Table and numbered-level styles |
| `public/assets/blog/systems-thinking-iceberg.jpg` | Event / Pattern / Structure iceberg |
| `public/assets/blog/systems-thinking-bathtub.jpg` | Stock / Inflow / Outflow bathtub |
| `public/assets/blog/systems-thinking-bottleneck-leverage.jpg` | Bottleneck + leverage split diagram |

## Listing registration

The home pages and both blog indexes read `getAllPosts()`. The Arabic listing shows the bilingual badge because `lang` is `bi`. Published URL: `/blog/systems-thinking-stop-fighting-same-problem.html`.

## Content outline

1. Event, Pattern, Structure (iceberg) — recurring production timeout
2. Sand pile vs system; Stock vs Flow (bathtub) — tech debt, PR queue, deploys
3. Reinforcing loops, balancing loops, delays — hotfixes, on-call, metrics lag
4. Limits to growth, bottlenecks, leverage points — DB/CPU, hot path, SLO alerts
5. Systems over goals, setup → behaviour, fixes that fail, slack
6. Two worked examples (same timeout every week; sprint full, nothing finishes)
7. Four change levels: amounts → habits → rules → aim

## Notes

- Uses existing `data-post-lang-tabs` UI from `js/main.js` (same pattern as `beyond-solid-clean-architecture-components.html`).
- Framing is software engineering / production reliability, not personal finance.
- Published date: 15 December 2026.
