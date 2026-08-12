"use client";

import { Price } from "@/components/common/price";
import { WishButton } from "@/components/product/wish-button";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import type { Product } from "@/types";

/**
 * Mobil "sotib olish" paneli.
 *
 * Tovar sahifasida xarid bloki tavsif va xarakteristikalar orasida qolib
 * ketadi — mobilda uzoq sahifada u ekrandan chiqib ketadi. Shuning uchun
 * narx va harakat pastda doim ko'rinib turadi (pastki navigatsiya ustida).
 */
export function MobileBuyBar({ product }: { product: Product }) {
  return (
    <div className="border-separator bg-surface/95 fixed inset-x-0 bottom-(--bottom-nav-h) z-30 border-t backdrop-blur lg:hidden">
      <div className="mx-auto flex w-full max-w-page items-center gap-3 px-4 py-3">
        <Price
          value={product.price}
          oldValue={product.oldPrice}
          className="min-w-0 flex-1"
        />
        <WishButton productId={product.id} />
        <div className="w-[46%] max-w-[220px]">
          <AddToCartButton productId={product.id} fullWidth />
        </div>
      </div>
    </div>
  );
}
