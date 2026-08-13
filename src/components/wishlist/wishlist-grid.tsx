"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@heroui/react";
import { Heart } from "lucide-react";
import { Empty } from "@/components/common/empty";
import { ProductCard } from "@/components/product/product-card";
import { ProductGridSkeleton } from "@/components/product/product-grid";
import { useHydrated, useUserId } from "@/hooks/use-app-user";
import { useProductsBySlugs } from "@/hooks/use-products-by-slugs";
import { useWishlist } from "@/store/wishlist";

/** Sevimlilar ro'yxati — alohida sahifada ham, profil tabida ham ishlatiladi */
export function WishlistGrid() {
  const t = useTranslations("wishlist");
  const tCart = useTranslations("cart");
  const hydrated = useHydrated();
  const userId = useUserId();
  const slugs = useWishlist(userId);

  const { data: products = [], isPending } = useProductsBySlugs(slugs);

  if (!hydrated || (slugs.length > 0 && isPending)) {
    return <ProductGridSkeleton count={5} />;
  }

  if (slugs.length === 0) {
    return (
      <Empty
        icon={Heart}
        title={t("emptyTitle")}
        text={t("emptyText")}
        action={
          <Link
            href="/catalog"
            className={buttonVariants({ variant: "primary", size: "md" })}
          >
            {tCart("toCatalog")}
          </Link>
        }
      />
    );
  }

  // Store'dagi tartib saqlanadi (oxirgi qo'shilgan birinchi)
  const ordered = slugs
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product) => product !== undefined);

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
      {ordered.map((product) => (
        <ProductCard key={product.slug} product={product} />
      ))}
    </div>
  );
}
