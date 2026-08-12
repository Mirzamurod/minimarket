import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { BadgeCheck, ChevronRight, ShieldCheck, Truck } from "lucide-react";
import { Container } from "@/components/common/container";
import { Price } from "@/components/common/price";
import { Rating } from "@/components/common/rating";
import { ProductGallery } from "@/components/product/product-gallery";
import { MobileBuyBar } from "@/components/product/mobile-buy-bar";
import { WishButton } from "@/components/product/wish-button";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { ProductCard } from "@/components/product/product-card";
import { getCategoryPath, getProduct, getSimilarProducts } from "@/lib/mock-db";
import { t as pick } from "@/lib/format";
import type { Locale } from "@/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Tovar topilmadi" };

  const locale = (await getLocale()) as Locale;
  return {
    title: pick(product.title, locale),
    description: pick(product.description, locale),
  };
}

export default async function ProductPage({
  params,
}: PageProps<"/[locale]/product/[slug]">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("product");
  const tCatalog = await getTranslations("catalog");

  const categoryPath = getCategoryPath(product.categoryId);
  const similar = getSimilarProducts(product.id);
  const title = pick(product.title, locale);

  return (
    /*
     * pb-...  : mobil "sotib olish" paneli kontentni to'smasligi uchun bo'shliq
     * lg:max-w: sahifaning butun ustuni 1060px'da markazlashadi. Faqat yuqori
     *           blokni markazlashtirsak, pastdagi "Tavsif" va "O'xshash
     *           tovarlar" u bilan bir chiziqda turmasdi.
     */
    <Container className="py-6 pb-[calc(5.5rem+var(--bottom-nav-h))] lg:max-w-[1108px] lg:pb-6">
      {/* Breadcrumb */}
      <nav className="text-muted mb-5 flex flex-wrap items-center gap-1 text-xs">
        <Link href="/catalog" className="hover:text-foreground transition-colors">
          {tCatalog("title")}
        </Link>
        {categoryPath?.parent ? (
          <>
            <ChevronRight className="size-3.5" aria-hidden />
            <Link
              href={`/catalog?category=${categoryPath.parent.slug}`}
              className="hover:text-foreground transition-colors"
            >
              {pick(categoryPath.parent.name, locale)}
            </Link>
          </>
        ) : null}
        {categoryPath ? (
          <>
            <ChevronRight className="size-3.5" aria-hidden />
            <Link
              href={`/catalog?category=${categoryPath.category.slug}`}
              className="hover:text-foreground transition-colors"
            >
              {pick(categoryPath.category.name, locale)}
            </Link>
          </>
        ) : null}
      </nav>

      {/*
        Ustunlar aniq kengliklarda va markazga tekislangan. Aks holda keng
        ekranda galereya butun bo'sh joyni egallab, 900px'lik rasm chiqadi va
        o'ng ustun bo'shab qoladi.
      */}
      <div className="product-top-grid grid gap-6 lg:grid-cols-[minmax(0,520px)_minmax(0,460px)] lg:gap-12">
        <ProductGallery images={product.images} alt={title} />

        <div>
          <h1 className="text-2xl font-semibold">{title}</h1>

          <div className="mt-2">
            <Rating value={product.rating} reviewsCount={product.reviewsCount} />
          </div>

          {/* Xarid bloki — mobilda uning o'rniga pastdagi yopishqoq panel */}
          <div className="price-box border-border bg-surface mt-5 hidden rounded-xl border p-4 lg:block">
            <Price value={product.price} oldValue={product.oldPrice} size="lg" />

            <div className="mt-4 flex items-center gap-2">
              <AddToCartButton productId={product.id} fullWidth size="lg" />
              <WishButton productId={product.id} />
            </div>
          </div>

          {/* Ishonch belgilari */}
          <div className="mt-3.5 grid grid-cols-3 gap-2.5 max-sm:grid-cols-1">
            <TrustBadge
              icon={<Truck className="size-3.5" />}
              title={t("trustDeliveryTitle")}
              text={t("trustDeliveryText")}
            />
            <TrustBadge
              icon={<ShieldCheck className="size-3.5" />}
              title={t("trustWarrantyTitle")}
              text={t("trustWarrantyText")}
            />
            <TrustBadge
              icon={<BadgeCheck className="size-3.5" />}
              title={t("trustOriginalTitle")}
              text={t("trustOriginalText")}
            />
          </div>

          {/* Xarakteristikalar */}
          <section className="mt-6">
            <h2 className="section-title mb-3 text-base font-semibold">
              {t("specs")}
            </h2>
            <dl className="divide-separator divide-y text-sm">
              {product.specs.map((spec) => (
                <div
                  key={pick(spec.name, locale)}
                  className="flex justify-between gap-4 py-2"
                >
                  <dt className="text-muted min-w-0">{pick(spec.name, locale)}</dt>
                  <dd className="break-words text-right font-medium">
                    {pick(spec.value, locale)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      {/* Tavsif */}
      <section className="mt-10">
        <h2 className="section-title mb-3 text-lg font-semibold">
          {t("description")}
        </h2>
        <p className="product-desc text-muted">
          {pick(product.description, locale)}
        </p>
      </section>

      {/* O'xshash tovarlar */}
      {similar.length > 0 ? (
        <section className="mt-12">
          <h2 className="section-title mb-4 text-xl font-semibold">
            {t("similar")}
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
            {similar.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <MobileBuyBar product={product} />
    </Container>
  );
}

/** Yetkazib berish / kafolat / originallik belgisi */
function TrustBadge({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="border-border bg-surface flex items-center gap-2 rounded-lg border p-2.5 text-xs">
      <span className="bg-accent-soft flex size-7 shrink-0 items-center justify-center rounded-full">
        {icon}
      </span>
      <div className="min-w-0">
        <strong className="block font-semibold">{title}</strong>
        <span className="text-muted">{text}</span>
      </div>
    </div>
  );
}
