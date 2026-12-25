# Weekly blog workflow (growxtech-it.us)

This is the runbook a fresh Claude session follows once a week to publish
3 new blog posts safely. It assumes only this repo (cloned) and normal
internet/browser access — no memory of any past session.

## Why this exists

Netlify Drop deploys are atomic full-site replacements: whatever files you
upload become the entire live site, and anything you don't include is
deleted. A fresh session with no copy of the current site could wipe pages
by accident. This repo is the safety net: it is always a complete, current
mirror of the live site, so cloning it gives a fresh session everything it
needs to add 3 posts and redeploy without losing anything.

## Steps

1. **Clone the repo** to a scratch working directory, then install the
   page-design build tools once: `npm ci --prefix design` (Node.js 18+).
   Pages use the light design in `design/` (see `design/README.md`):
   `render_post()` / `render_course()` and the hub scripts run it for you.
2. **Check `scripts/posts_registry.json`** for the slugs/titles/categories
   already published, so the 3 new topics don't repeat one.
3. **Research 3 new topics.** Same standard as every post so far: real,
   named, credible, current sources only (BLS, Jobscan, LinkedIn Economic
   Graph, HBS, ZipRecruiter, CompTIA, etc. are all fair game — find fresh
   ones too). No fabricated statistics, no invented studies. If a claim
   can't be traced to a real source, cut it. Good categories to rotate
   through: Resume & ATS, Job Market, LinkedIn, Interviewing, Salary &
   Negotiation, Referrals & Networking, Remote Work, Career Change,
   Certifications, Visa/H1B-adjacent (general market facts only, no legal
   advice — Growx does not give immigration advice).
4. **Write each post** as 1000-1400 words of real prose, following the
   structure of the 3 existing posts (h2 sections, one `.pullout` callout
   with a caveat or myth-buster, a closing paragraph that links to
   `/services` or `/contact` naturally, a numbered sources list of every
   citation used).
5. **Render the HTML** using `scripts/blog_template.py`'s `render_post()` —
   do not hand-write the HTML shell, only supply the per-post fields. Write
   the output to `<slug>.html` at the repo root.
6. **Insert the 3 new posts at the START of `scripts/posts_registry.json`**
   (the registry is newest-first) with slug, title, category, date_iso
   (today), date_display, read_time (~200 words/min), excerpt (1-2 sentence
   card blurb, hand-written, not copy-pasted from the lede).
   - **Pick a cover photo for each new post.** Use only an Unsplash
     License image (images.unsplash.com) or a Pexels License image
     (images.pexels.com), never one copied from another site. It must match
     the topic: market news = charts or trading screens, a court ruling or
     decision = courthouse or gavel, visas = passports or travel, OPT/CPT =
     students, a city guide = that city's skyline, layoffs = an empty
     office, ATS/resume = laptop and resume, AI = code. No text in the photo.
     Make it match the others with
     `python3 scripts/make_cover.py photo.jpg assets/insights/covers/<slug without "blog-">.webp`
     (16:9, 1200px wide, Growx navy duotone, WebP under 150KB). Add an entry to
     `assets/insights/covers/credits.json` (file, post, alt, source,
     image_url, photographer if known, license). Then give the registry
     entry `"cover": {"src": "/assets/insights/covers/<file>.webp", "alt": "short description"}`.
     If a post has no `cover`, the `/insights` card falls back to a topic
     photo chosen by keyword in `design/ext/Blog.js` (`TOPICS`), so a card is
     never blank, but a post's own photo is better.
     Then run `python3 scripts/make_og.py`: it writes the 1200x630 JPG share
     image (`assets/insights/og/<slug>.jpg`) that `design/convert.js` puts in
     the post's og:image, twitter:image and BlogPosting `image`. convert.js
     stops with an error if that JPG is missing.
