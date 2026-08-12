import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CategoriesScreen } from "@/components/catalog/categories-screen";
import { getCategoryTree } from "@/lib/mock-db";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("catalog");
  return { title: t("title") };
}

export default function CategoriesPage() {
  return <CategoriesScreen categories={getCategoryTree()} />;
}
