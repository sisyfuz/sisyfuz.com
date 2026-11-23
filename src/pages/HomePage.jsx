// The home page ("/"): the ASCII banner, the short statement and the jump links.
// Edit this to change the text or links on the front page.
import { Link } from "react-router-dom";
import { SISYFUZ_BANNER } from "../utils/ascii";

// `onLinkClick` comes from SiteLayout: it clears the search box and scrolls to the top.
export default function HomePage({ onLinkClick }) {
    return (
        <div className="space-y-[2lh] animate-fadeIn max-w-[96ch]">
            {/* ASCII Banner */}
            <h1 className="sr-only">SISYFUZ - Dorus Kleijne Portfolio</h1>
            <pre aria-hidden="true" className="font-bold text-neutral-300 select-none overflow-x-auto whitespace-pre no-scrollbar">
                {SISYFUZ_BANNER}
            </pre>

            {/* Raw Statement */}
            <div className="space-y-[1lh] text-neutral-300">
                <p className="font-bold text-white uppercase">
                    DORUS KLEIJNE (2006)
                </p>
                <p>
                    Dorus Kleijne maakt onverstaanbaar, intellectueel, eclectisch en interdisciplinair werk. Doormiddel van sci-fi ontstaan ruizige ervaringen, die inherent queer zijn.
                </p>
                <p className="text-neutral-400 italic">
                    &gt; "Ik noem mezelf sisyfuz, omdat ik blijf proberen als Sisyphos."
                </p>
            </div>

            {/* Raw Jump Links with Reverse-Video */}
            <div className="pt-[1lh] flex flex-wrap gap-x-[2ch] sm:gap-x-[3ch] sm:gap-y-[1lh] uppercase">
                <Link
                    to="/work"
                    onClick={onLinkClick}
                    className="text-white hover:bg-white hover:text-black font-bold cursor-pointer"
                >
                    [VIEW_SELECTED_WORKS →]
                </Link>
                <Link
                    to="/archive"
                    onClick={onLinkClick}
                    className="text-neutral-400 hover:bg-white hover:text-black cursor-pointer"
                >
                    [SYSTEM_ARCHIVE →]
                </Link>
                <Link
                    to="/about"
                    onClick={onLinkClick}
                    className="text-neutral-400 hover:bg-white hover:text-black cursor-pointer"
                >
                    [ABOUT_INFO →]
                </Link>
                <Link
                    to="/contact"
                    onClick={onLinkClick}
                    className="text-neutral-400 hover:bg-white hover:text-black cursor-pointer"
                >
                    [CONTACT →]
                </Link>
            </div>
        </div>
    );
}
