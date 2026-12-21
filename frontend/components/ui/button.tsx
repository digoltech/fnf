import { cn } from "@/lib/utils";
export function Button({
  className,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 text-sm font-semibold rounded-lg border border-slate-200 bg-white px-3 py-2 hover:bg-slate-50 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
