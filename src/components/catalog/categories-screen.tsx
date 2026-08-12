"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@heroui/react";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { CategoryIcon } from "@/components/common/category-icon";
import { useLocalized } from "@/hooks/use-app-user";
import type { CategoryTree } from "@/types";

/**
 * Turkumlar ekrani (mobil uchun asosiy, desktopda ham ochiladi).
 *
 * Ikki panelli: chapda ota-turkumlar, o'ngda tanlanganining bolalari.
 * "Drill-down" (ichiga kirib-chiqish) o'rniga shu tanlangan, chunki jami
 * 8 ta ota-turkum bor — bitta bosishda almashish orqaga qaytishdan tez.
 *
 * O'ng tomonda ikonkali grid emas, oddiy ro'yxat: mock datada bolalar
 * ota-turkumning ikonkasini meros qilib oladi, ya'ni grid bir xil to'rtta
 * ikonka bo'lib chiqardi.
 */
export function CategoriesScreen({
  categories,
}: {
  categories: CategoryTree[];
}) {
  const t = useTranslations();
  const localized = useLocalized();
  const [activeId, setActiveId] = useState(categories[0]?.id ?? "");

  const active =
    categories.find((category) => category.id === activeId) ?? categories[0];

  return (
    // `100dvh` — mobil Safari'da yig'iladigan panel balandlikni o'zgartiradi
    <div className="flex h-[calc(100dvh-var(--header-h)-var(--bottom-nav-h))] md:h-auto">
      <ul className="bg-surface-secondary border-separator w-[38%] max-w-[168px] shrink-0 overflow-y-auto overscroll-contain border-r md:w-56 md:max-w-none">
        {categories.map((category) => {
          const isActive = category.id === active?.id;

          return (
            <li key={category.id}>
              <button
                type="button"
                aria-current={isActive ? "true" : undefined}
                onClick={() => setActiveId(category.id)}
                className={cn(
                  "relative flex min-h-14 w-full items-center gap-2 px-3 py-3 text-left text-[13px] leading-tight transition-colors duration-150",
                  isActive
                    ? "bg-surface text-accent before:bg-accent font-medium before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full"
                    : "text-muted",
                )}
              >
                <CategoryIcon name={category.icon} className="size-4 shrink-0" />
                <span className="line-clamp-2">{localized(category.name)}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="min-w-0 flex-1 overflow-y-auto overscroll-contain p-3">
        {active ? (
          <>
            <Link
              href={`/catalog?category=${active.slug}`}
              className="border-border bg-surface hover:border-accent mb-3 flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors"
            >
              <span className="truncate">
                {localized(active.name)} — {t("common.all")}
              </span>
              <ChevronRight className="text-muted size-4 shrink-0" aria-hidden />
            </Link>

            <ul className="divide-separator border-border bg-surface divide-y overflow-hidden rounded-xl border">
              {active.children.map((child) => (
                <li key={child.id}>
                  <Link
                    href={`/catalog?category=${child.slug}`}
                    className="active:bg-surface-secondary flex min-h-12 items-center justify-between gap-2 px-3 py-3 text-sm transition-colors duration-150"
                  >
                    <span className="truncate">{localized(child.name)}</span>
                    <ChevronRight
                      className="text-muted size-4 shrink-0"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </div>
  );
}
