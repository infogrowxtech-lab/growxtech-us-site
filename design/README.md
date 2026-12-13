# Site design (light theme)

Every page on the site is rendered from the Claude Design handoff in `src/`
(`*.dc.html`). Node does the rendering, so visitors and search engines get
full static HTML; pages with live controls (home, contact, tools, hubs) also
load a small runtime (`/assets/dc.js` + `/assets/pages/<page>.js`).

Setup once: `npm ci --prefix design`

| Command | What it does |
|---|---|
| `node design/build.js` | Rebuilds the 10 standalone pages (index, services, contact, referral, resume-linkedin-score, jobs, opt-clock, courses, locations, blog). Add a file name (`blog.html`) to rebuild one. |
| `node design/convert.js FILE...` | Turns an old-format generated page (course-*, blog-*, location-*, pricing, privacy-policy) into the light design, in place. Pages already converted are skipped. |
| `node design/convert.js --from-git[=REV] FILE...` | Same, reading the file from git HEAD (or REV). |

- `src/` design files, unmodified from the handoff. Images live in `/assets/gx/`.
- `patches.js`, `patches_templates.js` connect the design's mock controls and
  example content to real data (each patch must match exactly once).
- `ext/<Design>.js` page logic (forms, live jobs, resume scoring, ...).
- `heads/` each page's SEO `<head>` (title, meta, JSON-LD), kept as it was.

The weekly python generators still produce the old HTML as their content
source; `scripts/design_convert.py` pipes it through `convert.js`, and
`gen_hub.py` / `gen_courses_hub.py` finish with `node design/build.js`.
