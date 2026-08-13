import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CatalogView } from "@/components/catalog/catalog-view";
import { PAGE_SIZE, parseFilters, toProductQuery } from "@/lib/catalog-params";
import {
  getCategoryPath,
  getChildCategories,
  getParentCategories,
  queryProducts,
} from "@/lib/soff-api";

export const metadata: Metadata = {
  title: "Katalog",
};

export default async function CatalogPage({
  searchParams,
}: PageProps<"/[locale]/catalog">) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const t = await getTranslations("catalog");

  // Birinchi sahifa serverda tayyorlanadi va client'ga `initialData` bo'lib
  // uzatiladi — sahifa ochilishida qo'shimcha so'rov ketmaydi.
  const [initialPage, categories, categoryPath] = await Promise.all([
    queryProducts(toProductQuery(filters, 1, PAGE_SIZE)),
    getParentCategories(),
    filters.category ? getCategoryPath(filters.category) : null,
  ]);

  /*
   * Filtr panelida faqat ochiq shoxning sub-turkumlari kerak. Barcha ~1700
   * turkumni client'ga yuborish 116 KB bo'lardi — shuning uchun ular shu
   * yerda, faqat kerakli ota-turkum uchun olinadi.
   */
  const activeParentSlug = categoryPath
    ? (categoryPath.parent?.slug ?? categoryPath.category.slug)
    : null;
  const activeBranch = activeParentSlug
    ? {
        parentSlug: activeParentSlug,
        children: await getChildCategories(activeParentSlug),
      }
    : null;

  const title = filters.q
    ? t("searchResults", { query: filters.q })
    : (categoryPath?.category.name ?? t("title"));

  return (
    <CatalogView
      filters={filters}
      initialPage={initialPage}
      categories={categories}
      activeBranch={activeBranch}
      title={title}
    />
  );
}
