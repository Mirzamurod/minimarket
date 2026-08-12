import { Link } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import type { Product } from "@/types";

/**
 * Bosh sahifadagi tovar bo'limi: sarlavha + "barchasini ko'rish" + gorizontal
 * scroll qilinadigan qator. Desktopda 5 ta karta bir qatorga sig'adi.
 */
export function ProductSection({
  title,
  href,
  linkLabel,
  products,
}: {
  title: string;
  href: string;
  linkLabel: string;
  products: Product[];
}) {
  if (products.length === 0) return null;

  return (
    <section className="mt-10">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="section-title text-xl font-semibold sm:text-2xl">
          {title}
        </h2>
        <Link
          href={href}
          className="text-accent hover:text-accent-hover flex shrink-0 items-center gap-1 text-sm font-medium transition-colors"
        >
          {linkLabel}
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {/* Mobil/planshetda gorizontal scroll, kengroq ekranda oddiy grid */}
      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-5">
        {products.slice(0, 5).map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            className="w-[42%] min-w-[148px] shrink-0 snap-start md:w-auto md:min-w-0"
          />
        ))}
      </div>
    </section>
  );
}
