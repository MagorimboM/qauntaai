// Shown in place of a list when its request FAILED, so a failure never looks
// like "you have nothing yet". Put it at @/common/components/loadError.tsx.
export function LoadError({
  message = "Couldn't load this.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex w-full flex-1 flex-col items-center justify-center gap-2.5 px-3 py-10 text-center"
    >
      <p className="text-xs text-[#b91c1c]">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-7 cursor-pointer items-center rounded-lg border border-[#d4d4d8] bg-white px-3 text-xs font-medium text-[#27272a] transition-colors hover:bg-[#f4f4f5]"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}