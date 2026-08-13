"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button, cn } from "@heroui/react";
import { Heart, Menu, Search, ShoppingCart, Store, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { Container } from "@/components/common/container";
import { CategoriesMenu } from "@/components/layout/categories-menu";
import { SearchBar } from "@/components/layout/search-bar";
import { SearchOverlay } from "@/components/layout/search-overlay";
import { ThemeSwitch } from "@/components/layout/theme-switch";
import { LangSwitch } from "@/components/layout/lang-switch";
import { UserMenu } from "@/components/layout/user-menu";
import {
  useHydrated,
  useMergeGuestCart,
  useUserId,
} from "@/hooks/use-app-user";
import { useWishlist } from "@/store/wishlist";
import { useCart } from "@/store/cart";
import type { CategoryTree } from "@/types";

export function Header({ categories }: { categories: CategoryTree[] }) {
  const t = useTranslations("header");
  const pathname = usePathname();

  // Qaysi sahifada ochilgani saqlanadi: boshqa sahifaga o'tilganda `pathname`
  // o'zgaradi va panel o'zidan-o'zi yopiladi — alohida effekt kerak emas.
  const [menuOpenedOn, setMenuOpenedOn] = useState<string | null>(null);
  const [searchOpenedOn, setSearchOpenedOn] = useState<string | null>(null);

  const isMenuOpen = menuOpenedOn === pathname;
  const isSearchOpen = searchOpenedOn === pathname;
  const setIsMenuOpen = (open: boolean) =>
    setMenuOpenedOn(open ? pathname : null);
  const setIsSearchOpen = (open: boolean) =>
    setSearchOpenedOn(open ? pathname : null);

  const userId = useUserId();
  const wishlistCount = useWishlist(userId).length;
  const cartCount = useCart(userId).reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  // Login qilinganda mehmon savati foydalanuvchi savatiga qo'shiladi
  useMergeGuestCart();

  return (
    /*
     * Qoplamalar (kategoriyalar menyusi va mobil qidiruv) ataylab `<header>`
     * dan TASHQARIDA turadi.
     *
     * Header'da `backdrop-blur` bor, CSS'da esa `backdrop-filter` o'z ichidagi
     * `position: fixed` elementlar uchun containing block yaratadi — ya'ni
     * header ichidagi qoplama viewport'ga emas, header'ning o'ziga (56px)
     * nisbatan joylashib, buzilib qolardi.
     */
    <>
      <header className="border-border bg-background/85 sticky top-0 z-40 border-b backdrop-blur">
        <Container className="flex h-(--header-h) items-center gap-2 md:gap-3">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-lg font-semibold"
          >
            <span className="bg-accent text-accent-foreground flex size-8 items-center justify-center rounded-lg">
              <Store className="size-[18px]" />
            </span>
            <span className="hidden sm:inline">Soff Market</span>
          </Link>

          {/* Kategoriyalar — mobilda buni pastki navigatsiyaning "Katalog"
            bo'limi bajaradi */}
          <Button
            variant={isMenuOpen ? "secondary" : "tertiary"}
            size="sm"
            className="hidden shrink-0 md:inline-flex"
            aria-expanded={isMenuOpen}
            onPress={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X className="size-[18px]" />
            ) : (
              <Menu className="size-[18px]" />
            )}
            <span className="hidden lg:inline">{t("categories")}</span>
          </Button>

          {/* Mobil: maydonga o'xshab ko'rinadigan tugma. Haqiqiy input bo'lsa
            iOS klaviaturasi sticky header'ni siljitib yuborardi. */}
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className={cn(
              "border-border bg-field text-field-placeholder flex h-10 min-w-0 flex-1 items-center gap-2 rounded-(--field-radius) border px-3",
              "active:bg-field-hover text-left text-sm transition-colors duration-150 md:hidden",
            )}
          >
            <Search className="text-muted size-4 shrink-0" aria-hidden />
            <span className="truncate">{t("searchPlaceholder")}</span>
          </button>

          {/* Desktop: to'liq qidiruv maydoni */}
          <SearchBar
            className="hidden min-w-0 flex-1 md:block"
            onOpen={() => setIsMenuOpen(false)}
          />

          <div className="flex shrink-0 items-center gap-0.5 md:gap-1">
            {/* Til va tema mobilda ham qoladi: profil sahifasi auth talab qiladi,
              mehmonda boshqa yo'l bo'lmasdi */}
            <LangSwitch />
            <ThemeSwitch />

            <div className="hidden items-center gap-1 md:flex">
              <IconLink
                href="/wishlist"
                label={t("wishlist")}
                icon={<Heart className="size-[18px]" />}
                count={wishlistCount}
              />
              <IconLink
                href="/cart"
                label={t("cart")}
                icon={<ShoppingCart className="size-[18px]" />}
                count={cartCount}
              />
              <UserMenu />
            </div>
          </div>
        </Container>
      </header>

      <CategoriesMenu
        categories={categories}
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />

      {isSearchOpen ? (
        <SearchOverlay
          categories={categories}
          onClose={() => setIsSearchOpen(false)}
        />
      ) : null}
    </>
  );
}

function IconLink({
  href,
  label,
  icon,
  count,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  count: number;
}) {
  // Sonlar localStorage'dan keladi — server renderida ular yo'q, shuning uchun
  // badge faqat hydration tugagach ko'rsatiladi.
  const hydrated = useHydrated();

  return (
    <Link
      href={href}
      aria-label={label}
      className="hover:bg-surface-secondary relative flex size-9 items-center justify-center rounded-lg transition-colors"
    >
      {icon}
      {hydrated && count > 0 ? (
        <span className="bg-accent text-accent-foreground absolute -right-0.5 -top-0.5 flex min-w-[18px] items-center justify-center rounded-full px-1 text-[11px] font-semibold leading-[18px]">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Link>
  );
}
