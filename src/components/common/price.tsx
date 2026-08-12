"use client";

import { cn } from "@heroui/react";
import { useLocale } from "next-intl";
import { discountPercent, formatPrice } from "@/lib/format";
import type { Locale } from "@/types";

export function Price({
  value,
  oldValue,
  size = "md",
  weight = "semibold",
  hidePercent = false,
  className,
}: {
  value: number;
  oldValue?: number | null;
  size?: "sm" | "md" | "lg";
  /** Tovar kartasida narx asosiy ma'lumot — u yerda qalinroq beriladi */
  weight?: "semibold" | "bold";
  /** Tovar kartasida chegirma foizi rasm ustidagi badge'da ko'rsatiladi — bu
   *  yerda takrorlanmasligi uchun o'chiriladi */
  hidePercent?: boolean;
  className?: string;
}) {
  const locale = useLocale() as Locale;

  const sizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-2xl",
  };

  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span
        className={cn(
          weight === "bold" ? "font-bold" : "font-semibold",
          sizes[size],
        )}
      >
        {formatPrice(value, locale)}
      </span>
      {oldValue ? (
        <>
          <span
            className={cn(
              "text-muted line-through",
              size === "lg" ? "text-base" : "text-xs",
            )}
          >
            {formatPrice(oldValue, locale)}
          </span>
          {hidePercent ? null : (
            <span className="text-danger text-xs font-semibold">
              −{discountPercent(value, oldValue)}%
            </span>
          )}
        </>
      ) : null}
    </div>
  );
}
