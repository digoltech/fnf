import { cn } from "@/lib/utils";
export function Button({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"button"> & { size?: "default" | "sm" }) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 text-[13px] font-semibold rounded-[12px] border border-[var(--btn-border)] bg-[var(--btn-bg)] text-[var(--btn-fg)] px-3.5 py-2 hover:bg-[var(--btn-hover)] disabled:opacity-50 transition-colors",
        size === "sm" && "px-2 py-1 text-xs",
        className,
      )}
      {...props}
    />
  );
}
