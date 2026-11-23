// The line at the bottom of every page: name, city and the privacy link.
// Edit this to change the footer text.
import { Link } from "react-router-dom";

export default function SiteFooter({ activeSection, onLinkClick }) {
    return (
        <footer role="contentinfo" className="term-snap pt-[2lh] pb-[6lh] md:pb-[3lh] text-neutral-600 flex flex-wrap items-center justify-between gap-x-[2ch] uppercase z-10">
            <div className="flex items-center gap-x-[2ch] gap-y-[1lh]">
                <span>SISYFUZ // DORUS KLEIJNE</span>
                <span>UTRECHT, NL</span>
            </div>
            <div className="flex items-center gap-x-[2ch] gap-y-[1lh]">
                <Link
                    to="/privacy"
                    onClick={onLinkClick}
                    className={`hover:bg-white hover:text-black cursor-pointer transition-none ${
                        activeSection === "privacy" ? "text-white font-bold bg-neutral-800" : "text-neutral-500"
                    }`}
                    title="Privacyverklaring & Colofon (AVG/GDPR)"
                >
                    [PRIVACY_&_LEGAL]
                </Link>
            </div>
        </footer>
    );
}
