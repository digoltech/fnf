import { cn } from "@/lib/utils";
export function Button({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"button"> & { size?: "default" | "sm" }) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 text-sm font-semibold rounded-lg border border-slate-200 bg-white px-3 py-2 hover:bg-slate-50 disabled:opacity-50",
        size === "sm" && "px-2 py-1 text-xs",
        className,
      )}
      {...props}
    />
  );
}
