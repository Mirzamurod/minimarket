"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button, Checkbox, cn } from "@heroui/react";
import { Star } from "lucide-react";
import { useLocalized } from "@/hooks/use-app-user";
import { formatNumber } from "@/lib/format";
import { hasActiveFilters, type CatalogFilters } from "@/lib/catalog-params";
import type { CategoryTree, ProductListResponse } from "@/types";

const RATING_STEPS = [4.5, 4, 3.5];
const VISIBLE_BRANDS = 8;

export function FilterPanel({
  filters,
  facets,
  categories,
  onChange,
  onReset,
}: {
  filters: CatalogFilters;
  facets: ProductListResponse["facets"];
  categories: CategoryTree[];
  onChange: (patch: Partial<CatalogFilters>) => void;
  onReset: () => void;
}) {
  const t = useTranslations("catalog");
  const localized = useLocalized();
  const [showAllBrands, setShowAllBrands] = useState(false);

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

  const applyPrice = () => {
    const min = minPrice === "" ? undefined : Number(minPrice);
    const max = maxPrice === "" ? undefined : Number(maxPrice);
    if (min === filters.minPrice && max === filters.maxPrice) return;
    onChange({
      minPrice: Number.isFinite(min) ? min : undefined,
      maxPrice: Number.isFinite(max) ? max : undefined,
    });
  };

  const brands = showAllBrands
    ? facets.brands
    : facets.brands.slice(0, VISIBLE_BRANDS);

  const activeCategory = categories
    .flatMap((parent) => [parent, ...parent.children])
    .find((category) => category.slug === filters.category);
  const activeParent = activeCategory
    ? (categories.find(
        (parent) =>
          parent.id === activeCategory.parentId || parent.id === activeCategory.id,
      ) ?? null)
    : null;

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
            const isOpen = activeParent?.id === parent.id;
            return (
              <li key={parent.id}>
                <FilterLink
                  isActive={filters.category === parent.slug}
                  onClick={() => onChange({ category: parent.slug })}
                >
                  {localized(parent.name)}
                </FilterLink>

                {isOpen ? (
                  <ul className="border-separator ml-2 space-y-0.5 border-l pl-2">
                    {parent.children.map((child) => (
                      <li key={child.id}>
                        <FilterLink
                          isActive={filters.category === child.slug}
                          onClick={() => onChange({ category: child.slug })}
                          size="sm"
                        >
                          {localized(child.name)}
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
            placeholder={formatNumber(facets.priceRange.min)}
            label={t("priceFrom")}
          />
          <span className="text-muted">—</span>
          <PriceInput
            value={maxPrice}
            onChange={setMaxPrice}
            onApply={applyPrice}
            placeholder={formatNumber(facets.priceRange.max)}
            label={t("priceTo")}
          />
        </div>
      </FilterGroup>

      {/* Reyting */}
      <FilterGroup title={t("rating")} withDivider>
        <div className="flex flex-wrap gap-2">
          {RATING_STEPS.map((step) => (
            <button
              key={step}
              type="button"
              onClick={() =>
                onChange({ rating: filters.rating === step ? undefined : step })
              }
              className={cn(
                "rating-chip flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs",
                filters.rating === step
                  ? "border-accent bg-accent-soft text-accent-soft-foreground"
                  : "border-border hover:border-accent",
              )}
            >
              <Star className="fill-warning text-warning size-3.5" aria-hidden />
              {t("ratingFrom", { value: step })}
            </button>
          ))}
        </div>
      </FilterGroup>

      {/* Brendlar */}
      {facets.brands.length > 0 ? (
        <FilterGroup title={t("brand")} withDivider>
          <div className="space-y-1.5">
            {brands.map((brand) => (
              <Checkbox
                key={brand.name}
                className="brand-checkbox-row"
                isSelected={filters.brand.includes(brand.name)}
                onChange={(isSelected) =>
                  onChange({
                    brand: isSelected
                      ? [...filters.brand, brand.name]
                      : filters.brand.filter((item) => item !== brand.name),
                  })
                }
              >
                <Checkbox.Control>
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <Checkbox.Content className="text-sm">
                  {brand.name}{" "}
                  <span className="text-muted">({brand.count})</span>
                </Checkbox.Content>
              </Checkbox>
            ))}

            {facets.brands.length > VISIBLE_BRANDS ? (
              <button
                type="button"
                className="text-accent pt-1 text-sm font-medium"
                onClick={() => setShowAllBrands((value) => !value)}
              >
                {showAllBrands
                  ? "−"
                  : `+${facets.brands.length - VISIBLE_BRANDS}`}
              </button>
            ) : null}
          </div>
        </FilterGroup>
      ) : null}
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
