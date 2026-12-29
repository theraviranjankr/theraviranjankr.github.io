# Raviranjan Kumar – Portfolio

Personal portfolio and blog of Raviranjan Kumar — computer science, physics and cybersecurity, from India, now in Bavaria, Germany.

**Live site:** https://theraviranjankr.github.io

## What's here

- `index.html` — the whole site (English/German toggle, light/dark theme)
- `blog.html` — separate blog page (posts from `posts.txt`, comments and reactions via giscus)
- `posts.txt` — blog posts, newest first (title, date, blank line, text, `===`)
- `photo.jpg` — About section photo
- `cv.pdf` — one-page public CV
- `password_checker.py` — Password Strength Checker project code
- `preview.png` — social sharing preview image
- `favicon.svg` — site icon

## Projects

- **Telegram Assistant Bot** — live bot for the German Notes community: welcome messages, German level tags, weekly grammar quiz, daily Wort des Tages. Code: https://github.com/theraviranjankr/telegram-assistant-bot
- **Password Strength Checker** — rates password strength locally; nothing is stored or sent.

## Contact

theraviranjankr1@gmail.com · https://github.com/theraviranjankr
## Write a new blog post (easy)

Only edit one file: [posts.txt](https://github.com/theraviranjankr/theraviranjankr.github.io/edit/main/posts.txt)

1. Copy the template at the top of `posts.txt`, paste it above the newest post (below the instructions), remove the `#` signs.
2. Write title, date, blank line, your text (blank line between paragraphs).
3. Keep `===` after your post, then **Commit changes** — the blog updates automatically in ~1 minute.

```text
My new post title
1 January 2027

Write here...

===
```
- `post.html` - single article page, auto-generated from `posts.txt` (example: `post.html?post=my-post-title`); clicking a post opens it alone, with share buttons and giscus comments/reactions
- `light-mode.css` - shared light-mode contrast fixes for all pages (dark mode unchanged)

## Legal pages

- `impressum.html` — legal notice (§ 5 DDG), linked in the footer of every page.
- `datenschutz.html` — privacy policy (GDPR), linked in the footer of every page.


## Automatic sitemap

When `posts.txt` changes on `main`, the GitHub Action `.github/workflows/update-sitemap.yml` regenerates `sitemap.xml` (homepage, projects, blog, every article `post.html?post=<slug>`, Impressum, Datenschutz) and commits it back only if it changed. So posting is fully automatic: edit `posts.txt`, commit, and the blog list, article page and sitemap update themselves. Google/Bing discover new posts via the sitemap and blog links; indexing still takes days.


