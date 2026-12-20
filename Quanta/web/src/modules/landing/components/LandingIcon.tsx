/*
 * landingIcons.tsx
 * What it does: the one small icon used on the landing page, the dark round "play" button.
 * What it's for: shown inside the "Watch it work" button in the hero.
 */

export function PlayButton({ small = false }: { small?: boolean }) {
  return (
    <span
      className={`grid place-items-center rounded-full bg-[#151515] ${
        small ? "size-[22px]" : "size-[37px] shadow-[0_0_0_8px_rgba(21,21,21,.08)]"
      }`}
    >
      <span
        className={`ml-[3px] h-0 w-0 border-y-transparent border-l-white ${
          small ? "border-y-[3px] border-l-[5px]" : "border-y-[5px] border-l-[8px]"
        }`}
      />
    </span>
  );
}