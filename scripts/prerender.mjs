// Runs after `vite build`: writes each page's text into its own HTML file, so search engines, link
// previews and tools that don't run JavaScript can read it. Visitors with JavaScript never see this
// copy: the inline script hides it before first paint and React renders into #root as before.
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
const SITE = "https://lambert-s-portfolio.vercel.app";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const template = await readFile(path.join(dist, "index.html"), "utf8");
const swap = (html, find, value) => {
  if (!find.test(html)) throw new Error(`prerender: ${find} not found in index.html`);
  return html.replace(find, () => value);
};

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error" });
try {
  const { PATHS, render } = await vite.ssrLoadModule("/src/prerender.tsx");
  for (const route of PATHS) {
    const { html, title, description } = await render(route);
    if (html.length < 1000 || !html.includes("<h1")) throw new Error(`prerender: ${route} rendered no content`);

    let page = template;
    if (route !== "/") {
      const url = esc(SITE + route);
      page = swap(page, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`);
      page = swap(page, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}" />`);
      // Each project shares with its own card. The rest use the home page's.
      const slug = route.match(/^\/work\/(.+)$/)?.[1];
      if (slug) {
        await access(path.join(dist, "og", `${slug}.jpg`));
        const card = esc(`${SITE}/og/${slug}.jpg`);
        page = swap(page, /<meta property="og:image" [^>]*>/, `<meta property="og:image" content="${card}" />`);
        page = swap(page, /<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${card}" />`);
        page = swap(page, /<meta property="og:image:alt"[^>]*>/, `<meta property="og:image:alt" content="${esc(title ?? slug)}" />`);
      }
      if (title) {
        page = swap(page, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
        page = swap(page, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}" />`);
        page = swap(page, /<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(title)}" />`);
      }
      if (description) {
        page = swap(page, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`);
        page = swap(page, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(description)}" />`);
        page = swap(page, /<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${esc(description)}" />`);
      }
    }
    // autoplay/preload off so the hidden copy never downloads video; images wait until needed.
    const still = html
      .replace(/ autoplay=""/gi, "")
      .replace(/<video /g, '<video preload="none" ')
      .replace(/<img (?![^>]*loading=)/g, '<img loading="lazy" ');
    page = swap(page, /<\/head>/, `<script>document.documentElement.classList.add("js")</script><style>.js #static{display:none}#static .scroll-fade-in{opacity:1;transform:none}#static .spider-still{display:block}</style></head>`);
    page = swap(page, /<div id="root"><\/div>/, `<div id="root"></div><div id="static">${still}</div>`);

    const file = path.join(dist, route === "/" ? "index.html" : `${route.slice(1)}/index.html`);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, page);
  }
  console.log(`prerendered ${PATHS.length} pages`);
} finally {
  await vite.close();
}
