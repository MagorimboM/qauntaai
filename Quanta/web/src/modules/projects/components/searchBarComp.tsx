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
    <div className="flex h-8 items-center gap-2 rounded-lg border border-[#d4d4d8] bg-white pl-2.5 pr-1 transition-colors focus-within:border-[#c2410c] focus-within:ring-2 focus-within:ring-[#c2410c]/10">
      <MdOutlineSearch size={15} className="shrink-0 text-[#a1a1aa]" />
      <input
        className="min-w-0 flex-1 bg-transparent text-xs text-[#27272a] outline-none placeholder:text-[#a1a1aa]"
        type="text"
        aria-label="Search projects"
        placeholder="Search projects by name or description…"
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
        className="h-6 cursor-pointer rounded-md border border-[#e4e4e7] bg-[#fafafa] px-2 text-[11px] font-medium text-[#52525b] transition-colors hover:bg-[#f4f4f5]"
      >
        Search
      </button>
    </div>
  );
}