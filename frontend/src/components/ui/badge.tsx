import React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  variant?: "default" | "outline" | "subtle";
}

export function Badge({
  children,
  variant = "default",
  className,
  ...props
}: BadgeProps) {
  const baseStyles =
    "inline-block font-mono text-[10px] tracking-[0.2em] uppercase";

  const variantStyles = {
    default: "text-[#141414] font-medium",
    outline: "border border-[#D1CDC3] px-2 py-0.5 text-[#4A4742]",
    subtle: "text-[#6E6A63] font-normal",
  };

  return (
    <span
      className={cn(baseStyles, variantStyles[variant], className)}
      {...props}
    >
      {children}
    </span>
  );
}
