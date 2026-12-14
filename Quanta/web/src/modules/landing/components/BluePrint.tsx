/*
 * blueprint.tsx
 * What it does: draws a simple house floor plan as an SVG in the current text colour.
 * What it's for: the faint plan behind the hero message, and the plan shown inside the product-screen mockups.
 */

export default function Blueprint({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 760 520" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        <path strokeWidth="7" d="M92 88H654V431H92zM92 238h186V88m180 0v155h196M278 238v193m180-188v188M278 337h180" />
        <path strokeWidth="2" d="M112 108h146v110H112zm186 0h140v110H298zm180 155h156v148H478zM298 357h140v54H298z" />
        <path strokeWidth="1" strokeDasharray="4 8" d="M92 58h562M68 88v343M92 463h562M682 88v343" />
        <path strokeWidth="1" d="M92 52v12m562-12v12M62 88h12m-12 343h12M92 457v12m562-12v12M676 88h12m-12 343h12" />
        <path strokeWidth="2" d="M278 265a44 44 0 0 1-44 44v-44M458 292a44 44 0 0 0 44 44v-44M374 337a38 38 0 0 1-38-38h38" />
        <path strokeWidth="1.5" d="M130 146h74v32h-74zm18 8v16m18-16v16m18-16v16M506 286h86v64h-86zm11 12h64v40h-64zM325 138h84v44h-84M126 375h100m-50-22v44M128 113v-22m20 22v-22m436 172v-22m18 22v-22" />
      </g>
      <g fill="currentColor" className="font-mono text-[9px] tracking-[.08em]">
        <text x="135" y="205">LIVING</text>
        <text x="326" y="205">KITCHEN</text>
        <text x="125" y="327">GARAGE</text>
        <text x="510" y="383">BED 01</text>
        <text x="308" y="395">BATH</text>
      </g>
    </svg>
  );
}