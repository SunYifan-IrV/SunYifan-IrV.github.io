import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import MarkdownIt from 'markdown-it';
import matter from 'gray-matter';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
const site = JSON.parse(await readFile(new URL('content/site.json', root), 'utf8'));
const markdown = new MarkdownIt({ linkify: true });
const escape = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const external = value => /^https?:\/\//i.test(value ?? '') ? escape(value) : '';
const collections = { blog: 'Blog', 'field-notes': 'Field notes' };

async function entries(collection) {
  const directory = new URL(`content/${collection}/`, root);
  const files = await readdir(directory);
  return Promise.all(files.filter(file => file.endsWith('.md')).sort().map(async file => {
    const slug = file.slice(0, -3);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`Use lowercase letters, numbers and hyphens in ${collection}/${file}`);
    }
    const { data, content } = matter(await readFile(new URL(file, directory), 'utf8'));
    if (typeof data.title !== 'string' || !data.title.trim()) {
      throw new Error(`Missing title in ${collection}/${file}`);
    }
    const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : data.date ?? '';
    if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date))
      || new Date(date).toISOString().slice(0, 10) !== date)) {
      throw new Error(`Use a valid YYYY-MM-DD date in ${collection}/${file}`);
    }
    return { ...data, date, slug, html: markdown.render(content) };
  })).then(posts => posts.filter(post => post.draft !== true)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug)));
}

const dateLabel = date => date ? `<time datetime="${date}">${new Intl.DateTimeFormat('en', {
  dateStyle: 'medium', timeZone: 'UTC',
}).format(new Date(date))}</time>` : '';
const arrow = '<span aria-hidden="true">↗</span>';
const name = escape(site.name);
const github = external(site.github);
const navigation = [['about', 'About'], ['experience', 'Experience'], ['projects', 'Projects'], ['blog', 'Blog'], ['field-notes', 'Field notes'], ['contact', 'Contact']];

function layout(title, description, prefix, content, home = false) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(description)}">
  <meta name="theme-color" content="#f9f6ee">
  <title>${escape(title)}</title>
  <link rel="stylesheet" href="${prefix}assets/style.css">
  ${home ? '<script type="module" src="./assets/watercolor.js"></script>' : ''}
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="shell header" id="top">
    <a class="wordmark" href="${prefix}" aria-label="${name} home">${name}<span>.</span></a>
    <nav aria-label="Main navigation">
      ${navigation.map(([id, label]) => `<a href="${home ? '' : prefix}#${id}">${label}</a>`).join('')}
    </nav>
  </header>
  <main id="main">${content}</main>
  <footer class="shell footer"><a class="wordmark" href="${prefix}">${name}<span>.</span></a><a href="#top">Back to top <span aria-hidden="true">↑</span></a></footer>
</body>
</html>`;
}

function postList(posts, prefix, empty) {
  if (!posts.length) return `<p class="muted">${empty}</p>`;
  return `<ul class="row-list">${posts.map(post => `<li>
    <a class="post-link" href="${prefix}${post.slug}/">
      <span><strong>${escape(post.title)}</strong>${post.description ? `<span class="muted">${escape(post.description)}</span>` : ''}</span>
      <span class="post-meta">${dateLabel(post.date)} ${arrow}</span>
    </a>
  </li>`).join('')}</ul>`;
}

function profileList(items, empty = '') {
  if (!items.length) return empty ? `<p class="muted">${empty}</p>` : '';
  return `<ul class="row-list">${items.map(item => `<li class="profile-row">
    <h3>${external(item.url) ? `<a href="${external(item.url)}">${escape(item.title)} ${arrow}</a>` : escape(item.title)}</h3>
    ${item.period ? `<p class="muted">${escape(item.period)}</p>` : ''}
    ${item.description ? `<p>${escape(item.description)}</p>` : ''}
  </li>`).join('')}</ul>`;
}

function section(id, title, body, className = '') {
  return `<section class="shell section ${className}" id="${id}" aria-labelledby="${id}-heading">
    <h2 id="${id}-heading">${title}</h2><div class="section-body">${body}</div>
  </section>`;
}

const posts = Object.fromEntries(await Promise.all(Object.keys(collections).map(async key => [key, await entries(key)])));

const home = `
  <section class="hero" aria-labelledby="welcome">
    <canvas class="watercolor" aria-hidden="true"></canvas>
    <div class="hero-copy"><h1 id="welcome">Welcome to<br><em>${name}’s</em> personal site<span>.</span></h1></div>
    <a class="scroll-link" href="#about" aria-label="Scroll to About">↓</a>
  </section>
  ${section('about', 'About me', `<p class="intro">${escape(site.about)}</p>`)}
  ${section('experience', 'Experience', profileList(site.experience, 'I’ll share my experience here as this site grows.'))}
  ${section('projects', 'Projects', profileList(site.projects) + `<a class="text-link" href="${github}/?tab=repositories">Browse projects on GitHub ${arrow}</a>`)}
  ${site.research.length ? section('research', 'Research', profileList(site.research)) : ''}
  ${section('blog', 'Blog', postList(posts.blog.slice(0, 4), './blog/', 'New posts will appear here.') + '<a class="text-link" href="./blog/">All posts <span aria-hidden="true">→</span></a>')}
  ${section('field-notes', 'Field notes', `
    <img class="field-image" src="./assets/field-notes.jpg" width="1200" height="800" loading="lazy" alt="Watercolor illustration of a still lake and misty green hills">
    <p>Travel, everyday life, and small things worth remembering.</p>
    ${posts['field-notes'].length ? postList(posts['field-notes'].slice(0, 3), './field-notes/', '') : ''}
    <a class="text-link" href="./field-notes/">Visit the field notes <span aria-hidden="true">→</span></a>`)}
  ${section('contact', 'Get in touch', `<div class="contact-links"><a class="text-link" href="${github}">GitHub ${arrow}</a>
    ${site.email ? `<a class="text-link" href="mailto:${escape(site.email)}">Email ${arrow}</a>` : ''}</div>`, 'contact')}
`;

async function page(path, html) {
  const directory = new URL(path, dist);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), html);
}

await rm(dist, { recursive: true, force: true });
await cp(new URL('public/', root), new URL('assets/', dist), { recursive: true });
await writeFile(new URL('.nojekyll', dist), '');
await page('./', layout(`${site.name}’s personal site`, site.about, './', home, true));
for (const [key, title] of Object.entries(collections)) {
  const description = key === 'blog' ? 'Articles and notes.' : 'Travel and everyday life.';
  const archive = `<section class="shell reading">
    <h1>${title}</h1><p class="intro">${description}</p>
    ${postList(posts[key], './', key === 'blog' ? 'No posts yet.' : 'The first field notes will appear here.')}
  </section>`;
  await page(`${key}/`, layout(`${title} | ${site.name}`, description, '../', archive));
  for (const post of posts[key]) {
    const article = `<article class="shell reading">
      <a class="back" href="../">← ${title}</a>
      <h1>${escape(post.title)}</h1>
      ${dateLabel(post.date)}
      <div class="article-body">${post.html}</div>
    </article>`;
    await page(`${key}/${post.slug}/`, layout(`${post.title} | ${site.name}`, post.description ?? description, '../../', article));
  }
}
console.log(`Built dist/ with ${posts.blog.length} blog post(s) and ${posts['field-notes'].length} field note(s).`);
