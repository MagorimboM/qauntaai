/**
 * searchBarComp.tsx
 *
 * SearchBarComp: the search box above the projects list. A search runs when
 * the user presses Enter or clicks Search, and clearing the box shows the full
 * list again.
 */

import { useState } from "react";
import { MdOutlineSearch } from "react-icons/md";

// Search box for the projects list. A search runs when the user presses Enter
// or clicks the button, not on every keystroke, so each search is one deliberate
// request. Clearing the box shows the full list again straight away.
export function SearchBarComp({
  onSearch,
}: {
  onSearch: (term: string) => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");

  function handleChange(value: string) {
    setSearchTerm(value);
    if (value === "" && searchTerm !== "") onSearch("");
  }

  function submitSearch() {
    onSearch(searchTerm.trim());
  }

  return (
    <div className="flex h-9 items-center gap-2 rounded-[2px] border border-[#2e2e2e] bg-[#151515] pl-3 pr-1 transition-colors focus-within:border-[#f4e0ad] focus-within:ring-2 focus-within:ring-[#f4e0ad]/20">
      <MdOutlineSearch size={16} className="shrink-0 text-[#8a8678]" />
      <input
        className="min-w-0 flex-1 bg-transparent text-sm text-[#f2efe6] outline-none placeholder:text-[#8a8678]"
        type="text"
        aria-label="Search projects"
        placeholder="Search by project or client"
        value={searchTerm}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submitSearch();
        }}
      />

      <button
        type="button"
        title="submit-search-term"
        onClick={submitSearch}
        className="h-7 cursor-pointer rounded-[2px] border border-[#2e2e2e] bg-transparent px-2.5 text-xs font-medium text-[#f2efe6] transition-colors hover:bg-[#262626]"
      >
        Search
      </button>
    </div>
  );
}