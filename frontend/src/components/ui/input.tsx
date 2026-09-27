import React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", error, ...props }, ref) => {
    return (
      <div className="w-full">
        <input
          type={type}
          className={cn(
            "w-full bg-[#EAE7E0] border border-[#D1CDC3] px-4 py-3 text-sm text-[#141414] placeholder-[#8C877D] font-sans focus:outline-none focus:border-[#141414] transition-colors",
            error && "border-red-600 focus:border-red-600",
            className
          )}
          ref={ref}
          {...props}
        />
        {error && (
          <p className="mt-1 font-mono text-[11px] text-red-600 tracking-wider">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
