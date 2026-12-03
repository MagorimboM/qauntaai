import { useEffect, useRef, useState } from "react";
import { FiSearch } from "react-icons/fi";

const SEARCH_DELAY_MS = 400;

// Search box for the recipe list. The search runs shortly after the user stops
// typing, so it isn't one request per keystroke. What they type is passed on as
// typed (spaces included); only the ends are trimmed when it is sent.
export function SearchBar({
  onSearch,
}: {
  onSearch: (term: string) => void;
}) {
  const [userInput, setUserInput] = useState<string>("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleChange(value: string) {
    setUserInput(value);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onSearch(value.trim()), SEARCH_DELAY_MS);
  }

  // Don't fire a search after the box has left the screen
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <label className="flex h-8 w-full items-center gap-2 rounded-lg border border-[#d4d4d8] bg-white px-2.5 transition-colors focus-within:border-[#c2410c] focus-within:ring-2 focus-within:ring-[#c2410c]/10">
      <FiSearch size={14} className="shrink-0 text-[#a1a1aa]" />
      <input
        value={userInput}
        onChange={(e) => handleChange(e.target.value)}
        type="text"
        aria-label="Search recipes"
        placeholder="Search recipes by name or description…"
        className="w-full bg-transparent text-xs text-[#27272a] outline-none placeholder:text-[#a1a1aa]"
      />
    </label>
  );
}