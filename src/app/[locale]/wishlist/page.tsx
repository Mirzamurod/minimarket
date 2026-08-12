"use client";

import { useTranslations } from "next-intl";
import { Container } from "@/components/common/container";
import { WishlistGrid } from "@/components/wishlist/wishlist-grid";
import { useHydrated, useUserId } from "@/hooks/use-app-user";
import { useWishlist } from "@/store/wishlist";

export default function WishlistPage() {
  const t = useTranslations("wishlist");
  const hydrated = useHydrated();
  const userId = useUserId();
  const count = useWishlist(userId).length;

  return (
    <Container className="py-6">
      <div className="mb-5">
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        {hydrated && count > 0 ? (
          <p className="text-muted mt-1 text-sm">{t("count", { count })}</p>
        ) : null}
      </div>

      <WishlistGrid />
    </Container>
  );
}
