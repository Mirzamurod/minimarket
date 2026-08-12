"use client";

import { useTranslations } from "next-intl";
import { Button, cn } from "@heroui/react";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useHydrated, useUserId } from "@/hooks/use-app-user";
import { useCart, useCartStore } from "@/store/cart";

/**
 * Savatga qo'shish.
 *
 * Tovar savatga tushgach tugma **son o'zgartirgichga** aylanadi — foydalanuvchi
 * kartadan chiqmasdan sonini boshqara oladi (Uzum'dagi naqsh). Balandligi
 * tugmanikiga teng, shuning uchun holat almashganda grid siljimaydi.
 */
export function AddToCartButton({
  productId,
  fullWidth,
  size = "md",
  className,
}: {
  productId: string;
  fullWidth?: boolean;
  size?: "sm" | "md" | "lg";
  /** Tugma va son o'zgartirgichga bir xil qo'llanadi — ikkalasi bir xil
   *  ko'rinishda qolishi uchun */
  className?: string;
}) {
  const t = useTranslations("product");
  const userId = useUserId();
  const hydrated = useHydrated();
  const cart = useCart(userId);
  const add = useCartStore((state) => state.add);
  const setQuantity = useCartStore((state) => state.setQuantity);

  const item = hydrated
    ? cart.find((cartItem) => cartItem.productId === productId)
    : undefined;

  if (item) {
    // Balandlik tugma o'lchamiga qarab — holat almashganda karta siljimasin
    const stepperHeight = { sm: "h-8", md: "h-10", lg: "h-12" }[size];

    return (
      <div
        className={cn(
          "border-border bg-surface flex w-full items-center justify-between overflow-hidden rounded-lg border",
          stepperHeight,
          className,
        )}
      >
        <button
          type="button"
          aria-label={
            item.quantity === 1 ? t("removeFromCart") : t("decreaseQuantity")
          }
          onClick={() => setQuantity(userId, productId, item.quantity - 1)}
          className="text-muted hover:bg-danger-soft hover:text-danger flex h-full w-10 items-center justify-center rounded-l-lg transition-colors duration-150"
        >
          {item.quantity === 1 ? (
            <Trash2 className="size-4" />
          ) : (
            <Minus className="size-4" />
          )}
        </button>

        <span className="text-sm font-semibold tabular-nums">
          {item.quantity}
        </span>

        <button
          type="button"
          aria-label={t("increaseQuantity")}
          onClick={() => setQuantity(userId, productId, item.quantity + 1)}
          className="text-muted hover:bg-accent-soft hover:text-accent-soft-foreground flex h-full w-10 items-center justify-center rounded-r-lg transition-colors duration-150"
        >
          <Plus className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <Button
      size={size}
      variant="primary"
      fullWidth={fullWidth}
      className={className}
      onPress={() => add(userId, productId)}
    >
      <ShoppingCart className="size-4" />
      {t("addToCart")}
    </Button>
  );
}
