import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "link";
  size?: "sm" | "md" | "lg";
  href?: string;
  external?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      href,
      external,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-mono text-xs uppercase tracking-widest transition-colors cursor-pointer select-none border";

    const variantStyles = {
      primary:
        "bg-[#141414] text-[#F3F1EC] border-[#141414] hover:bg-[#2B2B2B] hover:border-[#2B2B2B]",
      secondary:
        "bg-[#E7E4DC] text-[#141414] border-[#D1CDC3] hover:bg-[#DDD9D0] hover:border-[#BFBBB2]",
      outline:
        "bg-transparent text-[#141414] border-[#141414] hover:bg-[#141414] hover:text-[#F3F1EC]",
      link:
        "bg-transparent text-[#141414] border-transparent hover:text-black underline underline-offset-4 p-0",
    };

    const sizeStyles = {
      sm: "px-3 py-1.5 text-[11px]",
      md: "px-5 py-2.5 text-xs",
      lg: "px-7 py-3.5 text-xs",
    };

    const computedClass = cn(
      baseStyles,
      variantStyles[variant],
      variant !== "link" && sizeStyles[size],
      className
    );

    if (href) {
      if (external) {
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={computedClass}
          >
            {children}
          </a>
        );
      }
      return (
        <Link href={href} className={computedClass}>
          {children}
        </Link>
      );
    }

    return (
      <button ref={ref} className={computedClass} {...props}>
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
