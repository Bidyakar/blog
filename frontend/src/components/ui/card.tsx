import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  bordered?: boolean;
}

export function Card({
  className,
  bordered = true,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "bg-[#F3F1EC]",
        bordered && "border border-[#D1CDC3]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
