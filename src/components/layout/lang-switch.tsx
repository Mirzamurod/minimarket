"use client";

import { useLocale } from "next-intl";
import { buttonVariants, cn } from "@heroui/react";
import { usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import type { Locale } from "@/types";

/**
 * Til almashtirgich.
 *
 * Til manzilning bir qismi, shuning uchun almashtirish — bu o'sha sahifaning
 * boshqa tildagi manziliga o'tish.
 *
 * Ataylab **oddiy `<a>`** ishlatilgan, client-side navigatsiya emas:
 *  - `/uz/...` va `/ru/...` — turli route'lar, ular orasida yumshoq o'tishda
 *    root layout qayta mount bo'ladi va `next-themes` o'zining tema
 *    skriptini client renderda chizib, React 19 ogohlantirishini keltirib
 *    chiqaradi;
 *  - haqiqiy havola qidiruv tizimlari uchun ham to'g'riroq.
 */
export function LangSwitch({ className }: { className?: string }) {
  const locale = useLocale() as Locale;
  const pathname = usePathname();

  const locales = routing.locales as readonly Locale[];
  const next = locales[(locales.indexOf(locale) + 1) % locales.length];

  return (
    <a
      // Bosh sahifada `pathname` "/" — aks holda "/ru/" bo'lib qolardi
      href={`/${next}${pathname === "/" ? "" : pathname}`}
      hrefLang={next}
      aria-label={`${locale} → ${next}`}
      className={cn(
        buttonVariants({ variant: "ghost", size: "sm" }),
        "min-w-11 font-medium uppercase",
        className,
      )}
    >
      {locale}
    </a>
  );
}
