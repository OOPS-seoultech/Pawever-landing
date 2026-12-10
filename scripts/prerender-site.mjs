import { createServer } from "vite";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";

const root = path.resolve(import.meta.dirname, "..");
const output = path.join(root, "dist/public");
const template = await readFile(path.join(output, "index.html"), "utf8");
assert(
  template.includes("<!--site-head:start-->"),
  "SEO template marker is missing"
);
assert(
  template.includes('<div id="root"></div>'),
  "React mount point is missing"
);
const server = await createServer({
  mode: "production",
  logLevel: "error",
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});
try {
  const { render, SEO_PAGES, SITE_ORIGIN, seoHeadHtml } =
    await server.ssrLoadModule("/src/entry-server.tsx");
  const head = pathname =>
    template.replace(/<!--site-head:start-->[\s\S]*?<!--site-head:end-->/, () =>
      seoHeadHtml(pathname)
    );
  await writeFile(path.join(output, "app-shell.html"), head("/app-shell"));
  for (const pathname of [...Object.keys(SEO_PAGES), "/404"]) {
    const body = render(pathname);
    assert(/<h1[\s>]/.test(body), `Missing heading at ${pathname}`);
    const html = head(pathname).replace(
      '<div id="root"></div>',
      () => `<div id="root" data-prerender-path="${pathname}">${body}</div>`
    );
    const filename =
      pathname === "/" ? "index.html" : `${pathname.slice(1)}.html`;
    await writeFile(path.join(output, filename), html);
  }
  const urls = Object.keys(SEO_PAGES).map(
    pathname => `${SITE_ORIGIN}${pathname}`
  );
  await writeFile(
    path.join(output, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `  <url><loc>${url}</loc></url>`).join("\n")}\n</urlset>\n`
  );
  console.log(
    `Prerendered ${urls.length} public pages, a 404 page and a private app shell.`
  );
} finally {
  await server.close();
}
