"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button, buttonVariants } from "@heroui/react";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Container } from "@/components/common/container";
import { Empty } from "@/components/common/empty";
import { CheckoutModal } from "@/components/cart/checkout-modal";
import { useHydrated, useLocalized, useUserId } from "@/hooks/use-app-user";
import { useProductsByIds } from "@/hooks/use-products-by-ids";
import { useCart, useCartStore } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import type { Locale } from "@/types";

export default function CartPage() {
  const t = useTranslations("cart");
  const locale = useLocale() as Locale;
  const localized = useLocalized();
  const hydrated = useHydrated();

  const userId = useUserId();
  const items = useCart(userId);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);
  const clear = useCartStore((state) => state.clear);

  const { data: products = [], isPending } = useProductsByIds(
    items.map((item) => item.productId),
  );

  // Savat localStorage'dan o'qiladi — hydration tugamaguncha skeleton
  if (!hydrated || (items.length > 0 && isPending)) {
    return (
      <Container className="py-6">
        <h1 className="mb-5 text-2xl font-semibold">{t("title")}</h1>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="border-border bg-surface h-24 animate-pulse rounded-xl border"
            />
          ))}
        </div>
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container className="py-6">
        <h1 className="mb-5 text-2xl font-semibold">{t("title")}</h1>
        <Empty
          icon={ShoppingCart}
          title={t("emptyTitle")}
          text={t("emptyText")}
          action={
            <Link
              href="/catalog"
              className={buttonVariants({ variant: "primary", size: "md" })}
            >
              {t("toCatalog")}
            </Link>
          }
        />
      </Container>
    );
  }

  const rows = items
    .map((item) => ({
      item,
      product: products.find((product) => product.id === item.productId),
    }))
    .filter((row) => row.product);

  const total = rows.reduce(
    (sum, row) => sum + (row.product?.price ?? 0) * row.item.quantity,
    0,
  );
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Container className="py-6 pb-[calc(7rem+var(--bottom-nav-h))] lg:pb-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-muted mt-1 text-sm">{t("item", { count })}</p>
        </div>
        <Button variant="ghost" size="sm" onPress={() => clear(userId)}>
          <Trash2 className="size-4" />
          <span className="hidden sm:inline">{t("clear")}</span>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <ul className="space-y-3">
          {rows.map(({ item, product }) => {
            if (!product) return null;
            return (
              <li
                key={product.id}
                className="border-border bg-surface flex gap-3 rounded-xl border p-3"
              >
                <Link
                  href={`/product/${product.slug}`}
                  className="bg-surface-secondary relative size-20 shrink-0 overflow-hidden rounded-lg sm:size-24"
                >
                  <Image
                    src={product.images[0]}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/product/${product.slug}`}
                      className="hover:text-accent line-clamp-2 text-sm transition-colors"
                    >
                      {localized(product.title)}
                    </Link>
                    <button
                      type="button"
                      aria-label={t("remove")}
                      onClick={() => remove(userId, product.id)}
                      className="text-muted hover:text-danger -mr-1 -mt-1 flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <QuantityStepper
                      value={item.quantity}
                      onChange={(quantity) =>
                        setQuantity(userId, product.id, quantity)
                      }
                    />
                    <span className="font-semibold">
                      {formatPrice(product.price * item.quantity, locale)}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Yakuniy summa — desktopda yon panel */}
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <div className="border-border bg-surface rounded-xl border p-4">
            <div className="flex items-center justify-between">
              <span className="text-muted text-sm">{t("item", { count })}</span>
              <span className="text-sm">{formatPrice(total, locale)}</span>
            </div>

            <div className="border-separator mt-3 flex items-center justify-between border-t pt-3">
              <span className="font-medium">{t("total")}</span>
              <span className="text-xl font-semibold">
                {formatPrice(total, locale)}
              </span>
            </div>

            <div className="mt-4">
              <CheckoutModal items={items} products={products} total={total} />
            </div>
          </div>
        </aside>
      </div>

      {/* Mobil/planshet: yopishqoq pastki panel (pastki navigatsiya ustida) */}
      <div className="border-separator bg-surface/95 fixed inset-x-0 bottom-(--bottom-nav-h) z-30 border-t backdrop-blur lg:hidden">
        <div className="mx-auto w-full max-w-page px-4 py-3">
          <div className="mb-2 flex items-baseline justify-between gap-4">
            <span className="text-muted text-sm">{t("item", { count })}</span>
            <span className="text-lg font-semibold">
              {formatPrice(total, locale)}
            </span>
          </div>
          <CheckoutModal items={items} products={products} total={total} />
        </div>
      </div>
    </Container>
  );
}

function QuantityStepper({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="border-border flex items-center gap-1 rounded-lg border p-0.5">
      <Button
        isIconOnly
        variant="ghost"
        size="sm"
        aria-label="−"
        onPress={() => onChange(value - 1)}
      >
        <Minus className="size-4" />
      </Button>
      <span className="min-w-8 text-center text-sm font-medium">{value}</span>
      <Button
        isIconOnly
        variant="ghost"
        size="sm"
        aria-label="+"
        onPress={() => onChange(value + 1)}
      >
        <Plus className="size-4" />
      </Button>
    </div>
  );
}
