// The frame around every page: header, the current page, footer, search box and
// mobile dock. It reads the URL to pick the page and runs the search box.
// To add or remove a page, edit src/sections.js, not this file.
import { useState, useEffect, useRef, useCallback, useMemo, lazy, Suspense } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDisco } from "../context/DiscoContext";
import { useA11y } from "../context/A11yContext";
import { SECTIONS } from "../sections";
import { parseRoute, sectionPath, isPlainLeftClick } from "../utils/routing";
import { parseCommand, isCommandPrefix, normalizeSearchInput } from "../utils/commands";
import A11yToolbar from "../components/A11yToolbar";
import HomePage from "../pages/HomePage";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import SearchBox from "./SearchBox";
import MobileDock from "./MobileDock";
import TermScrollSnap from "./TermScrollSnap";

// Section key -> page component. Each page file is downloaded the first time it is opened.
const PAGES = {};
for (const section of SECTIONS) {
    if (section.load) PAGES[section.key] = lazy(section.load);
}

function PageLoading() {
    return (
        <div className="py-[4lh] font-mono uppercase text-neutral-500 animate-pulse select-none">
            [ LOADING_VIEW... ]
        </div>
    );
}

export default function SiteLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const { discoMode, setDiscoMode, searchQuery, setSearchQuery } = useDisco();
    const { toggleA11yToolbar } = useA11y();

    // The URL is the source of truth for the active view and project detail.
    const route = useMemo(
        () => parseRoute(location.pathname, location.hash),
        [location.pathname, location.hash]
    );
    const activeSection = route.section;
    const selectedWorkSlug = route.slug;
    const isWorkList = activeSection === "work" && !selectedWorkSlug;
    const Page = PAGES[activeSection];

    const [buffer, setBuffer] = useState("");
    const [isSearchFocused, setIsSearchFocused] = useState(false);

    const inputRef = useRef(null);

    // Legacy URLs (e.g. /work#slug) are replaced with their canonical form.
    useEffect(() => {
        if (route.redirect) navigate(route.redirect, { replace: true });
    }, [route.redirect, navigate]);

    // Reset the search buffer + active filter, optionally blurring the input.
    const clearSearch = useCallback(({ blur = true } = {}) => {
        setBuffer("");
        setSearchQuery("");
        if (blur) inputRef.current?.blur();
    }, [setSearchQuery]);

    const resetForNavigation = () => {
        clearSearch({ blur: false });
        window.scrollTo({ top: 0, behavior: 'instant' });
    };

    // For pages that navigate with a button (AboutPage, PrivacyPage).
    const handleSwitchSection = (sectionKey) => {
        resetForNavigation();
        navigate(sectionPath(sectionKey));
    };

    // onClick for nav <Link>s: same side effects as handleSwitchSection, but only
    // for plain clicks, so ctrl/cmd/middle-click can open a new tab untouched.
    const handleNavLinkClick = (e) => {
        if (isPlainLeftClick(e)) resetForNavigation();
    };

    // While typing, the buffer is always a search filter. Jump to the /work list
    // to show results, unless the buffer may still become a command name (e.g. "arch").
    const handleSearchInput = useCallback((raw) => {
        const clean = normalizeSearchInput(raw, 25);
        setBuffer(clean);
        const q = clean.trim();
        setSearchQuery(q);
        if (q.length > 0 && !isWorkList && !isCommandPrefix(q)) {
            navigate("/work");
        }
    }, [isWorkList, navigate, setSearchQuery]);

    // On Enter: run the command if the whole buffer is exactly one, else keep the filter.
    const submitSearch = useCallback(() => {
        const command = parseCommand(buffer);
        if (!command) {
            if (buffer.trim().length > 0 && !isWorkList) {
                navigate("/work");
            }
            inputRef.current?.blur();
            return;
        }

        if (command.type === "toggleA11y") {
            toggleA11yToolbar();
        } else if (command.type === "toggleDisco") {
            setDiscoMode(prev => !prev);
        } else if (command.type === "navigate") {
            navigate(command.to);
        } else if (command.type === "open") {
            window.location.assign(command.url);
        }
        clearSearch();
    }, [buffer, clearSearch, isWorkList, navigate, setDiscoMode, toggleA11yToolbar]);

    // Clear search on global Escape key
    useEffect(() => {
        const handleGlobalKeyDown = (e) => {
            if (e.key === "Escape") {
                clearSearch();
            }
        };

        window.addEventListener("keydown", handleGlobalKeyDown);
        return () => window.removeEventListener("keydown", handleGlobalKeyDown);
    }, [clearSearch]);

    return (
        <div className={`min-h-[round(down,100dvh,1lh)] w-full bg-[#050505] text-[#f0f0f0] font-mono px-[2ch] sm:px-[4ch] md:px-[8ch] lg:px-[12ch] py-[1lh] sm:py-[2lh] md:py-[2lh] flex flex-col justify-between select-text relative ${
            discoMode ? "animate-disco" : ""
        }`}>
            <TermScrollSnap />

            {/* Keyboard Skip to Content */}
            <a
                href="#main-content"
                onClick={(e) => {
                    e.preventDefault();
                    const main = document.getElementById("main-content");
                    if (main) {
                        main.focus();
                        main.scrollIntoView({ behavior: "smooth" });
                    }
                }}
                className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[9999] focus:bg-[#ff0080] focus:text-black focus:font-mono focus:font-bold focus:px-[2ch] focus:py-[0.5lh] focus:outline-none"
            >
                [SKIP_TO_CONTENT]
            </a>

            <SiteHeader activeSection={activeSection} onLinkClick={handleNavLinkClick} />

            {/* Dedicated screen-reader live announcements for search and filter updates */}
            <div className="sr-only" aria-live="polite" aria-atomic="true">
                {searchQuery ? `Active filter: ${searchQuery}` : ""}
            </div>

            {/* Main Content Body */}
            <main id="main-content" tabIndex="-1" role="main" className="term-snap flex-1 pb-[6lh] md:pb-[3lh] z-10 outline-none">
                {activeSection === "home" && (
                    <HomePage onLinkClick={handleNavLinkClick} />
                )}

                {/* Every page gets the same props and uses the ones it needs. */}
                <Suspense fallback={<PageLoading />}>
                    {Page && (
                        <Page selectedId={selectedWorkSlug} onNavigate={handleSwitchSection} />
                    )}
                </Suspense>
            </main>

            <SiteFooter activeSection={activeSection} onLinkClick={handleNavLinkClick} />

            <SearchBox
                inputRef={inputRef}
                value={buffer}
                isFocused={isSearchFocused}
                onFocusChange={setIsSearchFocused}
                onChange={handleSearchInput}
                onSubmit={submitSearch}
                onClear={clearSearch}
            />

            {/* Mobile TUI Command Dock (<768px) */}
            <MobileDock
                activeSection={activeSection}
                onLinkClick={handleNavLinkClick}
                isSearchFocused={isSearchFocused}
            />

            {/* Accessibility Settings Toolbar Modal */}
            <A11yToolbar />

        </div>
    );
}
