/**
 * workspaceSwitcherSidebar.tsx
 *
 * WorkspaceSwitcherSidebar: the top bar of the workspace switcher, with the
 * Quanta name, Settings, Help & Support, the signed-in person and Log out.
 */

import { MdOutlineSettings, MdOutlineHelpOutline, MdLogout } from "react-icons/md";
import { useNavigate } from "react-router";
import { useUser, useClerk } from "@clerk/react";

// Settings opens the settings page and Log out signs the person out. Help &
// Support has no destination in the app yet, so it is a TODO rather than a
// link to a placeholder page.

export function WorkspaceSwitcherSidebar() {
  const navigate = useNavigate();
  const { user } = useUser();
  const { signOut } = useClerk();

  const displayName = user?.fullName ?? user?.firstName ?? "User";
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const initial = (user?.firstName?.[0] ?? "U").toUpperCase();

  async function handleLogout() {
    await signOut();
    navigate("/");
  }

  return (
    <header className="relative z-20 flex min-h-14 shrink-0 items-center justify-between border-b border-[#262626] bg-[#151515]/80 px-7 backdrop-blur-md">
      <button
        type="button"
        onClick={() => navigate("/")}
        className="flex cursor-pointer items-center focus:outline-none"
      >
        <span className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#f2efe6]">
          QUANTA
          <span className="text-[#f4e0ad]">
            A<span className="lowercase">i</span>
          </span>
        </span>
      </button>

      <div className="flex items-center gap-0.5">
        <button
          onClick={() => navigate("/settings")}
          className="flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] px-2.5 text-sm text-[#a8a496] transition-colors hover:bg-[#1f1f1f] hover:text-[#f2efe6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40"
        >
          <MdOutlineSettings size={16} className="text-[#a8a496]" />
          Settings
        </button>
        {/* TODO :: no Help & Support destination exists in the app yet */}
        <button className="flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] px-2.5 text-sm text-[#a8a496] transition-colors hover:bg-[#1f1f1f] hover:text-[#f2efe6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40">
          <MdOutlineHelpOutline size={16} className="text-[#a8a496]" />
          Help &amp; Support
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="grid size-[30px] shrink-0 place-items-center rounded-[2px] border border-[#3a3a3a] text-xs font-semibold text-[#f4e0ad]">
            {initial}
          </div>
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-sm font-medium text-[#f2efe6]">
              {displayName}
            </span>
            <span className="truncate text-xs text-[#a8a496]">{email}</span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] px-2.5 text-sm text-[#a8a496] transition-colors hover:bg-[#2a1a18] hover:text-[#ff8a7a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40"
        >
          <MdLogout size={16} />
          Log out
        </button>
      </div>
    </header>
  );
}