import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { Store } from "lucide-react";
import { Container } from "@/components/common/container";

export async function Footer() {
  const t = await getTranslations();

  return (
    <footer className="footer-accent-line border-border bg-surface mt-16 border-t">
      <Container className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="bg-accent text-accent-foreground flex size-7 items-center justify-center rounded-lg">
            <Store className="size-4" />
          </span>
          <span className="font-semibold">Soff Market</span>
        </div>

        <nav className="text-muted hidden flex-wrap md:flex gap-x-6 gap-y-2 text-sm">
          <Link href="/catalog" className="hover:text-foreground transition-colors">
            {t("catalog.title")}
          </Link>
          <Link href="/wishlist" className="hover:text-foreground transition-colors">
            {t("header.wishlist")}
          </Link>
          <Link href="/cart" className="hover:text-foreground transition-colors">
            {t("header.cart")}
          </Link>
        </nav>

        <p className="text-muted text-sm">
          © {new Date().getFullYear()} Soff Market
        </p>
      </Container>
    </footer>
  );
}
