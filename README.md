# Aaditya Uniyal — Portfolio

A static portfolio for Aaditya Uniyal, a Computer Science student at Graphic Era Deemed to be University and Lead of GDG on Campus Graphic Era. Live at **https://aadityauniyal.vercel.app**.

It has no framework and no build step: plain HTML, CSS and vanilla JavaScript, deployed on Vercel.

## Pages

| Page | What it shows |
| --- | --- |
| `index.html` | A skippable cinematic intro, then experience, projects, skills, a LeetCode section, leadership, approach, certifications and contact. |
| `experience.html` | Where the work was shipped — internships, community leadership and project chapters, in detail. |
| `about.html` | The person behind the projects, smaller projects from LinkedIn, and a Studio / Hero / Voxel theme picker. |
| `projects/*.html` | One case study per featured project, with an architecture walkthrough and build journey. |
| `404.html` | Served by Vercel for any missing path. It uses root-absolute asset paths so it renders at any depth. |

## Featured projects

Each has a case study in `projects/`, in this order on the home page:

- **RearView** — records a city's live bus feed on Sediment, a log-structured storage engine written from scratch in Java and benchmarked against RocksDB and Postgres.
- **PhantomGate** — catches the package names AI coding assistants invent, watches the registries for anyone claiming them, and blocks risky installs.
- **Quorum OS** — an invoice checker with exact-decimal arithmetic, evidence on the page and a calibrated confidence gate.
- **BarrierLens** — keyboard-only accessibility testing with proven traps, scored detectors and a GitHub Action.
- **Smarty (Fitness_Smarty)** — a gym trainer and diet planner for Indian food, with a Hinglish meal parser, an adaptive coach and Sakhi.
- **DarkStori** — nightly markdown pricing for near-expiry perishables.
- **MiniCloud** — a local simulation of core AWS workflows.

"More work", shown as compact cards: **MiniCloud** (links to its case study), **Sulcus** (brain-tumour MRI research prototype, not for clinical use), **PackSentinel** (npm pre-install scanner) and **WellFed** (hackathon team project).

## Run locally

```bash
python serve.py
```

This serves the folder with caching turned off on the first free port of 3000, 3001 or 8080. On Windows you can also double-click `start-server.bat`.

## Project structure

```text
Portfolio/
├── index.html, about.html, experience.html, 404.html
├── robots.txt, sitemap.xml          # Search engine basics; update sitemap lastmod when pages change
├── projects/
│   ├── <project>.html               # Case studies
│   ├── case.css, case.js            # Case-study layout and architecture walkthrough
├── assets/
│   ├── css/                         # style, components, animations, polish, intro, recruiter,
│   │                                # experience, experience-page, about, leetcode, mobile,
│   │                                # command-palette
│   ├── js/
│   │   ├── main.js                  # Home page behaviour
│   │   ├── portfolio-data.js        # Project and profile content
│   │   ├── intro.js                 # Cinematic intro
│   │   ├── experience.js            # Story motion and theme switching
│   │   ├── experience-page.js       # Experience page reading progress
│   │   ├── leetcode.js              # LeetCode section (live stats, snapshot fallback)
│   │   ├── mobile-nav.js            # Shared phone navigation
│   │   ├── command-palette.js       # Ctrl/⌘ K or / palette, loaded on every page
│   │   ├── skills-map.js            # Links each skill to the projects that use it
│   │   └── analytics.js             # Vercel Web Analytics loader (skipped on localhost)
│   ├── data/leetcode.json           # LeetCode snapshot fallback
│   ├── images/
│   └── resume.pdf
├── tools/update_leetcode.py         # Refreshes assets/data/leetcode.json
└── serve.py, start-server.bat       # Local dev server
```

## Hero avatar

A stylised 3D figure built from simple shapes in three.js; there is no model file. It is progressive enhancement: the hero shows the photo until the figure is ready, and keeps the photo when the visitor prefers reduced motion, saves data, has fewer than 4 cores or 4 GB of memory, or has no WebGL.

- `assets/js/avatar.js` decides whether to load it (after the page has loaded and the browser is idle), places it in the hero, turns it as the hero scrolls away, docks it in the right-hand margin on wide screens and changes its pose per section. The dock only appears when the margin is at least 80 px wide, and visitors can close it.
- `assets/js/avatar-scene.js` builds the figure and its poses. To use a real avatar later (a GLB from Avaturn or VRoid, say), keep its interface and replace `buildFigure()`.
- `assets/vendor/three-avatar.min.js` is three.js r188, cut down to the classes listed in `tools/three-avatar-entry.js` (about 137 kB gzipped). Rebuild it after changing that list:

```bash
npm install three@0.188.0 esbuild
npx esbuild tools/three-avatar-entry.js --bundle --format=esm --minify --legal-comments=eof --target=es2020 --outfile=assets/vendor/three-avatar.min.js
```

Test switches: `?avatar=0` turns it off, `?avatar=1` skips the device checks.

## Maintenance

- **LeetCode stats:** the section fetches live numbers in the browser and falls back to `assets/data/leetcode.json`. Refresh the fallback with `python tools/update_leetcode.py`.
- **Analytics:** `assets/js/analytics.js` loads Vercel Web Analytics on every page. It only records data once Analytics is enabled for the project in the Vercel dashboard.
- **Search:** the home page carries JSON-LD `Person` data. When you add or rename a page, add it to `sitemap.xml`.
- **Skills map:** each skill in `index.html` lists the projects that use it in `data-used-in` (project ids, plus `site` for this portfolio). A skill with no project stays a plain `<span>`. Keep the list in step with the case studies.
- **Command palette:** its commands live at the top of `assets/js/command-palette.js`. Add a case study there when you add one to `projects/`.
- **Links:** update profile and project links in `index.html` and `assets/js/portfolio-data.js` when they change.
