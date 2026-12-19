# VerifiedYojana.com — Mandatory SEO & URL Standards

Every new page, template, or record published on VerifiedYojana.com MUST follow these standards:

1. **Canonical URLs (`<link rel="canonical">`)**:
   - Every public page must render a self-referencing canonical URL using `PUBLIC_SITE_URL` (`https://verifiedyojana.com` in production).
   - Bilingual alternates (`hreflang="en"`, `hreflang="hi"`, `hreflang="x-default"`) must be rendered on all public pages.
   - Internal/utility routes (`/admin`, `/search` with arbitrary filter combinations) must set `noindex = true` (`<meta name="robots" content="noindex, follow">`).

2. **Structured Data (`Schema.org` JSON-LD)**:
   - Homepage (`/`): `WebSite` with `SearchAction` (`PotentialAction` targeting `/search?q={search_term_string}`).
   - Schemes & Scholarships: `GovernmentService` schema with `serviceType`, `provider`, `areaServed`, and `url`.
   - Government Jobs: `JobPosting` schema with `title`, `hiringOrganization`, `datePosted`, `validThrough` (when `lastDate` exists), and `jobLocation`.
   - Official Updates: `NewsArticle` schema with `headline`, `datePublished`, `dateModified`, and `publisher`.
   - All listing & detail pages: `BreadcrumbList` schema.

3. **XML Sitemap & Robots**:
   - `/sitemap.xml` dynamically includes all `reviewStatus = 'published'` records from PostgreSQL.
   - `/robots.txt` disallows `/admin` and `/api/` and references `/sitemap.xml`.

4. **On-Page Hierarchy & Core Web Vitals**:
   - Exactly one `<h1>` per page, semantic `<main>`, `<nav>`, `<article>`, `<section>`, and zero overlapping buttons on mobile or desktop.
