# IrV’s personal site

An English-language home for projects, Markdown posts, and field notes.

## Preview

With Node.js 24 installed, run `npm ci` and `npm run dev`, then visit <http://localhost:4173/>. Run `npm run dev` again after changing content to rebuild and preview it. To build without starting a server, run `npm run build`.

## Edit content

- Update your introduction, email, experience, projects, and research in [content/site.json](content/site.json). Experience, project, and research entries each accept a `title`, optional `description`, optional `period`, and optional `url`. The research section appears when the first entry is added.
- Add articles to `content/blog/` and travel or life entries to `content/field-notes/`. Each filename becomes the post’s URL. Use lowercase letters, numbers, and hyphens.
- Replace [the starter blog post](content/blog/welcome.md) whenever your first article is ready.
- Put images in `public/` and reference them from an article with paths like `../../assets/my-photo.jpg`. Replace `public/field-notes.jpg` to change the home page illustration.

```markdown
---
title: "My first article"
description: "A short summary for the archive."
date: 2026-12-19
draft: true
---

Write your post here.
```

Only `title` is required. Remove `draft: true` when the post is ready to publish. Published posts with a date appear newest first.

## Publish with GitHub Pages

In the repository settings, choose **Pages → Build and deployment → GitHub Actions**. The [workflow](.github/workflows/pages.yml) builds and publishes after a push to `main`. The same build works at a GitHub Pages project subpath because internal links are relative. See [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Serve from a Raspberry Pi

The `dist/` output is static. Build on your development machine or on the Pi, then configure your existing web server to serve the contents of `dist/` with `index.html` as the directory index. Preserve the directory structure so blog and field note URLs resolve. Copy the new build to the server whenever you publish an update. The Pi only needs Node.js if you build on it.

## Illustration

The field notes image was generated with the built-in ImageGen tool. Prompt:

> Editorial watercolor illustration for IrV’s personal website, 3:2 landscape. An imagined quiet mountain lake with misty overlapping olive and sage hills, distant warm ochre ridge, pale cream sky, a few understated dark green reeds in the foreground, reflected in still water. Hand-painted on warm ivory cold-press paper with pigment granulation, softly feathered wet-on-wet edges and visible brush texture. Calm and airy, fine-art travel sketchbook mood, desaturated sophisticated natural colors. Edges painted naturally and full bleed, suitable for cropping to a landscape rectangle. No people, no words, no lettering, no logo, no border.
