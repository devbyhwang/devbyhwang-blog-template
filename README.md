# DevByHwang Blog Template

A fork-ready Eleventy blog template for publishing a clean personal site without carrying over private content. It includes a home page, about page, post archive, category pages, a sample post, optional playground demos, optional ad placeholders, and a GitHub Pages workflow.

## What You Get

- Single-blog structure: `/`, `/about/`, `/blog/`, `/categories/<category>/`, `/playground/`
- Markdown posts in `src/posts/`
- Category lists generated from front matter
- One neutral sample post you can replace
- Optional static demo area copied from `src/demos/` to `/playground/`
- Optional Google AdSense placeholders disabled by default
- GitHub Pages deployment workflow for `main`

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:8080.

Build the production site:

```bash
npm run build
```

The generated site is written to `_site/`.

## Configure Your Site

Edit `src/_data/site.js`:

- `title`, `tagline`, `description`, `author`
- `email` and `socials`
- `features.playground` and `features.ads`
- `categories`

Copy `.env.example` to `.env` if you need deployment-specific values:

```bash
cp .env.example .env
```

Common settings:

- `SITE_URL`: canonical site URL used by sitemap and metadata
- `PATH_PREFIX`: `/` for user/org pages, or `/<repo-name>/` for project pages
- `GOOGLE_ADS_*`: optional ad client and slot values

## Write Posts

Create Markdown files in `src/posts/`:

```md
---
layout: layouts/post.njk
title: "Post title"
date: 2026-01-01
category: notes
excerpt: "Short summary"
---

Write your post here.
```

The default categories are `notes`, `projects`, and `ideas`. Change them in `src/_data/site.js`.

## Playground

Static demos live in `src/demos/` and are copied to `/playground/` during builds. Update cards in `src/_data/studio.js`.

If you do not need demos, set `features.playground` to `false` in `src/_data/site.js` and remove `src/demos/`.

## Ads

Ads are disabled by default. The templates render harmless placeholders unless all required AdSense environment variables are configured and `features.ads` is enabled.

## Deploy to GitHub Pages

The included workflow builds on pushes to `main` and publishes `_site` with GitHub Pages Actions.

For project pages, the workflow sets `PATH_PREFIX` automatically from the repository name. For user or organization pages ending in `.github.io`, it uses `/`.

After pushing, enable GitHub Pages with GitHub Actions as the source in repository settings if it is not already enabled.

## License

MIT. Use this template as a starting point for your own blog and replace the sample content with your own work.
