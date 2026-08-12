"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { buttonVariants, cn } from "@heroui/react";
import { Package } from "lucide-react";
import { Empty } from "@/components/common/empty";
import { useHydrated, useLocalized, useUserId } from "@/hooks/use-app-user";
import { useLocalOrders } from "@/store/orders";
import { formatDate, formatPrice } from "@/lib/format";
import type { Locale, Order, OrderStatus } from "@/types";

const STATUS_STYLE: Record<OrderStatus, string> = {
  delivered: "bg-success-soft text-success-soft-foreground",
  shipping: "bg-accent-soft text-accent-soft-foreground",
  cancelled: "bg-danger-soft text-danger-soft-foreground",
};

const STATUS_KEY: Record<OrderStatus, string> = {
  delivered: "statusDelivered",
  shipping: "statusShipping",
  cancelled: "statusCancelled",
};

/**
 * Buyurtmalar tarixi.
 * Serverdagi mock buyurtmalar + checkout'da yaratilganlari (client store)
 * birlashtirilib, sanasi bo'yicha saralanadi.
 */
export function ProfileOrders({ serverOrders }: { serverOrders: Order[] }) {
  const t = useTranslations("profile");
  const tCart = useTranslations("cart");
  const locale = useLocale() as Locale;
  const localized = useLocalized();
  const hydrated = useHydrated();
  const searchParams = useSearchParams();

  const userId = useUserId();
  const localOrders = useLocalOrders(userId);
  const createdId = searchParams.get("created");

  const orders = [...(hydrated ? localOrders : []), ...serverOrders].sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt),
  );

  if (orders.length === 0) {
    return (
      <Empty
        icon={Package}
        title={t("ordersEmpty")}
        text={t("ordersEmptyText")}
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

  return (
    <ul className="space-y-3">
      {orders.map((order) => (
        <li
          key={order.id}
          className={cn(
            "border-border bg-surface rounded-xl border p-4 transition-colors",
            order.id === createdId && "border-accent",
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-medium">{t("orderNumber", { id: order.id })}</p>
              <p className="text-muted text-xs">
                {formatDate(order.createdAt, locale)}
              </p>
            </div>
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium",
                STATUS_STYLE[order.status],
              )}
            >
              {t(STATUS_KEY[order.status])}
            </span>
          </div>

          <ul className="border-separator mt-3 space-y-2 border-t pt-3">
            {order.items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3">
                <Image
                  src={item.image}
                  alt=""
                  width={40}
                  height={40}
                  className="bg-surface-secondary size-10 shrink-0 rounded-md object-cover"
                />
                <span className="line-clamp-1 min-w-0 flex-1 text-sm">
                  {localized(item.title)}
                </span>
                <span className="text-muted shrink-0 text-xs">
                  {item.quantity} ×
                </span>
                <span className="shrink-0 text-sm">
                  {formatPrice(item.price, locale)}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-separator mt-3 flex items-center justify-between border-t pt-3">
            <span className="text-muted text-sm">{t("orderTotal")}</span>
            <span className="font-semibold">
              {formatPrice(order.total, locale)}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
