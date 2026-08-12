import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { redirect } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { cn } from "@heroui/react";
import { Container } from "@/components/common/container";
import { ProfileOrders } from "@/components/profile/profile-orders";
import { ProfileSettings } from "@/components/profile/profile-settings";
import { WishlistGrid } from "@/components/wishlist/wishlist-grid";
import { auth } from "@/auth";
import { getOrders } from "@/lib/mock-db";
import { formatPhone } from "@/lib/format";

export const metadata: Metadata = {
  title: "Profil",
};

const TABS = ["info", "orders", "wishlist", "settings"] as const;
type Tab = (typeof TABS)[number];

const TAB_LABEL_KEY: Record<Tab, string> = {
  info: "tabInfo",
  orders: "tabOrders",
  wishlist: "tabWishlist",
  settings: "tabSettings",
};

export default async function ProfilePage({
  params: routeParams,
  searchParams,
}: PageProps<"/[locale]/profile">) {
  const session = await auth();

  // `proxy.ts` ham himoyalaydi, bu — ikkinchi qatlam (bu yerda sessiya
  // ma'lumotining o'zi kerak). Yo'naltirish til prefiksini saqlaydi.
  if (!session?.user) {
    const { locale } = await routeParams;
    redirect({ href: "/auth/signin?callbackUrl=/profile", locale });
    return null;
  }

  const params = await searchParams;
  const requested = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  const tab: Tab = TABS.includes(requested as Tab) ? (requested as Tab) : "info";

  const t = await getTranslations("profile");
  const orders = getOrders(session.user.id);
  const user = session.user;

  return (
    <Container className="py-6">
      {/* Foydalanuvchi kartasi */}
      <div className="border-border bg-surface flex items-center gap-4 rounded-xl border p-4">
        <Image
          src={user.avatar}
          alt=""
          width={56}
          height={56}
          className="size-14 rounded-full"
        />
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold">{user.name}</h1>
          <p className="text-muted text-sm">{formatPhone(user.phone)}</p>
        </div>
      </div>

      {/* Tablar — URL orqali, shunda havolani ulashish mumkin */}
      {/* Mobilda tablar konteyner chekkasigacha suriladi — oxirgisi
          padding ostida qolib ketmasin */}
      <nav className="border-border -mx-4 mt-6 flex gap-1 overflow-x-auto border-b px-4 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
        {TABS.map((item) => (
          <Link
            key={item}
            href={`/profile?tab=${item}`}
            scroll={false}
            className={cn(
              "-mb-px shrink-0 border-b-2 px-3 py-2.5 text-sm transition-colors",
              tab === item
                ? "border-accent text-accent font-medium"
                : "text-muted hover:text-foreground border-transparent",
            )}
          >
            {t(TAB_LABEL_KEY[item])}
          </Link>
        ))}
      </nav>

      <div className="mt-6">
        {tab === "info" ? (
          <dl className="border-border bg-surface divide-separator max-w-md divide-y rounded-xl border px-4">
            <InfoRow label={t("name")} value={user.name ?? "—"} />
            <InfoRow label={t("phone")} value={formatPhone(user.phone)} />
            <InfoRow label={t("email")} value={user.email ?? "—"} />
          </dl>
        ) : null}

        {tab === "orders" ? (
          <Suspense>
            <ProfileOrders serverOrders={orders} />
          </Suspense>
        ) : null}

        {tab === "wishlist" ? <WishlistGrid /> : null}

        {tab === "settings" ? <ProfileSettings /> : null}
      </div>
    </Container>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <dt className="text-muted text-sm">{label}</dt>
      <dd className="text-right text-sm font-medium">{value}</dd>
    </div>
  );
}
