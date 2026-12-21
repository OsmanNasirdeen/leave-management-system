import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="flex items-start gap-3 border border-[#e8beb9] bg-[#fff7f6] p-4 text-sm text-[#7f302b]">
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      <div className="flex-1"><p>{message}</p>{retry && <Button variant="ghost" size="sm" className="mt-2 px-0 text-[#7f302b]" onClick={retry}>Try again</Button>}</div>
    </div>
  );
}
