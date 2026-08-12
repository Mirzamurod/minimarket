"use client";

import { useTranslations } from "next-intl";
import { Button } from "@heroui/react";
import { AlertTriangle } from "lucide-react";
import { Container } from "@/components/common/container";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("common");

  return (
    <Container className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <div className="bg-danger-soft text-danger flex size-16 items-center justify-center rounded-full">
        <AlertTriangle className="size-7" aria-hidden />
      </div>
      <div>
        <h1 className="text-2xl font-semibold">{t("somethingWrong")}</h1>
        <p className="text-muted mt-1.5 max-w-md text-sm">{error.message}</p>
      </div>
      <Button variant="primary" onPress={reset}>
        {t("retry")}
      </Button>
    </Container>
  );
}
