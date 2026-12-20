/*
 * authLayout.tsx
 * What it does: the frame shared by the log in, register and account recovery pages. A split screen: a full-height site photo
 * with a headline over it on one side, and the form on a white background on the other. `side` says which side the photo is on, and the QUANTA
 * wordmark (which goes back to the landing page) sits on the photo when the photo is on the left, or above the form when it is
 * on the right. On phones the two sides stack.
 *  - `intro`: the headline and supporting line shown over the photo
 *  - `children`: the form
 * What it's for: gives the three auth pages one consistent look, so each page only holds its own form and Clerk logic.
 */

import { useNavigate } from "react-router";

export function AuthLayout({
  image,
  imageAlt,
  imagePosition = "50% 40%",
  side,
  intro,
  children,
}: {
  image: string;
  imageAlt: string;
  imagePosition?: string;
  side: "left" | "right";
  intro: React.ReactNode;
  children: React.ReactNode;
}) {
  const navigate = useNavigate();

  const logo = (
    <button
      type="button"
      onClick={() => navigate("/")}
      aria-label="Quanta home"
      className={`inline-flex min-h-11 cursor-pointer items-center self-start text-2xl font-semibold tracking-[-.04em] ${side === "left" ? "text-[#f2efe6]" : "text-[#151515]"}`}
    >
      QUANTA<span className={side === "left" ? "text-[#f4e0ad]" : "text-[#8a6a1f]"}>.</span>
    </button>
  );

  return (
    <main className="grid min-h-svh bg-white text-[#151515] md:grid-cols-2">
      <aside
        className={`relative isolate flex min-h-[300px] min-w-0 flex-col overflow-hidden bg-[#20201d] p-6 text-[#f2efe6] md:min-h-svh md:p-10 xl:p-14 ${
          side === "left"
            ? "order-1 justify-between"
            : "order-2 justify-end border-t border-[#e3e3e0] md:border-l md:border-t-0"
        }`}
      >
        <img
          src={image}
          alt={imageAlt}
          style={{ objectPosition: imagePosition }}
          className="absolute inset-0 -z-30 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-20 bg-[#151515]/50" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#151515]/90 via-[#151515]/20 to-transparent" />
        {side === "left" ? logo : null}
        <div className="mt-12 w-full">
          <div aria-hidden="true" className="mb-5 h-px w-10 bg-[#f4e0ad]" />
          {intro}
        </div>
      </aside>

      <section
        className={`flex min-w-0 flex-col px-6 py-9 md:px-10 md:py-12 ${
          side === "left"
            ? "order-2 border-t border-[#e3e3e0] md:border-l md:border-t-0"
            : "order-1"
        }`}
      >
        {side === "right" ? <div className="mb-6">{logo}</div> : null}
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-[380px]">{children}</div>
        </div>
      </section>
    </main>
  );
}