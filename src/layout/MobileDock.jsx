// The bar of page links fixed to the bottom of the screen on phones (under 768px).
// Its links come from src/sections.js (entries with inDock: true).
import { Link } from "react-router-dom";
import { useA11y } from "../context/A11yContext";
import { SECTIONS } from "../sections";
import { ASCII_DIVIDER } from "../utils/ascii";
import { sectionPath } from "../utils/routing";

const DOCK_SECTIONS = SECTIONS.filter((section) => section.inDock);

// `onLinkClick` runs on every nav link click (before the router navigates) so the
// parent can reset search state; navigation itself is done by the <Link>.
export default function MobileDock({ activeSection, onLinkClick, isSearchFocused = false }) {
    const { toggleA11yToolbar, isA11yToolbarOpen } = useA11y();

    return (
        <nav
            role="navigation"
            aria-label="Mobile Command Dock"
            className={`md:hidden term-dock left-0 right-0 z-40 bg-[#050505]/95 px-[2ch] flex flex-col select-none backdrop-blur-md transition-all duration-200 ${
                isSearchFocused ? "opacity-0 translate-y-full pointer-events-none" : "opacity-100 translate-y-0 pointer-events-auto"
            }`}
        >
            <div aria-hidden="true" className="text-neutral-800 select-none overflow-hidden whitespace-nowrap">
                {ASCII_DIVIDER}
            </div>
            <div className="term-snap flex items-center overflow-x-auto no-scrollbar">
                {DOCK_SECTIONS.map((section) => {
                    const isActive = activeSection === section.key;
                    const label = section.key.toUpperCase();
                    return (
                        <Link
                            key={section.key}
                            to={sectionPath(section.key)}
                            onClick={onLinkClick}
                            aria-label={`Navigate to ${label} section`}
                            aria-current={isActive ? "page" : undefined}
                            className={`h-[3lh] min-w-[44px] px-[1ch] font-mono uppercase flex items-center justify-center cursor-pointer transition-none shrink-0 ${
                                isActive
                                    ? "bg-pink-500 text-black font-bold"
                                    : "text-neutral-400 hover:bg-white hover:text-black"
                            }`}
                        >
                            <span>
                                [{label}{isActive && <> <span className="cell">●</span></>}]
                            </span>
                        </Link>
                    );
                })}

                {/* A11Y Setting Button */}
                <button
                    type="button"
                    onClick={toggleA11yToolbar}
                    aria-label="Toggle Accessibility & Performance Settings"
                    aria-expanded={isA11yToolbarOpen}
                    className={`ml-auto h-[3lh] min-w-[44px] px-[1ch] font-mono uppercase flex items-center justify-center cursor-pointer transition-none shrink-0 ${
                        isA11yToolbarOpen
                            ? "bg-[#ff0080] text-black font-bold"
                            : "text-[#ff0080] hover:bg-[#ff0080] hover:text-black"
                    }`}
                >
                    <span>[A11Y]</span>
                </button>
            </div>
        </nav>
    );
}
