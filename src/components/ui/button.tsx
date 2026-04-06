import { ButtonHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

const variantMap: Record<Variant, string> = {
  primary: "bg-teal-500 text-slate-950 hover:bg-teal-400",
  secondary: "bg-slate-900 border border-slate-700 text-slate-100 hover:bg-slate-800",
  ghost: "text-slate-300 hover:bg-slate-800",
  danger: "bg-rose-700 text-white hover:bg-rose-600",
};

export function Button({ className, variant = "primary", ...props }: Props) {
  return (
    <button
      className={cn(
        "inline-flex h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
        variantMap[variant],
        className,
      )}
      {...props}
    />
  );
}
