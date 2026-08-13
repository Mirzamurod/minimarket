"use client";

import { useTranslations } from "next-intl";
import { Button, cn } from "@heroui/react";
import { Check, ShoppingCart } from "lucide-react";
import { useHydrated, useUserId } from "@/hooks/use-app-user";
import { useCart, useCartStore } from "@/store/cart";

/**
 * Savatga qo'shish.
 *
 * Bu yerda son o'zgartirgich yo'q — sotiladigan narsa raqamli hujjat, uni
 * ikki nusxada sotib olishning ma'nosi yo'q. Shuning uchun tugma ikki
 * holatli: "Savatga" ↔ "Savatda" (bosilsa savatdan chiqadi).
 */
export function AddToCartButton({
  slug,
  fullWidth,
  size = "md",
  className,
}: {
  slug: string;
  fullWidth?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const t = useTranslations("product");
  const userId = useUserId();
  const hydrated = useHydrated();
  const cart = useCart(userId);
  const add = useCartStore((state) => state.add);
  const remove = useCartStore((state) => state.remove);

  const inCart = hydrated && cart.some((item) => item.slug === slug);

  return (
    <Button
      size={size}
      // Savatdagi holat "bajarildi" degan ma'noni beradi, shuning uchun
      // to'ldirilgan emas, chegarali ko'rinish
      variant={inCart ? "secondary" : "primary"}
      fullWidth={fullWidth}
      className={cn(inCart && "text-accent border-accent", className)}
      onPress={() => (inCart ? remove(userId, slug) : add(userId, slug))}
    >
      {inCart ? (
        <Check className="size-4" />
      ) : (
        <ShoppingCart className="size-4" />
      )}
      {inCart ? t("inCart") : t("addToCart")}
    </Button>
  );
}
