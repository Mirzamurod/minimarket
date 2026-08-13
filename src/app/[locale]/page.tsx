import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@heroui/react";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/common/container";
import { CategoryIcon } from "@/components/common/category-icon";
import { ProductSection } from "@/components/home/section";
import { getHomeSections, getParentCategories } from "@/lib/soff-api";

/** Bosh sahifada ko'rsatiladigan turkumlar soni (2 qator × 8) */
const HOME_CATEGORY_COUNT = 16;

export default async function HomePage() {
  const t = await getTranslations("home");
  const tCommon = await getTranslations("common");

  const [categories, home] = await Promise.all([
    getParentCategories(),
    getHomeSections(),
  ]);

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
            href="/categories"
            className="text-accent hover:text-accent-hover flex shrink-0 items-center gap-1 text-sm font-medium transition-colors"
          >
            {tCommon("showAll")}
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* Mobilda 4 ustun: turkumlar bir necha qatorga sig'adi va birinchi
            ekranni to'liq egallab olmaydi */}
        <div className="grid grid-cols-4 gap-2 lg:grid-cols-8 lg:gap-3">
          {categories.slice(0, HOME_CATEGORY_COUNT).map((category) => (
            <Link
              key={category.id}
              href={`/catalog?category=${category.slug}`}
              className="category-card border-border bg-surface hover:border-accent hover:text-accent flex flex-col items-center gap-1.5 rounded-xl border p-2 text-center lg:gap-2 lg:p-4"
            >
              <CategoryIcon name={category.icon} className="size-5 lg:size-6" />
              <span className="text-[10px] leading-tight lg:text-xs">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/*
        Bo'limlar API imkoniyatiga qarab tanlangan: "ommabop" va "chegirmadagi"
        ro'yxatlarini beradigan endpoint yo'q, shuning uchun bosh sahifa
        "yangi qo'shilganlar" va eng yirik turkumlar bo'yicha qatorlardan iborat.
      */}
      {home.fresh.length > 0 ? (
        <ProductSection
          title={t("fresh")}
          href="/catalog"
          linkLabel={tCommon("showAll")}
          products={home.fresh}
        />
      ) : null}

      {home.sections.map((section) => {
        const category = categories.find((item) => item.slug === section.slug);
        if (!category || section.items.length === 0) return null;

        return (
          <ProductSection
            key={section.slug}
            title={category.name}
            href={`/catalog?category=${section.slug}`}
            linkLabel={tCommon("showAll")}
            products={section.items}
          />
        );
      })}
    </Container>
  );
}
