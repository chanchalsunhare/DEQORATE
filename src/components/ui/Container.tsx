import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ContainerProps {
  children: ReactNode;
  size?: "editorial" | "narrow";
  as?: ElementType;
  className?: string;
}

export function Container({
  children,
  size = "editorial",
  as: Component = "div",
  className,
}: ContainerProps) {
  return (
    <Component
      className={cn(
        size === "narrow" ? "container-narrow" : "container-editorial",
        className
      )}
    >
      {children}
    </Component>
  );
}
