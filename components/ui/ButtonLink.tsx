import type { AnchorHTMLAttributes } from "react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: "solid" | "outline" };

const variants = {
  solid: "bg-network font-semibold text-navy hover:bg-ink",
  outline: "border border-line font-medium bg-navy/40 text-ink hover:border-ink/50",
};

export function ButtonLink({ variant = "outline", className = "", ...props }: Props) {
  return (
    <a
      className={`inline-flex min-h-12 items-center justify-center rounded-full px-6 transition-colors ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
