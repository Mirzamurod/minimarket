"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button, cn } from "@heroui/react";
import { formatFileType } from "@/lib/format";
import {
  FILE_TYPES,
  PAGE_RANGES,
  hasActiveFilters,
  type CatalogFilters,
} from "@/lib/catalog-params";
import type { Category } from "@/types";

/**
 * Katalog filtrlari.
 *
 * Filtrlar to'plami API imkoniyatiga qarab tanlangan. Brend va reyting yo'q —
 * ular Soff ma'lumot modelida umuman mavjud emas; ularning o'rnida bu domenga
 * mos ikkita filtr turadi: **fayl turi** va **hujjat hajmi** (sahifalar soni).
 *
 * Fayl turi bir tanlovli, chunki `content_extensions` bitta qiymat qabul
 * qiladi — vergul bilan yozilganda API 0 natija qaytaradi.
 */
export function FilterPanel({
  filters,
  categories,
  activeBranch,
  onChange,
  onReset,
}: {
  filters: CatalogFilters;
  categories: Category[];
  activeBranch: { parentSlug: string; children: Category[] } | null;
  onChange: (patch: Partial<CatalogFilters>) => void;
  onReset: () => void;
}) {
  const t = useTranslations("catalog");

  // Narx maydonlari lokal holatda — har bosishda so'rov ketmasligi uchun
  // faqat "Enter" yoki fokus yo'qolganda qo'llanadi.
  const [minPrice, setMinPrice] = useState(filters.minPrice?.toString() ?? "");
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice?.toString() ?? "");

  // Filtr tashqaridan o'zgarsa (masalan "Tozalash" bosilsa) maydonlarni
  // moslashtiramiz. React'ning "propga qarab holatni to'g'rilash" patterni —
  // effekt ichida setState chaqirishdan ko'ra bitta render kam bo'ladi.
  const priceKey = `${filters.minPrice ?? ""}|${filters.maxPrice ?? ""}`;
  const [lastPriceKey, setLastPriceKey] = useState(priceKey);
  if (lastPriceKey !== priceKey) {
    setLastPriceKey(priceKey);
    setMinPrice(filters.minPrice?.toString() ?? "");
    setMaxPrice(filters.maxPrice?.toString() ?? "");
  }

  /**
   * API narx filtrini faqat juft holda qo'llaydi, shuning uchun "dan" yolg'iz
   * qoldirilsa "gacha" ni yuqori chegara bilan to'ldiramiz.
   */
  const applyPrice = () => {
    const min = minPrice === "" ? undefined : Number(minPrice);
    const max = maxPrice === "" ? undefined : Number(maxPrice);
    if (min === filters.minPrice && max === filters.maxPrice) return;
    onChange({
      minPrice: Number.isFinite(min) ? min : undefined,
      maxPrice: Number.isFinite(max) ? max : undefined,
    });
  };

  return (
    // `space-y-*` ataylab yo'q: bo'limlar orasidagi masofani
    // `.filter-section-divider` ning margin/padding'i beradi
    <div className="filter-panel">
      {hasActiveFilters(filters) ? (
        <Button
          variant="ghost"
          size="sm"
          fullWidth
          className="mb-3"
          onPress={onReset}
        >
          {t("reset")}
        </Button>
      ) : null}

      {/* Turkumlar */}
      <FilterGroup title={t("category")}>
        <ul className="space-y-0.5">
          <li>
            <FilterLink
              isActive={!filters.category}
              onClick={() => onChange({ category: undefined })}
            >
              {t("title")}
            </FilterLink>
          </li>
          {categories.map((parent) => {
            const isOpen = activeBranch?.parentSlug === parent.slug;
            return (
              <li key={parent.id}>
                <FilterLink
                  isActive={filters.category === parent.slug}
                  onClick={() => onChange({ category: parent.slug })}
                >
                  {parent.name}
                </FilterLink>

                {isOpen && activeBranch.children.length > 0 ? (
                  <ul className="filter-subcats border-separator ml-2 max-h-64 space-y-0.5 overflow-y-auto border-l pl-2">
                    {activeBranch.children.map((child) => (
                      <li key={child.id}>
                        <FilterLink
                          isActive={filters.category === child.slug}
                          onClick={() => onChange({ category: child.slug })}
                          size="sm"
                        >
                          {child.name}
                        </FilterLink>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      </FilterGroup>

      {/* Narx */}
      <FilterGroup title={t("price")} withDivider>
        <div className="flex items-center gap-2">
          <PriceInput
            value={minPrice}
            onChange={setMinPrice}
            onApply={applyPrice}
            placeholder="0"
            label={t("priceFrom")}
          />
          <span className="text-muted">—</span>
          <PriceInput
            value={maxPrice}
            onChange={setMaxPrice}
            onApply={applyPrice}
            placeholder="500 000"
            label={t("priceTo")}
          />
        </div>
      </FilterGroup>

      {/* Fayl turi */}
      <FilterGroup title={t("fileType")} withDivider>
        <div className="flex flex-wrap gap-2">
          {FILE_TYPES.map((type) => (
            <Chip
              key={type}
              isActive={filters.fileType === type}
              onClick={() =>
                onChange({ fileType: filters.fileType === type ? undefined : type })
              }
            >
              {formatFileType(type)}
            </Chip>
          ))}
        </div>
      </FilterGroup>

      {/* Hujjat hajmi */}
      <FilterGroup title={t("pageCount")} withDivider>
        <div className="flex flex-wrap gap-2">
          {PAGE_RANGES.map((range) => (
            <Chip
              key={range.id}
              isActive={filters.pages === range.id}
              onClick={() =>
                onChange({ pages: filters.pages === range.id ? undefined : range.id })
              }
            >
              {t("pageRange", { min: range.min, max: range.max })}
            </Chip>
          ))}
        </div>
      </FilterGroup>
    </div>
  );
}

function FilterGroup({
  title,
  children,
  withDivider,
}: {
  title: string;
  children: React.ReactNode;
  /** Birinchi bo'limdan tashqari hammasi ajratuvchi chiziq bilan boshlanadi */
  withDivider?: boolean;
}) {
  return (
    <section className={cn("filter-section", withDivider && "filter-section-divider")}>
      {/* Tailwind shrift klasslari ataylab yo'q: `.filter-heading` o'lchamni
          o'zi beradi, utility'lar esa qatlam tartibi bo'yicha uni bosib
          ketardi. */}
      <h3 className="filter-heading mb-2.5">{title}</h3>
      {children}
    </section>
  );
}

/** Bir tanlovli filtr belgisi (fayl turi, hujjat hajmi) */
function Chip({
  isActive,
  onClick,
  children,
}: {
  isActive: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className={cn(
        "rating-chip rounded-lg border px-2.5 py-1.5 text-xs",
        isActive
          ? "border-accent bg-accent-soft text-accent-soft-foreground font-medium"
          : "border-border hover:border-accent",
      )}
    >
      {children}
    </button>
  );
}

function FilterLink({
  isActive,
  onClick,
  children,
  size = "md",
}: {
  isActive: boolean;
  onClick: () => void;
  children: React.ReactNode;
  size?: "sm" | "md";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        // `hover:pl-3` — CSS'dagi `padding-left: 4px` ni Tailwind'ning `px-2`
        // si bosib ketardi, shuning uchun siljish shu yerda beriladi
        "turkum-item block w-full truncate rounded-lg px-2 py-2.5 text-left hover:pl-3 md:py-1.5",
        size === "sm" ? "text-xs" : "text-sm",
        isActive
          ? "bg-accent-soft text-accent-soft-foreground font-medium"
          : "hover:bg-surface-secondary",
      )}
    >
      {children}
    </button>
  );
}

function PriceInput({
  value,
  onChange,
  onApply,
  placeholder,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  onApply: () => void;
  placeholder: string;
  label: string;
}) {
  return (
    <input
      type="number"
      inputMode="numeric"
      aria-label={label}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      onBlur={onApply}
      onKeyDown={(event) => {
        if (event.key === "Enter") onApply();
      }}
      className={cn(
        "border-border bg-field text-field-foreground w-full min-w-0 rounded-lg border py-1.5",
        // Mobilda 16px'dan kichik shrift iOS'da sahifani zumlab yuboradi,
        // shuning uchun kichik o'lcham faqat desktop panelida.
        "px-2.5 text-base lg:px-2 lg:text-[12.5px]",
        "focus:border-accent focus:outline-none",
      )}
    />
  );
}