7. **Regenerate the hub page:** `python3 scripts/gen_hub.py` (writes `insights.html` and refreshes the `/blog` → `/insights` redirects in `_redirects`)
8. **Update sitemap.xml:** `python3 scripts/update_sitemap.py`
9. **Update llms.txt:** `python3 scripts/update_llms.py`
   - **Update RSS feed:** `python3 scripts/update_feed.py` (regenerates `feed.xml`; Zapier watches it to auto-share new posts to the LinkedIn company page — never change an existing post's slug, or it gets re-shared)
9b. **Internal links and search titles:** `python3 scripts/internal_links.py`
    (topic-related "Keep reading" cards, city guide links on location pages,
    free-tool lines on OPT/visa and resume posts), then
    `python3 scripts/seo_titles.py` (short " | Growx Tech IT" post titles and
    the query-matched titles/descriptions in `scripts/seo_overrides.json`).
    Both are safe to re-run. Add a new city guide's location page to
    `CITY_POSTS` in `internal_links.py`.
    Then `python3 scripts/add_faqs.py` (visible FAQ + FAQPage JSON-LD for the
    posts in `post_faqs.json` and the course guides in `course_guides.json`;
    answers only from facts already in the page or its cited official source).
10. **Validate everything:** `python3 scripts/validate.py` — must print
    `ALL CHECKS PASSED` before continuing. Fix anything it flags.
11. **Zip the deploy set** — every file at the repo root and in `assets/`
    and `netlify/`, EXCLUDING `.git/`, `report/`, `apps-script/`, and
    `scripts/` and `design/` themselves (those aren't part of the live site).
12. **Deploy via Netlify Drop**, using Chrome browser automation:
    - Navigate to `https://app.netlify.com/projects/steady-pixie-171422/deploys`
      (NOT the generic netlify.com/drop — that would create a new site).
    - Use `find` to locate the "browse files to upload" file input in the
      drop zone.
    - Upload the zip via `file_upload` (the file must first be somewhere
      shared with the session, e.g. `/mnt/user-data/outputs/`).
    - Wait for "Your deploy completed successfully" and check the deploy
      summary shows the expected file count changed.
13. **Verify live:** fetch `/insights` and at least one new post URL, confirm
    they render (title, dates, sources list all present).
14. **Commit and push back to GitHub** so next week's session has this
    week's posts as its starting point:
    `git add -A && git commit -m "Add 3 blog posts: <slugs>" && git push`

## Files in this directory

- `blog_template.py` — the post-page HTML template + `render_post()`.
- `posts_registry.json` — canonical list of every published post
  (newest first). Source of truth for the hub page, sitemap, and llms.txt.
- `gen_hub.py` — rebuilds `insights.html` (the hub, formerly /blog) from the registry.
- `update_redirects.py` — keeps `_redirects` sending every old /blog URL to /insights.
- `update_sitemap.py` — idempotently adds missing sitemap entries.
- `update_llms.py` — regenerates the `## Blog` section of `llms.txt`.
- `update_feed.py` — regenerates `feed.xml` (RSS 2.0, newest 25 posts) for LinkedIn auto-posting.
- `validate.py` — the pre-deploy validation suite.
- `internal_links.py` — related-post cards, city guide links, free-tool lines (step 9b).
- `add_faqs.py` + `post_faqs.json` + `course_guides.json` — post FAQs and course guide sections (step 9b).
- `seo_titles.py` + `seo_overrides.json` — search-result titles and descriptions (step 9b).

## SEO / AI-search upkeep (run with any change, and in the weekly check)

- `python3 scripts/update_llms_locations.py` regenerates the `## Locations` section of `llms.txt` from the location pages that exist and sets its `Last updated:` date.
- `python3 scripts/sitemap_lastmod.py` sets each sitemap `<lastmod>` to the page's real last-change date (today for uncommitted edits, otherwise its last git commit). Run it just before committing.
- Keep meta descriptions at 160 characters or less and titles unique. `validate.py` checks duplicates; the weekly checklist covers length.
- Edit a standalone page's `<head>` in `design/heads/<page>.html` and in the built page itself: rebuilding a page body with `node design/build.js` can differ from the live page, so only rebuild when you changed its design.

## Service page FAQs

`python3 scripts/service_faq.py` adds the FAQ block and the Service and
FAQPage JSON-LD to the five hand-made `service-*.html` pages, and the FAQ
block to `design/src/Services.dc.html` (its JSON-LD goes in
`design/heads/services.html`). Answers use only facts already on the site;
re-running replaces the old blocks. Run `node design/build.js` afterwards
for the Services hub.

## Course certificates and /verify

A certificate is issued only after the whole lesson video is watched
(`assets/courses.js`). The learner's name and the course ID are POSTed to
`netlify/functions/cert.js`, which makes the ID (GX- plus 8 characters),
takes the course title from `scripts/courses_registry.json` and saves the
record in the Netlify Blobs store `certificates`. The certificate canvas
(1200x848 PNG, background `assets/cert-bg.jpg`) prints that ID and a QR
code (`assets/qrcode.js`, MIT) for `https://growxtech-it.us/verify?id=<ID>`.
`/verify` (`design/src/Verify.dc.html` + `assets/verify.js`) looks the ID
up with a GET to the same function.

## Page speed

- The design build (`design/lib.js`: `lazyImgs`, `asyncFonts`) adds `loading="lazy" decoding="async"` to every image except the logo and the home hero picture, and loads the Google Fonts stylesheet without blocking the first paint.
- The hand-made `service-*.html` pages get the same treatment from `python3 scripts/lazy_imgs.py`. Run it after editing them.
- The home intro animation plays once per browser, then again after 30 days (`gx_intro_seen` in localStorage).
- `_headers` caches `/assets/*` for an hour and then serves the cached copy while it refreshes in the background.
- Mascot images in `assets/gx/*.webp` are saved at WebP quality 70.
