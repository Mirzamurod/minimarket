import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe konfiguratsiya.
 *
 * `middleware.ts` Edge runtime'da ishlaydi va u yerda mock "baza" (fs/JSON import)
 * mavjud emas. Shuning uchun konfiguratsiya ikkiga bo'lingan:
 *  - bu fayl: faqat sahifalar va ruxsat tekshiruvi (provider'siz);
 *  - `auth.ts`: shu konfiguratsiya + Credentials provider (faqat Node runtime).
 */

/** Kirmagan foydalanuvchi uchun yopiq bo'limlar */
export const PROTECTED_ROUTES = ["/profile", "/wishlist"];

/** Token'ga qo'shimcha yozadigan maydonlarimiz */
type AppTokenClaims = {
  id?: string;
  phone?: string;
  avatar?: string;
};

export const authConfig = {
  pages: {
    signIn: "/auth/signin",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const isProtected = PROTECTED_ROUTES.some((route) =>
        request.nextUrl.pathname.startsWith(route),
      );
      if (!isProtected) return true;
      return Boolean(auth?.user);
    },
    jwt({ token, user }) {
      // Login paytida user ma'lumotlarini token'ga ko'chiramiz —
      // keyingi so'rovlarda "baza"ga murojaat qilmaslik uchun.
      if (user) {
        token.id = user.id;
        token.phone = user.phone;
        token.avatar = user.avatar;
      }
      return token;
    },
    session({ session, token }) {
      // @auth/core'ning JWT'si `Record<string, unknown>` — qo'shgan
      // maydonlarimizni o'qishdan oldin tipini aniqlashtiramiz.
      const claims = token as AppTokenClaims;
      session.user.id = claims.id ?? "";
      session.user.phone = claims.phone ?? "";
      session.user.avatar = claims.avatar ?? "";
      return session;
    },
  },
  session: { strategy: "jwt" },
} satisfies NextAuthConfig;
