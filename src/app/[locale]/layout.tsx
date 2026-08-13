import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Inter } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { Providers } from "@/components/providers";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { MobileNav } from "@/components/layout/mobile-nav";
import { getCategoryTree } from "@/lib/soff-api";
import { routing } from "@/i18n/routing";
import "../globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: {
    default: "Soff Market — tayyor ilmiy resurslar",
    template: "%s · Soff Market",
  },
  description:
    "Taqdimotlar, kurs ishlari, testlar, referatlar va boshqa tayyor o'quv materiallari.",
};

/**
 * `viewportFit: "cover"` bo'lmasa iOS'da `env(safe-area-inset-bottom)` doim
 * 0px qaytaradi va pastki navigatsiya "home indicator" ostida qolib ketadi.
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f8fa" },
    { media: "(prefers-color-scheme: dark)", color: "#212125" },
  ],
};

/** `/uz` va `/ru` oldindan ma'lum — Next ularni statik tayyorlay oladi */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  // Kategoriyalar butun sayt bo'ylab kerak (header menyusi va mobil katalog)
  const categories = await getCategoryTree();

  return (
    <html
      lang={locale}
      className={`${inter.variable} h-full`}
      suppressHydrationWarning
    >
      {/* Pastki navigatsiya kontentni (va futerni) to'smasligi uchun bo'shliq.
          Desktopda `--bottom-nav-h` nolga teng — alohida md: override kerak emas. */}
      <body className="bg-background text-foreground flex min-h-full flex-col pb-(--bottom-nav-h) antialiased">
        <NextIntlClientProvider>
          <Providers>
            <Header categories={categories} />
            <main className="flex-1">{children}</main>
            <Footer />
            <MobileNav />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
