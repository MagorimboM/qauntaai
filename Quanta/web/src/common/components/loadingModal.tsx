// Full-screen "please wait" with a message, shown while something is saving,
// deleting or signing in, so the person can't click around mid-request.
// One component for every screen; only the message changes.
export function LoadingModal({
  show,
  message,
}: {
  show: boolean;
  message: string;
}) {
  if (!show) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 font-['Inter',ui-sans-serif,system-ui,sans-serif] backdrop-blur-sm"
    >
      <div className="flex flex-col items-center gap-4 rounded-[10px] border border-[#2a2a2a] bg-[#1f1f1f] p-6">
        <div className="flex items-center gap-1.5">
          <span className="size-2 animate-bounce rounded-full bg-[#f4e0ad] [animation-delay:-0.3s]" />
          <span className="size-2 animate-bounce rounded-full bg-[#f4e0ad] [animation-delay:-0.15s]" />
          <span className="size-2 animate-bounce rounded-full bg-[#f4e0ad]" />
        </div>
        <p className="text-xs text-[#a8a496]">{message}</p>
      </div>
    </div>
  );
}