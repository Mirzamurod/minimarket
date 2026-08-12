import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@heroui/react";
import { PackageSearch } from "lucide-react";
import { Container } from "@/components/common/container";

export default async function NotFound() {
  const t = await getTranslations("common");

  return (
    <Container className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <div className="bg-surface-secondary text-muted flex size-16 items-center justify-center rounded-full">
        <PackageSearch className="size-7" aria-hidden />
      </div>
      <div>
        <h1 className="text-2xl font-semibold">{t("notFoundTitle")}</h1>
        <p className="text-muted mt-1.5 text-sm">{t("notFoundText")}</p>
      </div>
      <Link
        href="/"
        className={buttonVariants({ variant: "primary", size: "md" })}
      >
        {t("toHome")}
      </Link>
    </Container>
  );
}
