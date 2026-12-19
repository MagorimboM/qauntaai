/*
 * photo.tsx
 * What it does: an <img> that swaps to a plain panel (with optional text) if the file fails to load.
 * What it's for: every photo on the landing page, so a missing asset never leaves a broken-image icon.
 */

import { useState } from "react";

export default function Photo({
  src,
  alt,
  className = "",
  fallback = "Site photo unavailable",
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  fallback?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={`grid place-items-center bg-[#242424] p-4 text-center text-sm text-[#bdb9ab] ${className}`}>
        {fallback}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`object-cover ${className}`}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
