import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  images: {
    // Rasmlar ikki manbadan keladi: asosiy fayllar (poster, hujjat
    // sahifalari, avatarlar) CloudFront'dan, standart o'rinbosar rasmlar esa
    // to'g'ridan-to'g'ri API hostidan (`/static/last_image.png`).
    remotePatterns: [
      { protocol: "https", hostname: "d2co7bxjtnp5o.cloudfront.net" },
      { protocol: "https", hostname: "api.soff.uz" },
    ],
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withNextIntl(nextConfig);
