import { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-[0_12px_28px_rgba(0,0,0,0.38)] backdrop-blur",
        className,
      )}
      {...props}
    />
  );
}
