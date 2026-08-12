import { NextResponse, type NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import NextAuth from "next-auth";
import { authConfig, PROTECTED_ROUTES } from "@/auth.config";
import { routing } from "@/i18n/routing";

/**
 * Next 16 da `middleware.ts` `proxy.ts` ga qayta nomlangan.
 *
 * Bu yerda ikki vazifa ketma-ket bajariladi:
 *  1. **Til** — `next-intl` manzilda til prefiksi bor-yo'qligini tekshiradi va
 *     kerak bo'lsa `/catalog` → `/uz/catalog` ga yo'naltiradi.
 *  2. **Ruxsat** — `/profile` va `/wishlist` uchun sessiya talab qilinadi.
 *     Yo'naltirish manzili ham til prefiksini saqlaydi.
 *
 * Provider'siz `authConfig` ishlatiladi: proxy Edge runtime'da ishlaydi, u
 * yerda mock "baza" (JSON importlari) mavjud emas.
 */

const handleI18n = createIntlMiddleware(routing);
const { auth } = NextAuth(authConfig);

/** `/uz/profile` → `{ locale: "uz", hasLocale: true }` */
function readLocale(pathname: string) {
  const candidate = pathname.split("/")[1];
  const isLocale = (routing.locales as readonly string[]).includes(candidate);

  return {
    locale: isLocale ? candidate : routing.defaultLocale,
    hasLocale: isLocale,
  };
}

export default auth((request) => {
  const { nextUrl } = request;
  const { locale, hasLocale } = readLocale(nextUrl.pathname);

  // Til prefiksisiz manzillarni avval to'g'rilaymiz
  if (!hasLocale) return handleI18n(request as NextRequest);

  const pathWithoutLocale =
    nextUrl.pathname.slice(`/${locale}`.length) || "/";

  const isProtected = PROTECTED_ROUTES.some(
    (route) =>
      pathWithoutLocale === route || pathWithoutLocale.startsWith(`${route}/`),
  );

  if (isProtected && !request.auth) {
    const signInUrl = new URL(`/${locale}/auth/signin`, nextUrl);
    signInUrl.searchParams.set(
      "callbackUrl",
      pathWithoutLocale + nextUrl.search,
    );
    return NextResponse.redirect(signInUrl);
  }

  return handleI18n(request as NextRequest);
});

export const config = {
  // API, statik fayllar va rasmlar tilga bog'liq emas
  matcher: [
    "/((?!api|_next/static|_next/image|products|avatars|favicon.ico|.*\\..*).*)",
  ],
};
