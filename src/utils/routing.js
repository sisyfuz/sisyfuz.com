// Turns a URL into "which page to show" (and back). Edit this only to change how
// URLs work; to add or remove a page, edit src/sections.js instead.
// Trailing slashes are ignored, so /work/ and /work show the same page.
import { sanitizeUrlParam } from "./sanitize.js";
import { SECTIONS } from "../sections.js";

// First URL segment -> section key, e.g. "work" -> "work" and "legal" -> "privacy".
const SECTION_BY_URL_NAME = new Map();
for (const section of SECTIONS) {
    SECTION_BY_URL_NAME.set(section.key, section.key);
    for (const alias of section.aliases ?? []) SECTION_BY_URL_NAME.set(alias, section.key);
}

// In-page anchors that are never project slugs.
const RESERVED_HASHES = new Set(["main-content", "terminal-main-content"]);

/**
 * Canonical path for a section key.
 * @param {string} section
 * @returns {string}
 */
export function sectionPath(section) {
    return section === "home" ? "/" : `/${section}`;
}

/**
 * Canonical path for a project detail view.
 * @param {string} slug
 * @returns {string}
 */
export function workPath(slug) {
    return `/work/${encodeURIComponent(slug)}`;
}

/**
 * Sanitizes a slug taken from a URL path segment or hash.
 * @param {string} raw
 * @returns {string|null}
 */
function cleanSlug(raw) {
    const clean = sanitizeUrlParam(raw);
    if (!clean || clean.includes("/") || RESERVED_HASHES.has(clean)) return null;
    return clean;
}

/**
 * Parses a location into the view to render.
 *
 * @param {string} pathname
 * @param {string} [hash]
 * @returns {{ section: string, slug: string|null, redirect: string|null }}
 *   `redirect` is set when the URL is a legacy form that should be replaced
 *   (e.g. `/work#slug` -> `/work/slug`).
 */
export function parseRoute(pathname, hash = "") {
    const segments = String(pathname ?? "")
        .split("/")
        .filter(Boolean);
    const head = (segments[0] ?? "").toLowerCase();

    if (head === "work") {
        if (segments.length === 1) {
            const legacySlug = hash ? cleanSlug(hash) : null;
            if (legacySlug) {
                return { section: "work", slug: legacySlug, redirect: workPath(legacySlug) };
            }
            return { section: "work", slug: null, redirect: null };
        }
        if (segments.length === 2) {
            const slug = cleanSlug(segments[1]);
            return { section: "work", slug, redirect: slug ? null : "/work" };
        }
    }

    if (segments.length === 1 && SECTION_BY_URL_NAME.has(head)) {
        return { section: SECTION_BY_URL_NAME.get(head), slug: null, redirect: null };
    }

    return { section: "home", slug: null, redirect: null };
}

/**
 * True for an unmodified primary-button click, i.e. one a router <Link>
 * handles in-page (as opposed to open-in-new-tab / new-window / download).
 * @param {{ button?: number, metaKey?: boolean, altKey?: boolean, ctrlKey?: boolean, shiftKey?: boolean, defaultPrevented?: boolean }} event
 * @returns {boolean}
 */
export function isPlainLeftClick(event) {
    if (!event || event.defaultPrevented) return false;
    return (event.button ?? 0) === 0 && !event.metaKey && !event.altKey && !event.ctrlKey && !event.shiftKey;
}
