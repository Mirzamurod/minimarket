"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { SearchField, Spinner, cn } from "@heroui/react";
import { ArrowUpLeft, ArrowUpRight, Clock, Search, Tag, X } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { CategoryIcon } from "@/components/common/category-icon";
import { useSearchSuggest } from "@/hooks/use-search-suggest";
import { useUserId } from "@/hooks/use-app-user";
import { useSearchHistory, useSearchHistoryStore } from "@/store/search-history";
import { matches } from "@/lib/search";
import { formatPrice } from "@/lib/format";
import type { CategoryTree, Locale, SearchSuggestResponse } from "@/types";

/**
 * Qidiruv maydoni va uning taklif oynasi (Uzum uslubida).
 *
 * Dropdown 4 blokdan iborat:
 *  1. oxirgi qidiruvlar — yozilgan matnga mos keladiganlari; mos kelmasa blok
 *     butunlay ko'rsatilmaydi;
 *  2. tayyor qidiruv iboralari — maks. 6 ta;
 *  3. tegishli turkumlar — maks. 4 ta;
 *  4. tegishli mahsulotlar — maks. 4 ta.
 *
 * Ikki ko'rinishi bor va mantiq bitta joyda qoladi:
 *  - `dropdown`   — desktop: maydon ostidan tushadigan panel;
 *  - `fullscreen` — mobil: butun ekranni egallaydi (`SearchOverlay` ichida).
 *
 * Barcha qatorlar bitta tekis ro'yxatga yig'iladi — ↑/↓ bilan yurish uchun.
 */

type NavItem =
  | { kind: "history"; query: string }
  | { kind: "query"; query: string }
  | { kind: "category"; slug: string }
  | { kind: "product"; slug: string }
  | { kind: "all"; query: string };

/**
 * Taklifning yozilgan qismidan keyingi bo'lagini qalinlashtiradi —
 * foydalanuvchi nima "qo'shilishini" darhol ko'radi (Google/Uzum naqshi).
 */
function highlightTail(label: string, query: string) {
  const at = label.toLowerCase().indexOf(query.toLowerCase());
  if (at === -1) return label;

  const end = at + query.length;
  return (
    <>
      {label.slice(0, end)}
      <span className="font-semibold">{label.slice(end)}</span>
    </>
  );
}

