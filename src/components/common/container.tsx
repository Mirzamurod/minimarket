import { cn } from "@heroui/react";
import type { ReactNode } from "react";

/** Sayt bo'ylab yagona maksimal kenglik va yon bo'shliqlar */
export function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-page px-4 md:px-6", className)}>
      {children}
    </div>
  );
}
