"use client";

import { signOut } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { Button, cn } from "@heroui/react";
import { LogOut } from "lucide-react";
import { useHydrated } from "@/hooks/use-app-user";
import { usePathname } from "@/i18n/navigation";
import type { Locale } from "@/types";

const LOCALES: { id: Locale; label: string }[] = [
  { id: "uz", label: "O'zbekcha" },
  { id: "ru", label: "Русский" },
];

export function ProfileSettings() {
  const t = useTranslations("profile");
  const tHeader = useTranslations("header");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useHydrated();

  const themes = [
    { id: "light", label: tHeader("themeLight") },
    { id: "dark", label: tHeader("themeDark") },
  ];

  return (
    <div className="max-w-md space-y-6">
      <section>
        <h2 className="mb-2.5 text-sm font-semibold">{t("settingsLanguage")}</h2>
        <div className="flex gap-2">
          {LOCALES.map((item) => (
            // Haqiqiy havola — sababi `LangSwitch` da izohlangan
            <a
              key={item.id}
              href={`/${item.id}${pathname === "/" ? "" : pathname}`}
              hrefLang={item.id}
              className={cn(
                "rounded-lg border px-4 py-2 text-sm transition-colors",
                locale === item.id
                  ? "border-accent bg-accent-soft text-accent-soft-foreground font-medium"
                  : "border-border hover:border-accent",
              )}
            >
              {item.label}
            </a>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-2.5 text-sm font-semibold">{t("settingsTheme")}</h2>
        <div className="flex gap-2">
          {themes.map((item) => (
            <OptionButton
              key={item.id}
              isActive={hydrated && resolvedTheme === item.id}
              onPress={() => setTheme(item.id)}
            >
              {item.label}
            </OptionButton>
          ))}
        </div>
      </section>

      <section className="border-separator border-t pt-6">
        <Button variant="danger-soft" onPress={() => signOut({ callbackUrl: "/" })}>
          <LogOut className="size-4" />
          {t("logout")}
        </Button>
      </section>
    </div>
  );
}

function OptionButton({
  isActive,
  isDisabled,
  onPress,
  children,
}: {
  isActive: boolean;
  isDisabled?: boolean;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onPress}
      className={cn(
        "rounded-lg border px-4 py-2 text-sm transition-colors disabled:opacity-50",
        isActive
          ? "border-accent bg-accent-soft text-accent-soft-foreground font-medium"
          : "border-border hover:border-accent",
      )}
    >
      {children}
    </button>
  );
}
