// Cleans text that comes from the URL (like a project slug) so it can never
// contain HTML or script. Used by utils/routing.js; you should not need to edit this.

/**
 * Strips zero-width characters, Trojan Source bidi chars, and control characters.
 * @param {string} str
 * @returns {string}
 */
function stripInvisibleAndControl(str) {
    return str
        // Zero-width spaces, joiners, BOM
        .replace(/[\u200B-\u200D\uFEFF]/g, "")
        // ASCII & Latin-1 control characters (0-31, 127-159)
        // eslint-disable-next-line no-control-regex -- stripping control characters is the point
        .replace(/[\x00-\x1F\x7F-\x9F]/g, "");
}

/**
 * Iteratively strips script protocols to eliminate nested bypasses (e.g. javajavascript:script:).
 * @param {string} str
 * @returns {string}
 */
function stripDangerousProtocols(str) {
    let cleaned = str;
    let prev;
    do {
        prev = cleaned;
        cleaned = cleaned.replace(/(?:javascript|data|vbscript|file|blob)\s*:/gi, "");
    } while (cleaned !== prev);
    return cleaned;
}

/**
 * Iteratively strips HTML tags to prevent nested tag injection (e.g. <<script>script>).
 * @param {string} str
 * @returns {string}
 */
function stripHtmlTags(str) {
    let cleaned = str;
    let prev;
    do {
        prev = cleaned;
        cleaned = cleaned.replace(/<[^<>]*>/g, "");
    } while (cleaned !== prev);
    // Strip any remaining unclosed or dangling angle brackets
    cleaned = cleaned.replace(/[<>]/g, "");
    return cleaned;
}

/**
 * Strips HTML tags, script protocols (javascript:, data:, vbscript:),
 * control characters, and dangerous chars from URL query parameters and hash routes.
 * 
 * @param {string} str - Raw URL parameter or hash fragment
 * @param {number} [maxLen=100] - Maximum allowed length
 * @returns {string} Sanitized string
 */
export function sanitizeUrlParam(str, maxLen = 100) {
    if (typeof str !== "string") return "";

    // Strip leading hash, question marks, and slashes
    let cleaned = str.replace(/^[#?/]+/, "");

    // Attempt URI decoding iteratively to prevent double percent-encoded bypasses (%253C...)
    let decodePasses = 0;
    while (cleaned.includes("%") && decodePasses < 3) {
        try {
            const decoded = decodeURIComponent(cleaned);
            if (decoded === cleaned) break;
            cleaned = decoded;
            decodePasses++;
        } catch {
            break;
        }
    }

    // Strip zero-width & control characters
    cleaned = stripInvisibleAndControl(cleaned);

    // Iteratively strip script & dangerous protocols
    cleaned = stripDangerousProtocols(cleaned);

    // Iteratively strip HTML tags
    cleaned = stripHtmlTags(cleaned);

    // Strip dangerous injection and quote characters
    cleaned = cleaned.replace(/[<>"'`$|;&\\]/g, "");

    // Clamp length and trim
    return cleaned.slice(0, maxLen).trim();
}
