/**
 * sideBarComp.tsx
 *
 * SideBarComp: the app's left sidebar. A workspace switcher at the top, the
 * main navigation (Dashboard, Projects, Recipes, Settings), and at the bottom
 * the collapse control and Logout, which signs the user out and returns to the
 * start page.
 */

import {
  MdOutlineDashboard,
  MdOutlinePages,
  MdMenuBook,
  MdOutlineSettings,
  MdOutlineChevronLeft,
  MdOutlineChevronRight,
  MdLogout,
} from "react-icons/md";

import { NavLink, useNavigate } from "react-router";
import { useState } from "react";
import { useUser, useClerk } from "@clerk/react";

// TODO :: [feature] The workspace tile always says "Quanta / Main Workspace".
// Show the active company's (or "My Workspace") real name and initial once the
// shell has it.
export function SideBarComp({}) {
  const { signOut } = useClerk();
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
    // the workspace menu only exists in the wide sidebar
    setDropDownListModal(false);
  }
  function gotToWorkSpaces() {
    localStorage.removeItem("workspaceId");
    localStorage.removeItem("companyId");
    localStorage.removeItem("projectId");
    navigate("/");
  }
  return (
    <aside
      className={`flex h-screen shrink-0 flex-col border-r border-[#2a2a2a] bg-[#151515] font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em] text-[#f2efe6] transition-[width] duration-300 ${
        isCollapsed ? "w-14" : "w-56"
      }`}
    >
      {/* Workspace selector: the top of the sidebar, now that the title row is gone */}
      <div className="relative flex h-14 shrink-0 items-center border-b border-[#2a2a2a] px-2">
        <button
          onClick={() => toggleDropdown()}
          aria-label="Switch workspace"
          title="Switch workspace"
          className={`flex w-full cursor-pointer items-center gap-2.5 rounded-[2px] p-1.5 transition-colors hover:bg-[#242424] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <div className="grid size-7 shrink-0 place-items-center rounded-[2px] bg-[#f4e0ad] text-xs font-semibold text-[#1f1f1f]">
            Q
          </div>

          {!isCollapsed && (
            <div className="min-w-0 text-left leading-tight">
              <div className="truncate text-xs font-medium text-[#f2efe6]">
                Quanta
              </div>
              <div className="truncate text-[11px] text-[#a8a496]">
                Main Workspace
              </div>
            </div>
          )}
        </button>
        {dropDownListModal && !isCollapsed && (
          <div className="absolute inset-x-2 top-full z-10 mt-1 rounded-[2px] border border-[#2a2a2a] bg-[#1f1f1f] p-1">
            <button
              onClick={() => {
                gotToWorkSpaces();
              }}
              className="flex h-8 w-full cursor-pointer items-center rounded-[2px] px-2 text-left text-xs font-medium text-[#f2efe6] transition-colors hover:bg-[#262626] hover:text-[#f4e0ad]"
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
              `flex h-8 items-center gap-2.5 rounded-[2px] text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 ${
                isCollapsed ? "justify-center" : "px-2.5"
              } ${
                isActive
                  ? "bg-[#242424] text-[#f4e0ad]"
                  : "text-[#a8a496] hover:bg-[#242424] hover:text-[#f2efe6]"
              }`
            }
          >
            {option.icon}

            {!isCollapsed && <span>{option.name}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse control: pinned to the bottom, out of the way of the navigation */}
      <div className="mt-auto flex flex-col gap-0.5 border-t border-[#2a2a2a] p-2">
        <button
          onClick={() => {
            signOut();
            navigate("/");
          }}
          aria-label="Logout"
          title={isCollapsed ? "Logout" : undefined}
          className={`flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-[2px] text-xs font-medium text-[#a8a496] transition-colors hover:bg-[#ff8a7a]/10 hover:text-[#ff8a7a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 ${
            isCollapsed ? "justify-center" : "px-2.5"
          }`}
        >
          <MdLogout size={18} />
          {!isCollapsed && <span>Logout</span>}
        </button>
        <button
          onClick={() => toggleSidebar()}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={`flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-[2px] text-xs font-medium text-[#a8a496] transition-colors hover:bg-[#242424] hover:text-[#f2efe6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 ${
            isCollapsed ? "justify-center" : "px-2.5"
          }`}
        >
          {isCollapsed ? (
            <MdOutlineChevronRight size={18} />
          ) : (
            <MdOutlineChevronLeft size={18} />
          )}
          {!isCollapsed && <span>Collapse</span>}
        </button>
        
      </div>
    </aside>
  );
}