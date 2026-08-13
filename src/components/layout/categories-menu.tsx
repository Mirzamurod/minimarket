"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@heroui/react";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/common/container";
import { useBodyScrollLock } from "@/hooks/use-body-scroll-lock";
import type { CategoryTree } from "@/types";

/**
 * Kategoriyalar mega-menyusi — **faqat desktop uchun**.
 *
 * Header ostidan butun content kengligida ochiladi: chapda ota-kategoriyalar,
 * o'ngda tanlanganining sub-kategoriyalari.
 *
 * Mobilda bu vazifani alohida `/categories` sahifasi bajaradi (pastki
 * navigatsiyadagi "Katalog"), shuning uchun bu yerda mobil tarmoq yo'q.
 */
export function CategoriesMenu({
  categories,
  isOpen,
  onClose,
}: {
  categories: CategoryTree[];
  isOpen: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("catalog");
  const [activeId, setActiveId] = useState(categories[0]?.id ?? 0);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const active = categories.find((category) => category.id === activeId);

  return (
    <>
      {/*
        Backdrop — header ostidan boshlanadi.
        Qora qoplama o'rniga fon rangining yarim shaffof qatlami + yengil blur:
        yorug' temada och kulrang, qorong'ida quyuq bo'lib chiqadi va ikkalasida
        ham content "orqaga chekingandek" ko'rinadi.
      */}
      <div
        className="menu-backdrop fixed inset-x-0 bottom-0 top-(--header-h) z-30 hidden md:block"
        onClick={onClose}
        aria-hidden
      />

      {/* Header'dan tashqarida turadi, shuning uchun `fixed` + header balandligi */}
      <div className="fixed inset-x-0 top-(--header-h) z-40 hidden md:block">
        <div className="border-border bg-overlay border-b shadow-lg">
          <Container className="py-4">
            {/*
              Skroll har bir ustunda alohida. Avval u grid'ning o'zida edi va
              ota-turkumlar ro'yxatini pastga surganda o'ng ustun ham
              ko'tarilib ketardi.

              Balandlik cheklovi ham ustunlarning o'zida: grid'dagi
              `max-height` qator balandligini qisqartirmaydi — qator kontent
              bo'yicha o'lchanadi va konteynerdan toshib chiqadi, natijada
              `overflow` umuman ishga tushmaydi.
            */}
            <div className="grid grid-cols-[minmax(200px,260px)_1fr] gap-6">
              {/* Ota-turkumlar */}
              <ul className="border-separator max-h-[70vh] overflow-y-auto overscroll-contain border-r pr-4">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/catalog?category=${category.slug}`}
                      onMouseEnter={() => setActiveId(category.id)}
                      onFocus={() => setActiveId(category.id)}
                      onClick={onClose}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                        activeId === category.id
                          ? "bg-surface-secondary font-medium"
                          : "hover:bg-surface-secondary",
                      )}
                    >
                      <span className="truncate">{category.name}</span>
                      <ChevronRight
                        className="text-muted size-4 shrink-0"
                        aria-hidden
                      />
                    </Link>
                  </li>
                ))}
              </ul>

              {/* Tanlangan turkumning sub-turkumlari */}
              <div className="max-h-[70vh] overflow-y-auto overscroll-contain pr-1">
                {active ? (
                  <>
                    <Link
                      href={`/catalog?category=${active.slug}`}
                      onClick={onClose}
                      className="hover:text-accent mb-3 inline-flex items-center gap-1 text-base font-semibold transition-colors"
                    >
                      {active.name}
                      <ChevronRight className="size-4" aria-hidden />
                    </Link>
                    <ul className="grid grid-cols-2 content-start gap-x-6 gap-y-1 lg:grid-cols-3">
                      {active.children.map((child) => (
                        <li key={child.id}>
                          <Link
                            href={`/catalog?category=${child.slug}`}
                            onClick={onClose}
                            className="text-muted hover:text-foreground block truncate py-1.5 text-sm transition-colors"
                          >
                            {child.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/catalog"
                      onClick={onClose}
                      className="text-accent mt-4 inline-block text-sm font-medium"
                    >
                      {t("title")} →
                    </Link>
                  </>
                ) : null}
              </div>
            </div>
          </Container>
        </div>
      </div>
    </>
  );
}
