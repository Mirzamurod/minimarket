"use client";

import { useTranslations } from "next-intl";
import { Button } from "@heroui/react";
import { ArrowLeft } from "lucide-react";
import { SearchBar } from "@/components/layout/search-bar";
import { useBodyScrollLock } from "@/hooks/use-body-scroll-lock";
import type { CategoryTree } from "@/types";

/**
 * Mobil qidiruv — butun ekranli qoplama.
 *
 * Uzum'dagidek: header'dagi qidiruv tugmasi bosilganda ochiladi, klaviatura
 * darhol chiqadi, natijalar butun ekranga joylashadi. Maydon va natijalar
 * `SearchBar`ning "fullscreen" ko'rinishida — mantiq takrorlanmaydi.
 */
export function SearchOverlay({
  categories,
  onClose,
}: {
  categories: CategoryTree[];
  onClose: () => void;
}) {
  const t = useTranslations("common");
  useBodyScrollLock(true);

  return (
    <div className="bg-background fixed inset-0 z-50 flex flex-col md:hidden">
      <SearchBar
        layout="fullscreen"
        autoFocus
        categories={categories}
        onRequestClose={onClose}
        leading={
          <Button
            isIconOnly
            variant="ghost"
            size="sm"
            aria-label={t("back")}
            onPress={onClose}
          >
            <ArrowLeft className="size-5" />
          </Button>
        }
      />
    </div>
  );
}
