"use client";

import { Link } from "@/i18n/navigation";
import { signOut, useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Avatar, Button, Popover, Separator, buttonVariants } from "@heroui/react";
import { Heart, LogOut, Package, User } from "lucide-react";
import { formatPhone } from "@/lib/format";

export function UserMenu() {
  const t = useTranslations("header");
  const tProfile = useTranslations("profile");
  const { data: session, status } = useSession();

  if (status !== "authenticated") {
    // HeroUI Button — <button>, shuning uchun navigatsiya uchun Next Link'ga
    // tugma uslublarini `buttonVariants` orqali beramiz.
    return (
      <Link
        href="/auth/signin"
        className={buttonVariants({ variant: "primary", size: "sm" })}
      >
        <User className="size-[18px]" />
        <span className="hidden sm:inline">{t("login")}</span>
      </Link>
    );
  }

  const user = session.user;

  return (
    <Popover.Root>
      <Button isIconOnly variant="ghost" size="sm" aria-label={t("profile")}>
        <Avatar className="size-7">
          <Avatar.Image src={user.avatar} alt="" />
          <Avatar.Fallback>{user.name?.[0] ?? "U"}</Avatar.Fallback>
        </Avatar>
      </Button>

      <Popover.Content placement="bottom end" className="w-64">
        <Popover.Dialog className="p-2">
          <div className="px-2 py-1.5">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="text-muted truncate text-xs">
              {formatPhone(user.phone)}
            </p>
          </div>

          <Separator className="my-1.5" />

          <nav className="grid gap-0.5">
            <MenuLink href="/profile" icon={<User className="size-4" />}>
              {t("profile")}
            </MenuLink>
            <MenuLink href="/profile?tab=orders" icon={<Package className="size-4" />}>
              {tProfile("tabOrders")}
            </MenuLink>
            <MenuLink href="/wishlist" icon={<Heart className="size-4" />}>
              {t("wishlist")}
            </MenuLink>
          </nav>

          <Separator className="my-1.5" />

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-danger hover:bg-danger-soft flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm transition-colors"
          >
            <LogOut className="size-4" />
            {t("logout")}
          </button>
        </Popover.Dialog>
      </Popover.Content>
    </Popover.Root>
  );
}

function MenuLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="hover:bg-surface-secondary flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm transition-colors"
    >
      {icon}
      {children}
    </Link>
  );
}
