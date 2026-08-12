import { createNavigation } from "next-intl/navigation";
import { routing } from "@/i18n/routing";

/**
 * Tilni hisobga oladigan navigatsiya.
 *
 * Butun loyihada `next/link` va `next/navigation` o'rniga shu eksportlar
 * ishlatiladi: ular havolalarga joriy til prefiksini o'zi qo'shadi
 * (`/catalog` → `/uz/catalog`), `usePathname` esa prefiksni olib tashlab
 * qaytaradi.
 */
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
