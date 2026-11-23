// The top of every page: the "sisyfuz" home link, the menu and the [A11Y] button.
// The menu links come from src/sections.js (entries with inMenu: true).
import { Link } from "react-router-dom";
import { useA11y } from "../context/A11yContext";
import { SECTIONS } from "../sections";
import { ASCII_DIVIDER } from "../utils/ascii";
import { sectionPath } from "../utils/routing";

const MENU_SECTIONS = SECTIONS.filter((section) => section.inMenu);

export default function SiteHeader({ activeSection, onLinkClick }) {
    const { isA11yToolbarOpen, toggleA11yToolbar } = useA11y();

    return (
        <div className="term-snap space-y-[1lh] pb-[2lh] z-10">
            <header role="banner" className="flex flex-wrap items-center justify-between gap-y-[1lh] gap-x-[2ch] uppercase">
                <Link
                    to="/"
                    onClick={onLinkClick}
                    className="font-bold cursor-pointer hover:bg-white hover:text-black"
                >
                    sisyfuz
                </Link>

                <nav role="navigation" aria-label="Main Navigation" className="flex flex-wrap items-center gap-x-[2ch] sm:gap-x-[3ch]">
                    {MENU_SECTIONS.map((section) => {
                        const isActive = activeSection === section.key;
                        return (
                            <Link
                                key={section.key}
                                to={sectionPath(section.key)}
                                onClick={onLinkClick}
                                aria-current={isActive ? "page" : undefined}
                                className={`cursor-pointer font-mono uppercase transition-colors ${
                                    isActive
                                        ? "bg-pink-500 text-black font-bold"
                                        : "text-neutral-400 hover:bg-white hover:text-black"
                                }`}
                            >
                                [{section.key}]
                            </Link>
                        );
                    })}

                    {/* Accessibility Settings Toggle */}
                    <button
                        type="button"
                        onClick={toggleA11yToolbar}
                        className={`cursor-pointer font-mono uppercase transition-colors ${
                            isA11yToolbarOpen
                                ? "bg-[#ff0080] text-black font-bold"
                                : "text-[#ff0080] hover:bg-[#ff0080] hover:text-black"
                        }`}
                        aria-label="Open Accessibility & Performance Toolbar"
                        aria-expanded={isA11yToolbarOpen}
                    >
                        [A11Y]
                    </button>
                </nav>
            </header>

            <div aria-hidden="true" className="text-neutral-600 select-none overflow-hidden whitespace-nowrap">
                {ASCII_DIVIDER}
            </div>
        </div>
    );
}