export function SearchBar({
  className,
  layout = "dropdown",
  autoFocus,
  categories,
  leading,
  onOpen,
  onRequestClose,
}: {
  className?: string;
  layout?: "dropdown" | "fullscreen";
  autoFocus?: boolean;
  /** To'liq ekran rejimida bo'sh holat uchun turkum chiplari */
  categories?: CategoryTree[];
  /** To'liq ekran rejimida maydon yonida turadigan element (orqaga tugmasi) */
  leading?: React.ReactNode;
  onOpen?: () => void;
  onRequestClose?: () => void;
}) {
  const t = useTranslations("search");
  const tHeader = useTranslations("header");
  const locale = useLocale() as Locale;
  const router = useRouter();

  const userId = useUserId();
  const history = useSearchHistory(userId);
  const pushHistory = useSearchHistoryStore((state) => state.push);
  const removeHistory = useSearchHistoryStore((state) => state.remove);
  const clearHistory = useSearchHistoryStore((state) => state.clear);

  const [value, setValue] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);

  const isFullscreen = layout === "fullscreen";
  const query = value.trim();
  const { data, isFetching, isPending } = useSearchSuggest(value);

  // Yozilayotgan matnga mos oxirgi qidiruvlar. Matn bo'sh bo'lsa — hammasi.
  const recent = useMemo(
    () => (query ? history.filter((item) => matches(item, query)) : history),
    [history, query],
  );

  const suggest: SearchSuggestResponse = useMemo(
    () => (query ? data : { queries: [], categories: [], products: [] }),
    [query, data],
  );

  // Klaviatura navigatsiyasi uchun tekis ro'yxat — ekrandagi tartibda
  const navItems = useMemo<NavItem[]>(() => {
    const items: NavItem[] = recent.map((q) => ({ kind: "history", query: q }));
    suggest.queries.forEach((q) => items.push({ kind: "query", query: q }));
    suggest.categories.forEach((c) =>
      items.push({ kind: "category", slug: c.slug }),
    );
    suggest.products.forEach((p) => items.push({ kind: "product", slug: p.slug }));
    if (query) items.push({ kind: "all", query });
    return items;
  }, [recent, suggest, query]);

  // Matn o'zgarsa tanlov birinchi qatorga qaytadi (render paytida to'g'rilash —
  // effekt ichida setState chaqirmaymiz).
  const [lastValue, setLastValue] = useState(value);
  if (lastValue !== value) {
    setLastValue(value);
    setActiveIndex(-1);
  }

  // Tashqariga bosilganda yopish. To'liq ekran rejimida yopishni qoplamaning
  // o'zi boshqaradi.
  useEffect(() => {
    if (isFullscreen || !isOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [isOpen, isFullscreen]);

  const goToSearch = useCallback(
    (q: string) => {
      const trimmed = q.trim();
      if (!trimmed) return;
      pushHistory(userId, trimmed);
      setIsOpen(false);
      router.push(`/catalog?q=${encodeURIComponent(trimmed)}`);
    },
    [pushHistory, router, userId],
  );

  const open = (href: string) => {
    setIsOpen(false);
    router.push(href);
  };

  const activate = (item: NavItem) => {
    switch (item.kind) {
      case "history":
      case "query":
        setValue(item.query);
        goToSearch(item.query);
        break;
      case "category":
        open(`/catalog?category=${item.slug}`);
        break;
      case "product":
        open(`/product/${item.slug}`);
        break;
      case "all":
        goToSearch(item.query);
        break;
    }
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      setIsOpen(false);
      onRequestClose?.();
      return;
    }
    if (navItems.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % navItems.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? navItems.length - 1 : index - 1));
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      activate(navItems[activeIndex]);
    }
  };

  const hasResults =
    recent.length > 0 ||
    suggest.queries.length > 0 ||
    suggest.categories.length > 0 ||
    suggest.products.length > 0;

  // To'liq ekran rejimida panel doim ochiq; dropdownda esa ko'rsatadigan
  // narsa bo'lgandagina ochiladi.
  const showResults =
    isFullscreen || (isOpen && (query.length > 0 || recent.length > 0));

  // Blok ichidagi qator ro'yxatdagi nechanchi element ekanini hisoblash
  const indexOf = {
    history: (i: number) => i,
    query: (i: number) => recent.length + i,
    category: (i: number) => recent.length + suggest.queries.length + i,
    product: (i: number) =>
      recent.length + suggest.queries.length + suggest.categories.length + i,
  };

  const rowClass = (active: boolean) =>
    cn(
      "flex w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors",
      // Mobilda barmoq uchun balandroq qatorlar
      "min-h-11 py-2.5 md:min-h-0 md:py-2",
      active ? "bg-surface-secondary" : "hover:bg-surface-secondary",
    );

  const field = (
    <SearchField
        aria-label={tHeader("searchPlaceholder")}
        value={value}
        onChange={setValue}
        onSubmit={() => {
          if (activeIndex >= 0 && navItems[activeIndex]) {
            activate(navItems[activeIndex]);
          } else {
            goToSearch(value);
          }
        }}
        fullWidth
      >
        <SearchField.Group className="h-10 md:h-11">
          <SearchField.SearchIcon />
          <SearchField.Input
            placeholder={tHeader("searchPlaceholder")}
            autoFocus={autoFocus}
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            onFocus={() => {
              setIsOpen(true);
              onOpen?.();
            }}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded={showResults}
            aria-controls="search-suggestions"
            aria-activedescendant={
              activeIndex >= 0 ? `search-option-${activeIndex}` : undefined
            }
          />
          {isFetching || isPending ? (
            <Spinner size="sm" className="mr-2 shrink-0" />
          ) : (
            <SearchField.ClearButton />
          )}
        </SearchField.Group>
    </SearchField>
  );

  const results = showResults ? (
        <div
          id="search-suggestions"
          role="listbox"
          className={cn(
            isFullscreen
              ? "flex min-h-0 flex-1 flex-col"
              : "border-border bg-overlay absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-lg border shadow-lg",
          )}
        >
          <div
            className={cn(
              "overflow-y-auto overscroll-contain p-2",
              isFullscreen ? "flex-1" : "max-h-[70vh]",
            )}
          >
            {/* 1-blok: oxirgi qidiruvlar */}
            {recent.length > 0 ? (
              <section className="mb-1">
                <div className="flex items-center justify-between px-3 py-1.5">
                  <span className="text-muted text-xs font-medium">
                    {t("recent")}
                  </span>
                  <button
                    type="button"
                    className="text-muted hover:text-foreground -mr-2 px-2 py-2 text-xs transition-colors"
                    onClick={() => clearHistory(userId)}
                  >
                    {t("clearHistory")}
                  </button>
                </div>
                {recent.map((item, i) => {
                  const index = indexOf.history(i);
                  return (
                    <div
                      key={item}
                      id={`search-option-${index}`}
                      role="option"
                      aria-selected={activeIndex === index}
                      className={cn(rowClass(activeIndex === index), "group")}
                    >
                      <Clock className="text-muted size-4 shrink-0" aria-hidden />
                      <button
                        type="button"
                        className="flex-1 truncate text-left"
                        onClick={() => {
                          setValue(item);
                          goToSearch(item);
                        }}
                      >
                        {item}
                      </button>
                      {/* Mobilda hover yo'q — tugma doim ko'rinadi */}
                      <button
                        type="button"
                        aria-label={t("removeItem")}
                        className="text-muted hover:text-foreground -mr-1 flex size-9 shrink-0 items-center justify-center rounded-lg transition-opacity md:size-auto md:opacity-0 md:group-hover:opacity-100"
                        onClick={() => removeHistory(userId, item)}
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  );
                })}
              </section>
            ) : null}

            {/* 2-blok: tayyor qidiruv iboralari */}
            {suggest.queries.length > 0 ? (
              <section className="border-separator mt-1 border-t pt-1">
                <div className="text-muted px-3 py-1.5 text-xs font-medium">
                  {t("suggestions")}
                </div>
                {suggest.queries.map((item, i) => {
                  const index = indexOf.query(i);
                  return (
                    <button
                      key={item}
                      id={`search-option-${index}`}
                      role="option"
                      aria-selected={activeIndex === index}
                      type="button"
                      className={rowClass(activeIndex === index)}
                      onClick={() => {
                        setValue(item);
                        goToSearch(item);
                      }}
                    >
                      <Search className="text-muted size-4 shrink-0" aria-hidden />
                      <span className="flex-1 truncate text-left">
                        {highlightTail(item, query)}
                      </span>
                      <ArrowUpLeft
                        className="text-muted size-4 shrink-0"
                        aria-hidden
                      />
                    </button>
                  );
                })}
              </section>
            ) : null}

            {/* 3-blok: kategoriyalar */}
            {suggest.categories.length > 0 ? (
              <section className="border-separator mt-1 border-t pt-1">
                <div className="text-muted px-3 py-1.5 text-xs font-medium">
                  {t("categories")}
                </div>
                {suggest.categories.map((category, i) => {
                  const index = indexOf.category(i);
                  return (
                    <button
                      key={category.id}
                      id={`search-option-${index}`}
                      role="option"
                      aria-selected={activeIndex === index}
                      type="button"
                      className={rowClass(activeIndex === index)}
                      onClick={() => open(`/catalog?category=${category.slug}`)}
                    >
                      <Tag className="text-muted size-4 shrink-0" aria-hidden />
                      <span className="truncate">
                        {category.parentName ? (
                          <span className="text-muted">
                            {category.parentName}
                            {" › "}
                          </span>
                        ) : null}
                        {category.name}
                      </span>
                    </button>
                  );
                })}
              </section>
            ) : null}

            {/* 4-blok: tovarlar */}
            {suggest.products.length > 0 ? (
              <section className="border-separator mt-1 border-t pt-1">
                <div className="text-muted px-3 py-1.5 text-xs font-medium">
                  {t("products")}
                </div>
                <div className="grid grid-cols-1 gap-1 md:grid-cols-2">
                  {suggest.products.map((product, i) => {
                    const index = indexOf.product(i);
                    return (
                      <button
                        key={product.id}
                        id={`search-option-${index}`}
                        role="option"
                        aria-selected={activeIndex === index}
                        type="button"
                        className={rowClass(activeIndex === index)}
                        onClick={() => open(`/product/${product.slug}`)}
                      >
                        {product.posterUrl ? (
                          <Image
                            src={product.posterUrl}
                            alt=""
                            width={48}
                            height={48}
                            className="size-12 shrink-0 rounded-md object-cover object-top"
                          />
                        ) : (
                          <span className="bg-surface-secondary size-12 shrink-0 rounded-md" />
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-2 text-xs">
                            {product.title}
                          </span>
                          <span className="mt-0.5 block text-xs font-semibold">
                            {formatPrice(product.price, locale)}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : null}

            {/* Natija yo'q */}
            {query && !hasResults && !isFetching && !isPending ? (
              <div className="px-3 py-8 text-center">
                <p className="text-sm font-medium">{t("empty")}</p>
                <p className="text-muted mt-1 text-xs">{t("emptyHint")}</p>
              </div>
            ) : null}

            {/* Bo'sh holat: hali hech narsa yozilmagan va tarix ham yo'q —
                turkumlar chiplari bo'sh ekrandan ko'ra foydaliroq */}
            {!query && recent.length === 0 && categories?.length ? (
              <div className="flex flex-wrap gap-2 p-3">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/catalog?category=${category.slug}`}
                    onClick={() => onRequestClose?.()}
                    className="border-border bg-surface hover:border-accent flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs transition-colors"
                  >
                    <CategoryIcon name={category.icon} className="size-3.5" />
                    {category.name}
                  </Link>
                ))}
              </div>
            ) : null}

            {/* Barcha natijalarga o'tish */}
            {query ? (
              <button
                type="button"
                id={`search-option-${navItems.length - 1}`}
                role="option"
                aria-selected={activeIndex === navItems.length - 1}
                className={cn(
                  rowClass(activeIndex === navItems.length - 1),
                  "border-separator mt-1 border-t font-medium",
                )}
                onClick={() => goToSearch(query)}
              >
                <Search className="text-muted size-4 shrink-0" aria-hidden />
                <span className="flex-1 truncate">
                  {t("showAllResults", { query })}
                </span>
                <ArrowUpRight className="text-muted size-4 shrink-0" aria-hidden />
              </button>
            ) : null}
          </div>
        </div>
  ) : null;

  // To'liq ekran: maydon va natijalar bitta ustunda — natijalar qolgan
  // balandlikni to'liq egallaydi.
  if (isFullscreen) {
    return (
      <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
        <div className="border-separator flex h-(--header-h) shrink-0 items-center gap-1 border-b px-2">
          {leading}
          <div className="min-w-0 flex-1">{field}</div>
        </div>
        {results}
      </div>
    );
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      {field}
      {results}
    </div>
  );
}
