import { MdOutlineSettings, MdOutlineHelpOutline, MdLogout } from "react-icons/md";
import { useNavigate } from "react-router";
import { useUser, useClerk } from "@clerk/react";

// Settings opens the settings page and Log out signs the person out. Help &
// Support has no destination in the app yet, so it is a TODO rather than a
// link to a placeholder page.

const barButton =
  "flex h-7 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs text-[#52525b] transition-colors hover:bg-[#f4f4f5] hover:text-[#18181b]";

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
    <header className="relative z-20 flex h-12 shrink-0 items-center justify-between border-b border-[#e4e4e7] bg-white/80 px-[18px] backdrop-blur-md">
      <button
        type="button"
        onClick={() => navigate("/")}
        className="flex cursor-pointer items-center focus:outline-none"
      >
        <span className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#18181b]">
          QUANTA
          <span className="text-[#c2410c]">
            A<span className="lowercase">i</span>
          </span>
        </span>
      </button>

      <div className="flex items-center gap-0.5">
        <button onClick={() => navigate("/settings")} className={barButton}>
          <MdOutlineSettings size={16} className="text-[#71717a]" />
          Settings
        </button>
        {/* TODO :: no Help & Support destination exists in the app yet */}
        <button className={barButton}>
          <MdOutlineHelpOutline size={16} className="text-[#71717a]" />
          Help &amp; Support
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="grid size-7 shrink-0 place-items-center rounded-full bg-[#27272a] text-[11px] font-semibold text-white">
            {initial}
          </div>
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-xs font-medium text-[#18181b]">
              {displayName}
            </span>
            <span className="truncate text-[11px] text-[#71717a]">{email}</span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex h-7 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs text-[#52525b] transition-colors hover:bg-[#fef2f2] hover:text-[#b91c1c]"
        >
          <MdLogout size={16} />
          Log out
        </button>
      </div>
    </header>
  );
}