import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionProps {
  children: ReactNode;
  id?: string;
  spacing?: "default" | "compact" | "none";
  hairlineTop?: boolean;
  hairlineBottom?: boolean;
  className?: string;
}

export function Section({
  children,
  id,
  spacing = "default",
  hairlineTop = false,
  hairlineBottom = false,
  className,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        spacing === "default" && "section-space",
        spacing === "compact" && "section-space-sm",
        hairlineTop && "hairline-t",
        hairlineBottom && "hairline-b",
        className
      )}
    >
      {children}
    </section>
  );
}
