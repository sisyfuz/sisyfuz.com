// Runs after `vite build` (it is part of `npm run build`). For every page and every
// Sanity project it writes dist/<route>/index.html with that page's own title and
// description, plus dist/sitemap.xml, so search engines and link previews work.
// GitHub Pages then answers those URLs with HTTP 200 instead of going through 404.html.
//
// Set SEO_SKIP_SANITY=1 to skip the network fetch (static routes only).

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
    ROUTES,
    buildSitemap,
    fetchProjects,
    injectHead,
    outputFileFor,
    projectsToPages,
} from "./lib.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const distDir = path.join(rootDir, "dist");

const warn = (msg) => console.warn(`[seo] warning: ${msg}`);

async function main() {
    const template = await readFile(path.join(distDir, "index.html"), "utf8");

    const projects = process.env.SEO_SKIP_SANITY ? [] : await fetchProjects({ warn });
    const projectPages = projectsToPages(projects, warn);
    const pages = [...ROUTES, ...projectPages];

    for (const page of pages) {
        const file = path.join(distDir, outputFileFor(page.path));
        if (!file.startsWith(distDir + path.sep)) throw new Error(`refusing to write outside dist/: ${file}`);
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, injectHead(template, page));
    }

    await writeFile(path.join(distDir, "sitemap.xml"), buildSitemap(pages));

    console.log(`[seo] wrote ${ROUTES.length} route pages, ${projectPages.length} project pages and sitemap.xml`);
}

main().catch((err) => {
    console.error(`[seo] ${err?.stack ?? err}`);
    process.exit(1);
});
