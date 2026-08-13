import "server-only";

import usersJson from "@/mock/users.json";
import type { User } from "@/types";

/**
 * Foydalanuvchilar — yagona qolgan mock manba.
 *
 * Soff API'da ro'yxatdan o'tish va kirish `POST /auth/register/` →
 * SMS kod → `POST /auth/verify/` orqali ketadi. Loyiha faqat GET
 * so'rovlar bilan ishlagani uchun tizimga kirish demo holicha qoladi;
 * kontent esa to'liq real API'dan keladi.
 */

const users = usersJson as (User & { password: string })[];

/** Parolni tashqariga chiqarmaslik uchun — faqat kerakli maydonlar */
function toPublicUser(user: User & { password: string }): User {
  return {
    id: user.id,
    phone: user.phone,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
  };
}

/** Telefon + parol tekshiruvi. Faqat `auth.ts` dan chaqiriladi. */
export function verifyCredentials(phone: string, password: string): User | null {
  const digits = phone.replace(/\D/g, "");
  const user = users.find(
    (u) => u.phone.replace(/\D/g, "") === digits && u.password === password,
  );
  return user ? toPublicUser(user) : null;
}

export function getUser(id: string): User | undefined {
  const user = users.find((u) => u.id === id);
  return user ? toPublicUser(user) : undefined;
}
