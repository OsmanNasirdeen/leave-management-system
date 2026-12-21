import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", {
  variants: {
    variant: {
      neutral: "bg-[#edf0f3] text-[#4f5d68]",
      pending: "bg-[#fff3d6] text-[#80550e]",
      approved: "bg-[#e3f4eb] text-[#1d6848]",
      rejected: "bg-[#f9e5e3] text-[#92362f]",
      cancelled: "bg-[#eceef1] text-[#626d77]",
    },
  },
  defaultVariants: { variant: "neutral" },
});

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
