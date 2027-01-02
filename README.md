# Raviranjan Kumar – Portfolio

Personal portfolio and journal of Raviranjan Kumar — computer science,
physics and cybersecurity, from India, now in Bavaria, Germany.

**Live site:** https://theraviranjankr.github.io

**YouTube:** https://www.youtube.com/@theraviranjankr

**Social:** [Instagram](https://www.instagram.com/theraviranjankr/) · [Facebook](https://www.facebook.com/theraviranjankr) · [TikTok](https://www.tiktok.com/@theraviranjankr) · [Threads](https://www.threads.net/@theraviranjankr) · [Snapchat](https://www.snapchat.com/add/theraviranjankr)

## What's here

- `index.html` — the home page (English/German toggle, light/dark theme)
- `blog.html` — journal index page (posts from `posts.txt`, comments and reactions via giscus)
- `post.html` — single article page (`post.html?p=<slug>`), comments and reactions via giscus
- `posts/` — generated static article pages, one HTML file per post (do not edit by hand)
- `projects.html` — projects page
- `photography.html` — photography page (photos from `photos.txt`)
- `subscribe.html` — subscribe via RSS page
- `impressum.html` — legal notice (Impressum)
- `datenschutz.html` — privacy policy (Datenschutzerklärung)
- `copyright.html` — copyright / Urheberrecht notice
- `404.html` — custom not-found page
- `posts.txt` — journal entries, newest first (title, date, blank line, text, `===`)
- `photos.txt` — photography entries, newest first (see "Add a photo" below)
- `feed.xml` — RSS feed, regenerated automatically from `posts.txt` (do not edit by hand)
- `sitemap.xml` — regenerated automatically (do not edit by hand)
- `manifest.webmanifest` — PWA manifest
- `site-settings.txt` - site settings incl. `Maintenance: on/off` + `Maintenance-Until: YYYY-MM-DD`: slim dismissible EN/DE banner, on through that date then auto-off in header.js; edit, commit, wait for deploy
- `recommendations.txt` - editable recommendations data for recommendations.html; optional 7th field `affiliate` marks sponsored links with a badge
- `sw.js` — service worker (offline cache; bump `VERSION` when precached files change)
- `header.css` / `site.css` / `site.js` — shared header, site styles and scripts
- `blog-media.js` / `blog-media.css` — image, link and click-to-load YouTube rendering for posts
- `images/` — upload journal and photography images here, then reference `images/filename.jpg` in a post
- `photo.jpg` — original, whole uncropped About photo (fallback and source for the WebP versions; keep it)
- `photo.webp` / `photo-480.webp` / `photo-960.webp` — generated WebP versions of the About photo
- `preview.png` — social sharing preview image (Open Graph / Twitter)
- `favicon.svg` / `favicon.ico` — site icons
- `cv.pdf` — one-page public CV
- `password_checker.py` — Password Strength Checker project code
- `.well-known/security.txt` — security contact information
- `.gitignore` — Python, editor and OS junk to keep out of the repo

## Write a new journal entry

In short: add the post to `posts.txt`, commit to `main`, and let GitHub
Actions regenerate `posts/`, `feed.xml` and `sitemap.xml` — never edit
those generated files by hand.

1. Open `posts.txt` in this repo (pencil icon to edit).
2. Add the new post **at the top**, like this:

   ```
   My new post title
   2026-07-12

   Write the post here. Blank lines make new paragraphs.
   Use **bold**, *italic*, `code`, [links](https://example.com),
   # headings, - bullet lists and > quotes.
   ===
   ```

   Keep a `===` line between posts (the last post needs none).
3. Commit to `main`. The site updates in a minute or two, and the
   "Generate article pages" Action rebuilds `posts/`, `feed.xml`
   and `sitemap.xml` automatically — do not edit those by hand.

### Journal syntax

Inside a post:

- `**bold**`, `*italic*`, `` `code` ``, `[text](https://example.com)`
- `# Heading` and `## Smaller heading`
- `- item` lines for a bullet list, `> text` for a quote
- Fenced code blocks with triple backticks; `$$...$$` for math (KaTeX)
- `![caption](images/photo.jpg)` — image on its own line
  (upload the file to `images/` first). Optional width:
  `![caption|480](images/photo.jpg)`
- A YouTube link on its own line becomes a click-to-load player
- `[[more]]` on its own line marks where the journal preview cuts off

## Add a photo

1. Upload the image file to `images/` (Add file → Upload files).
2. Open `photos.txt` and add an entry **at the top**:

   ```
   images/my-photo.jpg
   2026-07-12
   A short caption
   ===
   ```

   The caption line is optional. Keep a `===` line between entries
   (the last entry needs none).
3. Commit to `main`. The photography page picks it up automatically.

## Editing the site

Edit the HTML files directly and commit to `main` — GitHub Pages
publishes automatically. Keep the light/dark theme variables and the
English/German `data-en` / `data-de` attributes in sync when changing
text on `index.html`.
