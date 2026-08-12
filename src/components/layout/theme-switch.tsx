"use client";

import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { Button } from "@heroui/react";
import { Moon, Sun } from "lucide-react";
import { useHydrated } from "@/hooks/use-app-user";

export function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations("header");
  const hydrated = useHydrated();

  // Server'da qaysi tema tanlangani noma'lum — hydration mos kelishi uchun
  // ikonka faqat client'da chiziladi, joyi esa oldindan band qilinadi.
  const isDark = hydrated && resolvedTheme === "dark";

  return (
    <Button
      isIconOnly
      variant="ghost"
      size="sm"
      aria-label={isDark ? t("themeLight") : t("themeDark")}
      onPress={() => setTheme(isDark ? "light" : "dark")}
    >
      {hydrated ? (
        isDark ? (
          <Sun className="size-[18px]" />
        ) : (
          <Moon className="size-[18px]" />
        )
      ) : (
        <span className="size-[18px]" />
      )}
    </Button>
  );
}
