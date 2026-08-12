import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { locale as localeParam } from "next/root-params";
import { routing } from "@/i18n/routing";

/**
 * Har bir so'rov uchun til va tarjimalar.
 *
 * Til `app/[locale]` segmentidan olinadi. Next 16 da bu qiymat
 * `next/root-params` orqali prop uzatmasdan o'qiladi — next-intl'ning eski
 * `requestLocale` parametri deprecated.
 */
export default getRequestConfig(async () => {
  const requested = await localeParam();
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  };
});
