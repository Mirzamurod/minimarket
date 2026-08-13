import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CategoriesScreen } from "@/components/catalog/categories-screen";
import { getCategoryTree } from "@/lib/soff-api";

/** Turkumlar ekranida har bir bo'lim ostida ko'rsatiladigan sub-turkumlar */
const CHILDREN_PER_CATEGORY = 20;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("catalog");
  return { title: t("title") };
}

export default async function CategoriesPage() {
  return <CategoriesScreen categories={await getCategoryTree(CHILDREN_PER_CATEGORY)} />;
}
