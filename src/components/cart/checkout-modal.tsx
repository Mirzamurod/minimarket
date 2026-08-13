"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "@/i18n/navigation";
import { useTranslations, useLocale } from "next-intl";
import { Button, Modal, Spinner } from "@heroui/react";
import { useIsAuthenticated, useUserId } from "@/hooks/use-app-user";
import { useCartStore } from "@/store/cart";
import { useOrdersStore } from "@/store/orders";
import { formatFileType, formatPrice } from "@/lib/format";
import type { Locale, Product } from "@/types";

/**
 * Checkout: "Sotib olish" → tovarlar ro'yxati bilan tasdiqlash oynasi →
 * buyurtma yaratiladi, savat tozalanadi va foydalanuvchi buyurtmalar
 * sahifasiga o'tadi. Manzil/to'lov formalari yo'q — topshiriq talabiga ko'ra.
 *
 * Buyurtma client'da saqlanadi: Soff API'da buyurtma yaratish POST va
 * avtorizatsiya talab qiladi, loyiha esa faqat GET bilan ishlaydi.
 */
export function CheckoutModal({
  products,
  total,
}: {
  products: Product[];
  total: number;
}) {
  const t = useTranslations("cart");
  const tCommon = useTranslations("common");
  const locale = useLocale() as Locale;
  const router = useRouter();

  const userId = useUserId();
  const isAuthenticated = useIsAuthenticated();
  const clearCart = useCartStore((state) => state.clear);
  const createOrder = useOrdersStore((state) => state.create);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mehmon uchun modal ochilmaydi — avval login talab qilinadi
  if (!isAuthenticated) {
    return (
      <Button
        variant="primary"
        size="lg"
        fullWidth
        onPress={() => router.push("/auth/signin?callbackUrl=/cart")}
      >
        {t("checkout")}
      </Button>
    );
  }

  const confirm = () => {
    setIsSubmitting(true);
    const order = createOrder(
      userId,
      products.map((product) => ({
        slug: product.slug,
        title: product.title,
        image: product.posterUrl,
        price: product.price,
        quantity: 1,
      })),
    );
    clearCart(userId);
    router.push(`/profile?tab=orders&created=${order.id}`);
  };

  return (
    <Modal.Root>
      <Modal.Trigger>
        <Button variant="primary" size="lg" fullWidth>
          {t("checkout")}
        </Button>
      </Modal.Trigger>

      <Modal.Backdrop>
        <Modal.Container size="md" className="max-h-[90dvh]">
          <Modal.Dialog>
            <Modal.Header>
              <Modal.Heading>{t("confirmTitle")}</Modal.Heading>
            </Modal.Header>

            <Modal.Body>
              <p className="text-muted mb-4 text-sm">{t("confirmText")}</p>

              <ul className="divide-separator divide-y">
                {products.map((product) => (
                  <li key={product.slug} className="flex items-center gap-3 py-2.5">
                    {product.posterUrl ? (
                      <Image
                        src={product.posterUrl}
                        alt=""
                        width={44}
                        height={44}
                        className="bg-surface-secondary size-11 shrink-0 rounded-md object-cover object-top"
                      />
                    ) : (
                      <span className="bg-surface-secondary size-11 shrink-0 rounded-md" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm">{product.title}</p>
                      <p className="text-muted text-xs">
                        {formatFileType(product.document.fileType)}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-medium">
                      {formatPrice(product.price, locale)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="border-separator mt-3 flex items-center justify-between border-t pt-3">
                <span className="font-medium">{t("total")}</span>
                <span className="text-lg font-semibold">
                  {formatPrice(total, locale)}
                </span>
              </div>
            </Modal.Body>

            {/* Mobilda tugmalar ustma-ust: uzbekcha matnlar 360px da yonma-yon
                sig'maydi. `slot="close"` — react-aria'ning dialogni yopish
                mexanizmi (CloseTrigger esa × ikonkasi uchun). */}
            <Modal.Footer className="flex-col-reverse gap-2 sm:flex-row">
              <Button
                slot="close"
                variant="tertiary"
                fullWidth
                className="sm:w-auto"
              >
                {tCommon("cancel")}
              </Button>
              <Button
                variant="primary"
                fullWidth
                className="sm:w-auto"
                isDisabled={isSubmitting}
                onPress={confirm}
              >
                {isSubmitting ? <Spinner size="sm" /> : null}
                {t("confirmButton")}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}
