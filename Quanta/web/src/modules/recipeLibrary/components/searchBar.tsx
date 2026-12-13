/**
 * searchBar.tsx
 *
 * SearchBar: the search box above the recipe list. It waits until the user
 * stops typing before it searches.
 */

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
    <label className="flex h-9 w-full items-center gap-2 rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 transition-colors focus-within:border-[#f4e0ad] focus-within:ring-2 focus-within:ring-[#f4e0ad]/20">
      <FiSearch size={15} className="shrink-0 text-[#8a8678]" />
      <input
        value={userInput}
        onChange={(e) => handleChange(e.target.value)}
        type="text"
        aria-label="Search recipes"
        placeholder="Search by name or description"
        className="w-full bg-transparent text-sm text-[#f2efe6] outline-none placeholder:text-[#8a8678]"
      />
    </label>
  );
}