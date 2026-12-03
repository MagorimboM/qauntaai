import {
  MdOutlineDashboard,
  MdOutlinePages,
  MdMenuBook,
  MdOutlineSettings,
  MdOutlineChevronLeft,
  MdOutlineChevronRight,
} from "react-icons/md";

import { NavLink, useNavigate } from "react-router";
import { useState } from "react";

// TODO :: [feature] The workspace tile always says "Quanta / Main Workspace".
// Show the active company's (or "My Workspace") real name and initial once the
// shell has it.
export function SideBarComp({}) {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [dropDownListModal, setDropDownListModal] = useState(false);

  const sideBarList = [
    {
      name: "Dashboard",
      icon: <MdOutlineDashboard size={18} />,
      url: "/dashboard",
    },
    { name: "Projects", icon: <MdOutlinePages size={18} />, url: "/projects" },
    { name: "Recipes", icon: <MdMenuBook size={18} />, url: "/recipes" },
    {
      name: "Settings",
      icon: <MdOutlineSettings size={18} />,
      url: "/settings",
    },
  ];

  function toggleDropdown() {
    setDropDownListModal((prev) => !prev);
  }

  function toggleSidebar() {
    setIsCollapsed((prev) => !prev);
  }
  function gotToWorkSpaces() {
    localStorage.removeItem("workspaceId");
    localStorage.removeItem("companyId");
    localStorage.removeItem("projectId");
    navigate("/");
  }
  return (
    <aside
      className={`flex h-screen shrink-0 flex-col border-r border-[#e4e4e7] bg-white font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em] text-[#18181b] transition-[width] duration-300 ${
        isCollapsed ? "w-14" : "w-56"
      }`}
    >
      {/* Header */}
      <div
        className={`flex h-12 shrink-0 items-center border-b border-[#e4e4e7] px-2.5 ${
          isCollapsed ? "justify-center" : "justify-between"
        }`}
      >
        {!isCollapsed && (
          <div className="flex items-center gap-2 pl-1.5">
            <span className="size-[18px] rounded-[5px] bg-[#27272a]" />
            <span className="text-sm font-semibold tracking-[-0.01em]">
              Quanta
            </span>
          </div>
        )}

        <button
          onClick={() => toggleSidebar()}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="grid size-7 cursor-pointer place-items-center rounded-lg text-[#71717a] transition-colors hover:bg-[#f4f4f5] hover:text-[#18181b]"
        >
          {isCollapsed ? (
            <MdOutlineChevronRight size={18} />
          ) : (
            <MdOutlineChevronLeft size={18} />
          )}
        </button>
      </div>

      {/* Workspace Selector */}
      <div className="relative border-b border-[#f0f0f1] p-2">
        <button
          onClick={() => toggleDropdown()}
          aria-label="Switch workspace"
          title="Switch workspace"
          className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-[#f4f4f5] ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <div className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#27272a] text-xs font-semibold text-white">
            Q
          </div>

          {!isCollapsed && (
            <div className="min-w-0 text-left leading-tight">
              <div className="truncate text-xs font-medium text-[#18181b]">
                Quanta
              </div>
              <div className="truncate text-[11px] text-[#71717a]">
                Main Workspace
              </div>
            </div>
          )}
        </button>
        {dropDownListModal && !isCollapsed && (
          <div className="absolute inset-x-2 z-10 mt-1.5 rounded-xl border border-[#e4e4e7] bg-white p-1 shadow-[0_12px_30px_rgba(24,24,27,0.12)]">
            <button
              onClick={() => {
                gotToWorkSpaces();
              }}
              className="flex h-8 w-full cursor-pointer items-center rounded-lg px-2 text-left text-xs font-medium text-[#27272a] transition-colors hover:bg-[#fff7ed] hover:text-[#c2410c]"
            >
              View all workspaces
            </button>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-0.5 p-2" aria-label="Main">
        {sideBarList.map((option) => (
          <NavLink
            key={option.url}
            to={option.url}
            title={isCollapsed ? option.name : undefined}
            aria-label={option.name}
            className={({ isActive }) =>
              `flex h-8 items-center gap-2.5 rounded-lg text-xs font-medium transition-colors ${
                isCollapsed ? "justify-center" : "px-2.5"
              } ${
                isActive
                  ? "bg-[#fff7ed] text-[#c2410c]"
                  : "text-[#52525b] hover:bg-[#f4f4f5] hover:text-[#18181b]"
              }`
            }
          >
            {option.icon}

            {!isCollapsed && <span>{option.name}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}