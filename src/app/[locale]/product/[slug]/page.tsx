import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import {
  BadgeCheck,
  ChevronRight,
  Download,
  Eye,
  FileText,
  HardDrive,
  ShoppingBag,
} from "lucide-react";
import { Container } from "@/components/common/container";
import { Price } from "@/components/common/price";
import { ProductGallery } from "@/components/product/product-gallery";
import { MobileBuyBar } from "@/components/product/mobile-buy-bar";
import { WishButton } from "@/components/product/wish-button";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { ProductCard } from "@/components/product/product-card";
import { getProduct, getSimilarProducts } from "@/lib/soff-api";
import { sanitizeHtml, stripHtml } from "@/lib/html";
import { formatCompact, formatFileType, formatNumber } from "@/lib/format";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Mahsulot topilmadi" };

  return {
    title: product.title,
    description: stripHtml(product.description).slice(0, 160),
  };
}

export default async function ProductPage({
  params,
}: PageProps<"/[locale]/product/[slug]">) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const t = await getTranslations("product");
  const tCatalog = await getTranslations("catalog");

  const similar = await getSimilarProducts(product.slug);

  // Galereya uchun sahifa rasmlari; ular bo'lmasa hech bo'lmasa poster
  const images = product.images.length
    ? product.images
    : product.posterUrl
      ? [product.posterUrl]
      : [];

  return (
    /*
     * pb-...  : mobil "sotib olish" paneli kontentni to'smasligi uchun bo'shliq
     * lg:max-w: sahifaning butun ustuni 1060px'da markazlashadi. Faqat yuqori
     *           blokni markazlashtirsak, pastdagi "Tavsif" va "O'xshash
     *           mahsulotlar" u bilan bir chiziqda turmasdi.
     */
    <Container className="py-6 pb-[calc(5.5rem+var(--bottom-nav-h))] lg:max-w-[1108px] lg:pb-6">
      {/* Breadcrumb */}
      <nav className="text-muted mb-5 flex flex-wrap items-center gap-1 text-xs">
        <Link href="/catalog" className="hover:text-foreground transition-colors">
          {tCatalog("title")}
        </Link>
        {product.category?.parent ? (
          <>
            <ChevronRight className="size-3.5" aria-hidden />
            <span>{product.category.parent}</span>
          </>
        ) : null}
        {product.category ? (
          <>
            <ChevronRight className="size-3.5" aria-hidden />
            <Link
              href={`/catalog?category=${product.category.slug}`}
              className="hover:text-foreground transition-colors"
            >
              {product.category.name}
            </Link>
          </>
        ) : null}
      </nav>

      {/*
        Ustunlar aniq kengliklarda va markazga tekislangan. Aks holda keng
        ekranda galereya butun bo'sh joyni egallab, 900px'lik rasm chiqadi va
        o'ng ustun bo'shab qoladi.

        `items-start` — grid'ning standart `stretch` qiymati galereyani o'ng
        ustun balandligiga cho'zib, uning aspect-ratio'sini buzardi. Grid'da
        `align-items` faqat vertikal o'qqa ta'sir qiladi, shuning uchun bu
        bir ustunli mobil ko'rinishga zarar bermaydi.
      */}
      <div className="product-top-grid grid items-start gap-6 lg:grid-cols-[minmax(0,520px)_minmax(0,460px)] lg:gap-12">
        <ProductGallery
          images={images}
          alt={product.title}
          fileType={product.document.fileType}
        />

        <div>
          <h1 className="text-2xl font-semibold">{product.title}</h1>

          {/* Ko'rsatkichlar — reyting o'rnida, API reyting bermaydi */}
          <div className="text-muted mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
            {product.soldCount > 0 ? (
              <span className="flex items-center gap-1.5">
                <ShoppingBag className="size-4" aria-hidden />
                {t("sold", { count: product.soldCount })}
              </span>
            ) : null}
            {product.viewsCount > 0 ? (
              <span className="flex items-center gap-1.5">
                <Eye className="size-4" aria-hidden />
                {formatCompact(product.viewsCount)}
              </span>
            ) : null}
          </div>

          {/* Xarid bloki — mobilda uning o'rniga pastdagi yopishqoq panel */}
          <div className="price-box border-border bg-surface mt-5 hidden rounded-xl border p-4 lg:block">
            <Price value={product.price} oldValue={product.oldPrice} size="lg" />

            <div className="mt-4 flex items-center gap-2">
              <AddToCartButton slug={product.slug} fullWidth size="lg" />
              <WishButton slug={product.slug} />
            </div>
          </div>

          {/* Ishonch belgilari — bu domenda yetkazib berish emas, yuklab olish */}
          <div className="mt-3.5 grid grid-cols-3 gap-2.5 max-sm:grid-cols-1">
            <TrustBadge
              icon={<Download className="size-3.5" />}
              title={t("trustDownloadTitle")}
              text={t("trustDownloadText")}
            />
            <TrustBadge
              icon={<BadgeCheck className="size-3.5" />}
              title={t("trustOriginalTitle")}
              text={t("trustOriginalText")}
            />
            <TrustBadge
              icon={<FileText className="size-3.5" />}
              title={t("trustFormatTitle")}
              text={formatFileType(product.document.fileType) || "—"}
            />
          </div>

          {/* Hujjat ma'lumotlari — jismoniy tovardagi xarakteristikalar o'rnida */}
          <section className="mt-6">
            <h2 className="section-title mb-3 text-base font-semibold">
              {t("specs")}
            </h2>
            <dl className="divide-separator divide-y text-sm">
              <SpecRow
                icon={<FileText className="size-4" />}
                label={t("specFormat")}
                value={formatFileType(product.document.fileType)}
              />
              <SpecRow
                icon={<FileText className="size-4" />}
                label={t("specPages")}
                value={
                  product.document.pageCount
                    ? formatNumber(product.document.pageCount)
                    : null
                }
              />
              <SpecRow
                icon={<HardDrive className="size-4" />}
                label={t("specSize")}
                value={product.document.fileSize}
              />
            </dl>
          </section>

          {/* Sotuvchi */}
          {product.sellerProfile?.name ? (
            <section className="border-border bg-surface mt-5 flex items-center gap-3 rounded-xl border p-3">
              {product.sellerProfile.imageUrl ? (
                <Image
                  src={product.sellerProfile.imageUrl}
                  alt=""
                  width={40}
                  height={40}
                  className="size-10 rounded-full object-cover"
                />
              ) : (
                <span className="bg-accent-soft text-accent-soft-foreground flex size-10 items-center justify-center rounded-full text-sm font-semibold">
                  {product.sellerProfile.name.charAt(0)}
                </span>
              )}
              <div className="min-w-0">
                <p className="text-muted text-[11px] uppercase tracking-wide">
                  {t("seller")}
                </p>
                <p className="truncate text-sm font-medium">
                  {product.sellerProfile.name}
                </p>
              </div>
            </section>
          ) : null}
        </div>
      </div>

      {/* Tavsif */}
      {product.description ? (
        <section className="mt-10">
          <h2 className="section-title mb-3 text-lg font-semibold">
            {t("description")}
          </h2>
          {/* Matn API'dan HTML bo'lib keladi — `sanitizeHtml` xavfli
              bo'laklarni olib tashlaydi */}
          <div
            className="product-desc product-html text-muted"
            dangerouslySetInnerHTML={{
              __html: sanitizeHtml(product.description),
            }}
          />
        </section>
      ) : null}

      {/* Teglar */}
      {product.tags.length > 0 ? (
        <section className="mt-6 flex flex-wrap gap-2">
          {product.tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/catalog?q=${encodeURIComponent(tag.name)}`}
              className="border-border bg-surface hover:border-accent rounded-full border px-3 py-1 text-xs transition-colors"
            >
              {tag.name}
            </Link>
          ))}
        </section>
      ) : null}

      {/* O'xshash mahsulotlar */}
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

/** Hujjat ma'lumoti qatori — qiymati bo'lmasa chizilmaydi */
function SpecRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | null;
}) {
  if (!value) return null;

  return (
    <div className="flex justify-between gap-4 py-2">
      <dt className="text-muted flex min-w-0 items-center gap-2">
        {icon}
        {label}
      </dt>
      <dd className="break-words text-right font-medium">{value}</dd>
    </div>
  );
}

/** Yuklab olish / originallik / format belgisi */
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
