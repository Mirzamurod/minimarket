import { Link } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { buttonVariants } from "@heroui/react";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/common/container";
import { CategoryIcon } from "@/components/common/category-icon";
import { ProductSection } from "@/components/home/section";
import { getCategoryTree, getHomeSections } from "@/lib/mock-db";
import { t as pick } from "@/lib/format";
import type { Locale } from "@/types";

export default async function HomePage() {
  const t = await getTranslations("home");
  const tCommon = await getTranslations("common");
  const locale = (await getLocale()) as Locale;

  // Server Component — mock "baza"ga to'g'ridan-to'g'ri murojaat
  const categories = getCategoryTree();
  const { popular, discounted, fresh } = getHomeSections();

  return (
    <Container className="py-6 md:py-8">
      {/* Hero. Fon — tekis accent-soft; dekor `.hero-section` ning
          ::before/::after doiralari (globals.css), yangi rangsiz. */}
      <section className="hero-section border-border bg-accent-soft rounded-2xl border">
        <div className="px-5 py-8 sm:px-10 sm:py-14 md:max-w-[60%]">
          <h1 className="text-2xl font-semibold sm:text-4xl">{t("heroTitle")}</h1>
          <p className="text-muted mt-3 text-base">{t("heroText")}</p>
          <Link
            href="/catalog"
            className={`${buttonVariants({ variant: "primary", size: "lg" })} mt-6`}
          >
            {t("heroCta")}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* Turkumlar */}
      <section className="mt-10">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="section-title text-xl font-semibold sm:text-2xl">
            {t("categories")}
          </h2>
          <Link
            href="/catalog"
            className="text-accent hover:text-accent-hover flex shrink-0 items-center gap-1 text-sm font-medium transition-colors"
          >
            {tCommon("showAll")}
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* Mobilda 4 ustun: 8 ta turkum ikki qatorga sig'adi va birinchi
            ekranni to'liq egallab olmaydi */}
        <div className="grid grid-cols-4 gap-2 lg:grid-cols-8 lg:gap-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/catalog?category=${category.slug}`}
              className="category-card border-border bg-surface hover:border-accent hover:text-accent flex flex-col items-center gap-1.5 rounded-xl border p-2 text-center lg:gap-2 lg:p-4"
            >
              <CategoryIcon name={category.icon} className="size-5 lg:size-6" />
              <span className="text-[10px] leading-tight lg:text-xs">
                {pick(category.name, locale)}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <ProductSection
        title={t("popular")}
        href="/catalog?sort=rating"
        linkLabel={tCommon("showAll")}
        products={popular}
      />
      <ProductSection
        title={t("discounted")}
        href="/catalog"
        linkLabel={tCommon("showAll")}
        products={discounted}
      />
      <ProductSection
        title={t("fresh")}
        href="/catalog?sort=new"
        linkLabel={tCommon("showAll")}
        products={fresh}
      />
    </Container>
  );
}
