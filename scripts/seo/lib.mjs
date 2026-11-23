// Helpers for the search-engine step that runs after the build: the <head> tags
// for each page, the sitemap, and the list of projects from Sanity.
// The pages themselves come from src/sections.js; you rarely need to edit this.

import { SECTIONS } from "../../src/sections.js";

export const SITE_URL = "https://sisyfuz.com";
export const SITE_NAME = "sisyfuz";

export const SANITY_QUERY_URL = "https://gt7prmxg.apicdn.sanity.io/v2026-04-17/data/query/production";
export const PROJECTS_QUERY =
    `*[_type == "project" && category == "work" && defined(slug.current)]{ "slug": slug.current, title, year, shortDesc, "image": mainImage.asset->url }`;

export const SEO_START = "<!-- seo:start -->";
export const SEO_END = "<!-- seo:end -->";

// One search-engine page per section in src/sections.js. Every page is a folder
// with index.html, so GitHub Pages serves it at "/<route>/" (and 301-redirects
// "/<route>" there). All canonical URLs and sitemap entries therefore use the
// trailing-slash form.
export const ROUTES = [];
for (const section of SECTIONS) {
    const path = section.key === "home" ? "/" : `/${section.key}/`;
    ROUTES.push({ path, title: section.title, description: section.description });
    // An alias gets its own folder so its link works, but tells search engines
    // that the real page is the section it points to. It stays out of the sitemap.
    for (const alias of section.aliases ?? []) {
        ROUTES.push({ path: `/${alias}/`, title: section.title, description: section.description, canonical: path, sitemap: false });
    }
}

const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
}

export function escapeXml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => (c === "'" ? "&apos;" : HTML_ESCAPES[c]));
}

/** Collapse whitespace and cut to `max` chars on a word boundary. */
export function cleanText(value, max = 300) {
    const text = String(value ?? "").replace(/\s+/g, " ").trim();
    if (text.length <= max) return text;
    const cut = text.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(" ");
    return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s.,;:]+$/, "")}…`;
}

export function absoluteUrl(path) {
    return `${SITE_URL}${path}`;
}

/**
 * Only accept simple URL-safe slugs so a CMS value can never escape dist/work/
 * or produce odd URLs. Returns null for anything else.
 */
export function sanitizeSlug(slug) {
    if (typeof slug !== "string") return null;
    const s = slug.trim();
    return /^[A-Za-z0-9][A-Za-z0-9_-]{0,199}$/.test(s) ? s : null;
}

/** 1200x630 crop of a Sanity CDN image for social cards; null for anything else. */
export function ogImageUrl(url) {
    if (typeof url !== "string" || !url.startsWith("https://cdn.sanity.io/")) return null;
    return `${url}${url.includes("?") ? "&" : "?"}w=1200&h=630&fit=crop&auto=format`;
}

export function projectToPage(project) {
    const slug = sanitizeSlug(project?.slug);
    if (!slug) return null;
    const title = cleanText(project.title, 120) || slug;
    const year = project.year ? cleanText(project.year, 20) : "";
    const description = cleanText(project.shortDesc) ||
        `${title}${year ? ` (${year})` : ""} — werk van Dorus Kleijne (sisyfuz).`;
    const image = ogImageUrl(project.image);
    return {
        path: `/work/${slug}/`,
        title: `${title} — ${SITE_NAME}`,
        description,
        type: "article",
        ...(image ? { image, imageWidth: 1200, imageHeight: 630, imageAlt: title } : {}),
    };
}

/** Map raw Sanity results to pages, dropping invalid and duplicate slugs. */
export function projectsToPages(projects, warn = () => {}) {
    const seen = new Set();
    const pages = [];
    for (const project of Array.isArray(projects) ? projects : []) {
        const page = projectToPage(project);
        if (!page) {
            warn(`skipping project with unusable slug: ${JSON.stringify(project?.slug)}`);
            continue;
        }
        if (seen.has(page.path)) continue;
        seen.add(page.path);
        pages.push(page);
    }
    return pages;
}

/** The SEO <head> block (title, description, canonical, Open Graph, Twitter). */
export function buildHeadTags(page) {
    const url = absoluteUrl(page.canonical ?? page.path);
    const title = escapeHtml(page.title);
    const description = escapeHtml(cleanText(page.description));
    const lines = [
        `<title>${title}</title>`,
        `<meta name="description" content="${description}" />`,
        `<link rel="canonical" href="${escapeHtml(url)}" />`,
        `<meta property="og:type" content="${escapeHtml(page.type ?? "website")}" />`,
        `<meta property="og:site_name" content="${SITE_NAME}" />`,
        `<meta property="og:locale" content="nl_NL" />`,
        `<meta property="og:title" content="${title}" />`,
        `<meta property="og:description" content="${description}" />`,
        `<meta property="og:url" content="${escapeHtml(url)}" />`,
    ];
    if (page.image) {
        lines.push(`<meta property="og:image" content="${escapeHtml(page.image)}" />`);
        if (page.imageWidth) lines.push(`<meta property="og:image:width" content="${page.imageWidth}" />`);
        if (page.imageHeight) lines.push(`<meta property="og:image:height" content="${page.imageHeight}" />`);
        if (page.imageAlt) lines.push(`<meta property="og:image:alt" content="${escapeHtml(page.imageAlt)}" />`);
    }
    lines.push(
        `<meta name="twitter:card" content="${page.image ? "summary_large_image" : "summary"}" />`,
        `<meta name="twitter:title" content="${title}" />`,
        `<meta name="twitter:description" content="${description}" />`,
    );
    if (page.image) lines.push(`<meta name="twitter:image" content="${escapeHtml(page.image)}" />`);
    return lines;
}

/** Replace the marked SEO block in an HTML document with tags for `page`. */
export function injectHead(html, page) {
    const start = html.indexOf(SEO_START);
    const end = html.indexOf(SEO_END);
    if (start === -1 || end === -1 || end < start) {
        throw new Error(`SEO markers ${SEO_START} … ${SEO_END} not found in HTML template`);
    }
    const lineStart = html.lastIndexOf("\n", start) + 1;
    const indent = html.slice(lineStart, start).match(/^[ \t]*/)[0];
    const block = [SEO_START, ...buildHeadTags(page), SEO_END].join(`\n${indent}`);
    return html.slice(0, start) + block + html.slice(end + SEO_END.length);
}

/** dist-relative output file for a route path, e.g. "/work/x/" -> "work/x/index.html". */
export function outputFileFor(path) {
    const rel = path.replace(/^\/+|\/+$/g, "");
    return rel ? `${rel}/index.html` : "index.html";
}

export function buildSitemap(pages) {
    const urls = pages
        .filter((p) => p.sitemap !== false)
        .map((p) => `  <url>\n    <loc>${escapeXml(absoluteUrl(p.path))}</loc>\n  </url>`);
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

/**
 * Fetch work projects from Sanity. Never throws: on any failure it warns and
 * returns [] so the build still succeeds with the static routes.
 */
export async function fetchProjects({ fetchImpl = globalThis.fetch, timeoutMs = 15000, warn = () => {} } = {}) {
    try {
        const res = await fetchImpl(`${SANITY_QUERY_URL}?query=${encodeURIComponent(PROJECTS_QUERY)}`, {
            signal: AbortSignal.timeout(timeoutMs),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!Array.isArray(json?.result)) throw new Error("unexpected response shape");
        return json.result;
    } catch (err) {
        warn(`could not fetch projects from Sanity (${err?.message ?? err}); generating static routes only`);
        return [];
    }
}
