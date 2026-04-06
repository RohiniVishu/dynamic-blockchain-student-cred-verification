import { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type Props = HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "valid" | "revoked";
};

const toneMap = {
  neutral: "border-slate-700 bg-slate-800 text-slate-300",
  valid: "border-emerald-700/40 bg-emerald-900/35 text-emerald-300",
  revoked: "border-rose-700/40 bg-rose-900/35 text-rose-300",
};

export function Badge({ tone = "neutral", className, ...props }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        toneMap[tone],
        className,
      )}
      {...props}
    />
  );
}
