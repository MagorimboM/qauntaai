import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import type { LocalErrorInput } from "@/common/components/contracts/requests";

export function LocalErrorComp({
  localError,
  setLocalError,
}: {
  localError: LocalErrorInput;
  setLocalError: () => void;
}) {
  if (!localError) return null;

  return (
    <Alert
      variant="destructive"
      className="border-[#2a2a2a] bg-[#1f1f1f] text-[#ff8a7a] [&>svg]:text-[#ff8a7a]"
    >
      <AlertCircle className="h-4 w-4" />
      <AlertTitle className="text-[#f2efe6]">
        {localError.type} — {localError.code}
      </AlertTitle>
      <AlertDescription className="flex items-center justify-between gap-4">
        <span className="text-[#a8a496]">{localError.message}</span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setLocalError()}
          className="shrink-0 cursor-pointer border-[#2e2e2e] bg-transparent text-[#f2efe6] hover:bg-[#262626] hover:text-[#f2efe6]"
        >
          OK
        </Button>
      </AlertDescription>
    </Alert>
  );
}