"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { cn } from "@heroui/react";
import { Link } from "@/i18n/navigation";
import { Price } from "@/components/common/price";
import { Rating } from "@/components/common/rating";
import { WishButton } from "@/components/product/wish-button";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { useLocalized } from "@/hooks/use-app-user";
import { discountPercent } from "@/lib/format";
import type { Product } from "@/types";

/**
 * Tovar kartasi.
 *
 * Ma'lumot tartibi: rasm → brend → nom → reyting → narx → harakat.
 *
 * Butun karta bosiladigan bo'lishi uchun "stretched link" naqshi ishlatilgan:
 * bitta havola (nom ustida) `::after` orqali kartani to'liq qoplaydi. Shu
 * tufayli klaviatura bilan har bir kartada 3 ta to'xtash bo'ladi —
 * sevimlilar, havola, savat — rasm va nom uchun ikkita bir xil havola emas.
 *
 * Chegara va soyalar aniq qiymatlarda berilgan (dizayn talabi). Qorong'i
 * temada `rgba(0,0,0,…)` ko'rinmay qolgani uchun u yerda chegara token bilan,
 * soya esa quyuqroq qiymat bilan almashtiriladi.
 */
export function ProductCard({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const t = useTranslations("product");
  const localized = useLocalized();

  return (
    <article
      className={cn(
        "group bg-surface relative flex flex-col overflow-hidden rounded-[22px] border",
        "border-black/[0.07] dark:border-border",
        "shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_22px_-10px_rgba(0,0,0,0.16)]",
        "dark:shadow-[0_1px_2px_rgba(0,0,0,0.3),0_10px_22px_-10px_rgba(0,0,0,0.6)]",
        // Hover effektlari faqat sichqoncha bor ekranlarda — teginishda ular
        // bosgandan keyin "yopishib" qoladi
        "transition-[transform,box-shadow] duration-200",
        "md:hover:-translate-y-0.5 md:hover:shadow-[0_2px_4px_rgba(0,0,0,0.05),0_16px_30px_-12px_rgba(0,0,0,0.22)]",
        className,
      )}
    >
      <div className="bg-surface-secondary relative aspect-square overflow-hidden rounded-t-[22px]">
        <Image
          src={product.images[0]}
          alt={localized(product.title)}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="object-cover transition-transform duration-200 md:group-hover:scale-[1.03]"
        />

        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {product.oldPrice ? (
            <span className="bg-danger text-danger-foreground rounded-md px-1.5 py-0.5 text-[11px] font-semibold">
              −{discountPercent(product.price, product.oldPrice)}%
            </span>
          ) : null}
          {product.isNew ? (
            <span className="bg-accent text-accent-foreground rounded-md px-1.5 py-0.5 text-[11px] font-semibold">
              {t("new")}
            </span>
          ) : null}
        </div>
      </div>

      <WishButton
        productId={product.id}
        className="absolute right-2 top-2 z-10"
      />

      <div className="flex flex-1 flex-col gap-2 p-4">
        {product.brand ? (
          <p className="text-muted truncate text-[10.5px] font-bold uppercase tracking-[0.08em]">
            {product.brand}
          </p>
        ) : null}

        <h3 className="line-clamp-2 text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
          <Link
            href={`/product/${product.slug}`}
            className="after:absolute after:inset-0"
          >
            {localized(product.title)}
          </Link>
        </h3>

        {/* Sharh bo'lmasa "0.0 (0)" ma'lumot bermaydi — ko'rsatmaymiz */}
        {product.reviewsCount > 0 ? (
          <Rating value={product.rating} reviewsCount={product.reviewsCount} />
        ) : null}

        {/* Ingichka chiziq narxni sarlavhadan ajratadi */}
        <div className="mt-auto border-t border-black/[0.06] pt-1.5 dark:border-separator">
          <Price
            value={product.price}
            oldValue={product.oldPrice}
            weight="bold"
            hidePercent
          />
        </div>

        {/* Cho'zilgan havola ustida turishi uchun z-10 */}
        <div className="relative z-10">
          <AddToCartButton
            productId={product.id}
            fullWidth
            className="mt-0.5 rounded-[14px] text-[13px] font-semibold shadow-[0_6px_14px_-6px_rgba(0,0,0,0.25)]"
          />
        </div>
      </div>
    </article>
  );
}
