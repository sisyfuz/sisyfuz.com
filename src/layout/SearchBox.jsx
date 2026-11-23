// The floating SEARCH box drawn in ASCII near the bottom of the screen.
// This file is only how it looks; what typing and Enter do is in SiteLayout.jsx.
// Its position and width are the .term-search rules in src/index.css.
export default function SearchBox({ inputRef, value, isFocused, onFocusChange, onChange, onSubmit, onClear }) {
    return (
        <div
            className="term-search z-30 select-none cursor-pointer"
            onClick={() => inputRef.current?.focus()}
        >
            <div
                className={`font-mono uppercase transition-colors ${
                    isFocused
                        ? "text-white"
                        : value
                        ? "text-neutral-200"
                        : "text-neutral-400 hover:text-neutral-200"
                }`}
            >
                {/* Top ASCII border line */}
                <div className="flex items-center select-none overflow-hidden whitespace-nowrap text-neutral-600">
                    <span>+--[</span>
                    <span className="text-[#ff0080] font-bold">&gt;</span>
                    <span className={`font-bold transition-colors ${
                        isFocused ? "text-white" : "text-neutral-400"
                    }`}>
                        SEARCH
                    </span>
                    <span>]</span>
                    <span className="flex-1 overflow-hidden whitespace-nowrap text-neutral-700">
                        ----------------------------------------------------
                    </span>
                    <span>+</span>
                </div>

                {/* Middle ASCII interactive row */}
                <div className={`flex items-center transition-colors bg-black/95 ${
                    isFocused ? "text-white" : "text-neutral-300"
                }`}>
                    <span className="mr-[1ch] select-none text-neutral-600">|</span>
                    <span className="text-[#ff0080] font-bold mr-[1ch] select-none">&gt;</span>

                    <input
                        ref={inputRef}
                        type="text"
                        value={value}
                        placeholder={isFocused ? "" : "PRESS_TO_SEARCH"}
                        onFocus={() => onFocusChange(true)}
                        onBlur={() => onFocusChange(false)}
                        onChange={(e) => onChange(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                onSubmit();
                            } else if (e.key === "Escape") {
                                onClear();
                            }
                        }}
                        className="bg-transparent text-white font-mono uppercase outline-none border-none p-0 flex-1 min-w-0 placeholder:text-neutral-600"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck="false"
                    />

                    {/* Blinking Pink ASCII Cursor */}
                    <span className="cell animate-pulse text-[#ff0080] font-bold select-none mr-[1ch]">
                        {isFocused ? "█" : "_"}
                    </span>

                    {/* ESC Clear Button */}
                    {value && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onClear();
                            }}
                            className="font-mono font-bold uppercase text-neutral-400 hover:bg-[#ff0080] hover:text-black cursor-pointer select-none transition-none shrink-0"
                            title="Clear query (ESC)"
                        >
                            [ESC]
                        </button>
                    )}

                    <span className="ml-auto select-none text-neutral-600">|</span>
                </div>

                {/* Bottom ASCII border line */}
                <div className="flex items-center select-none overflow-hidden whitespace-nowrap text-neutral-600">
                    <span>+</span>
                    <span className="flex-1 overflow-hidden whitespace-nowrap text-neutral-700">
                        ----------------------------------------------------
                    </span>
                    <span>+</span>
                </div>
            </div>
        </div>
    );
}
