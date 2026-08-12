"use client";

import { useTranslations } from "next-intl";
import { cn } from "@heroui/react";
import { Heart, Home, LayoutGrid, ShoppingCart, User } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useHydrated, useUserId } from "@/hooks/use-app-user";
import { useWishlist } from "@/store/wishlist";
import { useCart } from "@/store/cart";

/**
 * Mobil pastki navigatsiya (Uzum uslubida).
 *
 * Faqat <768px da ko'rinadi. Header'dan olib tashlangan boshqaruvlar —
 * katalog, sevimlilar, savat, profil — shu yerda, barmoq yetadigan joyda.
 *
 * Faol holat faqat rang va chiziq qalinligi bilan beriladi: fon "pill"i yoki
 * yuqoridagi indikator chizig'i ortiqcha bezak bo'lardi.
 */
export function MobileNav() {
  const t = useTranslations();
  const pathname = usePathname();
  const hydrated = useHydrated();

  const userId = useUserId();
  const wishlistCount = useWishlist(userId).length;
  const cartCount = useCart(userId).reduce((sum, item) => sum + item.quantity, 0);

  // Login sahifasi — fokuslangan oqim, klaviatura ochiq turadi
  if (pathname.startsWith("/auth")) return null;

  const items = [
    { href: "/", icon: Home, label: t("header.home") },
    { href: "/categories", icon: LayoutGrid, label: t("catalog.title") },
    { href: "/cart", icon: ShoppingCart, label: t("header.cart"), count: cartCount },
    {
      href: "/wishlist",
      icon: Heart,
      label: t("header.wishlist"),
      count: wishlistCount,
    },
    { href: "/profile", icon: User, label: t("header.profile") },
  ];

  /** Katalog bo'limi tovar va filtr sahifalarida ham faol qoladi */
  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : href === "/categories"
        ? pathname.startsWith("/categories") ||
          pathname.startsWith("/catalog") ||
          pathname.startsWith("/product")
        : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      aria-label={t("header.menu")}
      className="border-separator bg-surface/95 fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="flex h-14 items-stretch">
        {items.map((item) => {
          const active = isActive(item.href);

          return (
            <li key={item.href} className="min-w-0 flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1 px-1 transition-colors duration-150",
                  active ? "text-accent" : "text-muted",
                )}
              >
                <span className="relative">
                  <item.icon
                    className="size-[22px]"
                    strokeWidth={active ? 2.25 : 1.75}
                    aria-hidden
                  />
                  {hydrated && item.count ? (
                    <span className="bg-accent text-accent-foreground absolute -right-2 -top-1 flex min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-semibold leading-4">
                      {item.count > 99 ? "99+" : item.count}
                    </span>
                  ) : null}
                </span>
                <span
                  className={cn(
                    "w-full truncate text-center text-[10px] leading-none",
                    active && "font-medium",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
