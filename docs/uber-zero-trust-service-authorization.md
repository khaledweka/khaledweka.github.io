# Uber Zero Trust service-to-service authorization (blog)

Published as: `/blog/uber-zero-trust-service-authorization.html`

Source: `src/content/blog/uber-zero-trust-service-authorization.md` (`raw: true`) and `src/content/raw/uber-zero-trust-service-authorization.html`. Page-only styles live in `src/content/raw/uber-zero-trust-service-authorization.css`.

**Summary:** Bilingual reading (Egyptian Arabic + English) of Uber’s 18 December 2026 post [Scaling Service-to-Service Authorization at Uber](https://www.uber.com/us/en/blog/service-to-service-authorization/). Covers Charter policies, config distribution, Envoy Manager translation, per-host Envoy RBAC, shadow-mode discovery via M3 metrics, fan-in/fan-out fleet patterns, canary enforcement, and production scars (unseen campaign paths, connection churn, deterministic policy translation). Inline diagrams are original; they are not copies of Uber’s figures. The page uses the existing `data-post-lang-tabs` UI, Arabic first.

**Asset:**

- `public/assets/blog/uber-zero-trust-authz-cover.png` — cover / listing thumbnail (Envoy gate, allow vs deny)

Each language panel includes a vocabulary section (`#vocab-ar` / `#vocab-en`) with short definitions for the technical terms used in the article, such as mTLS, SPIFFE, RBAC, and shadow denial. The first use of each term in that panel links to its definition. A `#vocab-en-…` or `#vocab-ar-…` hash opens the matching language tab.

**Last updated:** 2026-12-19
