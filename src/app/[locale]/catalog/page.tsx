import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { CatalogView } from "@/components/catalog/catalog-view";
import { PAGE_SIZE, parseFilters, toProductQuery } from "@/lib/catalog-params";
import { getCategoryPath, getCategoryTree, queryProducts } from "@/lib/mock-db";
import { t as pick } from "@/lib/format";
import type { Locale } from "@/types";

export const metadata: Metadata = {
  title: "Katalog",
};

export default async function CatalogPage({
  searchParams,
}: PageProps<"/[locale]/catalog">) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("catalog");

  // Birinchi sahifa serverda tayyorlanadi va client'ga `initialData` bo'lib
  // uzatiladi — sahifa ochilishida qo'shimcha so'rov ketmaydi.
  const initialPage = queryProducts(toProductQuery(filters, 1, PAGE_SIZE));
  const categories = getCategoryTree();

  const categoryPath = filters.category ? getCategoryPath(filters.category) : null;
  const title = filters.q
    ? t("searchResults", { query: filters.q })
    : categoryPath
      ? pick(categoryPath.category.name, locale)
      : t("title");

  return (
    <CatalogView
      filters={filters}
      initialPage={initialPage}
      categories={categories}
      title={title}
    />
  );
}
