"use client";

import { useTranslations } from "next-intl";
import { cn } from "@heroui/react";
import { Heart } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useHydrated, useIsAuthenticated, useUserId } from "@/hooks/use-app-user";
import { useWishlist, useWishlistStore } from "@/store/wishlist";

/**
 * Sevimlilarga qo'shish.
 *
 * Sevimlilar foydalanuvchiga bog'langan — mehmon bosса login sahifasiga o'tadi
 * va kirgandan keyin **o'zi turgan sahifaga** qaytadi (bo'sh sevimlilar
 * sahifasiga emas).
 */
export function WishButton({
  productId,
  className,
  size = "md",
}: {
  productId: string;
  className?: string;
  size?: "sm" | "md";
}) {
  const t = useTranslations("product");
  const router = useRouter();
  const pathname = usePathname();

  const userId = useUserId();
  const isAuthenticated = useIsAuthenticated();
  const hydrated = useHydrated();
  const wishlist = useWishlist(userId);
  const toggle = useWishlistStore((state) => state.toggle);

  const isActive = hydrated && isAuthenticated && wishlist.includes(productId);

  return (
    <button
      type="button"
      aria-label={isActive ? t("removeFromWishlist") : t("addToWishlist")}
      aria-pressed={isActive}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!isAuthenticated) {
          router.push(
            `/auth/signin?callbackUrl=${encodeURIComponent(pathname)}`,
          );
          return;
        }
        toggle(userId, productId);
      }}
      className={cn(
        "flex items-center justify-center rounded-full transition-colors duration-150",
        // To'liq shaffofmas fon — och rangli tovar rasmlarida ham ko'rinadi
        "bg-surface hover:bg-surface-secondary border-border border shadow-xs",
        // Mobilda teginish nishoni kichrayib ketmasin
        size === "sm" ? "size-9 md:size-8" : "size-9",
        className,
      )}
    >
      <Heart
        className={cn(
          "transition-colors",
          size === "sm" ? "size-4" : "size-[18px]",
          isActive ? "fill-danger text-danger" : "text-muted",
        )}
      />
    </button>
  );
}
