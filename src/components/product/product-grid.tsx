import { cn } from "@heroui/react";
import { ProductCard } from "@/components/product/product-card";
import type { Product } from "@/types";

export function ProductGrid({
  products,
  className,
}: {
  products: Product[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5",
        className,
      )}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

/** Yuklanish paytidagi skeletonlar — grid bilan bir xil o'lchamda */
export function ProductGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={cn(
            "bg-surface relative overflow-hidden rounded-[22px] border",
            "border-black/[0.07] dark:border-border",
            "shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_22px_-10px_rgba(0,0,0,0.16)]",
            "dark:shadow-[0_1px_2px_rgba(0,0,0,0.3),0_10px_22px_-10px_rgba(0,0,0,0.6)]",
          )}
        >
          <div className="bg-surface-secondary aspect-square animate-pulse rounded-t-[22px]" />
          {/* Sevimlilar tugmasi joyi — kontent kelganda karta sakramasin */}
          <div className="bg-surface-secondary/80 border-border absolute right-2 top-2 size-9 animate-pulse rounded-full border" />
          <div className="space-y-2 p-4">
            <div className="bg-surface-secondary h-2.5 w-1/3 animate-pulse rounded" />
            <div className="bg-surface-secondary h-3.5 w-full animate-pulse rounded" />
            <div className="bg-surface-secondary h-3.5 w-2/3 animate-pulse rounded" />
            <div className="bg-surface-secondary h-5 w-1/2 animate-pulse rounded" />
            <div className="bg-surface-secondary h-10 w-full animate-pulse rounded-[14px]" />
          </div>
        </div>
      ))}
    </div>
  );
}
