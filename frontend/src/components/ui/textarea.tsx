import * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "flex min-h-28 w-full resize-y rounded-md border border-rule bg-white px-3 py-2 text-sm placeholder:text-[#8a949e] focus-visible:outline-2 focus-visible:outline-offset-1 disabled:cursor-not-allowed disabled:bg-[#f1f3f5]",
        className,
      )}
      {...props}
    />
  );
}
