"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { Button, Spinner, cn } from "@heroui/react";
import { AlertCircle, Store } from "lucide-react";
import { Container } from "@/components/common/container";
import {
  maskPhone,
  onlyDigits,
  signInFormSchema,
  type SignInFormValues,
} from "@/lib/validation";

/** Sinov uchun mock foydalanuvchilar (README'da ham keltirilgan) */
const DEMO_USERS = [
  { phone: "+998 90 123 45 67", password: "123456", name: "Mirzamurod" },
  { phone: "+998 93 987 65 43", password: "654321", name: "Dilnoza" },
];

/**
 * `callbackUrl` manzil satridan keladi, ya'ni unga ishonib bo'lmaydi:
 * faqat shu saytdagi nisbiy yo'lga ruxsat beramiz. `//host` ko'rinishi ham
 * rad etiladi — u boshqa saytga olib chiqadigan yo'naltirish bo'lardi.
 */
function safeCallbackUrl(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/profile";
  }
  return value;
}

function SignInForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));

  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: { phone: "+998 ", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);

    const result = await signIn("credentials", {
      phone: onlyDigits(values.phone),
      password: values.password,
      redirect: false,
    });

    if (result?.error) {
      setFormError(t("invalidCredentials"));
      return;
    }

    /*
     * Ataylab to'liq navigatsiya, `router.push` emas.
     *
     * Foydalanuvchi bu yerga odatda himoyalangan sahifadan yo'naltirilib
     * keladi (masalan `/profile`). O'sha muvaffaqiyatsiz urinishning javobini
     * Next'ning Router Cache'i saqlab qoladi — u login sahifasiga yo'naltirish
     * edi. Login'dan keyin `router.push('/profile')` o'sha keshdan o'qib,
     * foydalanuvchini yana login sahifasiga qaytarardi.
     *
     * To'liq navigatsiya keshni ham chetlab o'tadi, yangi sessiya cookie'si
     * bilan serverdan toza javob ham oladi (header'dagi avatar, savat va
     * sevimlilar sonlari darhol to'g'ri chiqadi).
     */
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- yuqoridagi izohga qarang: bu yerda Router Cache'ni chetlab o'tish shart
    window.location.assign(`/${locale}${callbackUrl}`);
  });

  const fillDemo = (user: (typeof DEMO_USERS)[number]) => {
    setValue("phone", user.phone, { shouldValidate: true });
    setValue("password", user.password, { shouldValidate: true });
    setFormError(null);
  };

  return (
    <Container className="flex justify-center py-10 md:py-16">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="bg-accent text-accent-foreground mb-3 flex size-11 items-center justify-center rounded-xl">
            <Store className="size-5" />
          </span>
          <h1 className="text-2xl font-semibold">{t("signInTitle")}</h1>
          <p className="text-muted mt-1 text-sm">{t("signInSubtitle")}</p>
        </div>

        <form
          onSubmit={onSubmit}
          className="border-border bg-surface space-y-4 rounded-xl border p-5"
          noValidate
        >
          <Field label={t("phone")} error={errors.phone?.message}>
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+998 90 123 45 67"
              className={inputClass(Boolean(errors.phone))}
              {...register("phone", {
                onChange: (event) => {
                  event.target.value = maskPhone(event.target.value);
                },
              })}
            />
          </Field>

          <Field label={t("password")} error={errors.password?.message}>
            <input
              type="password"
              autoComplete="current-password"
              placeholder="••••••"
              className={inputClass(Boolean(errors.password))}
              {...register("password")}
            />
          </Field>

          {formError ? (
            <p className="text-danger flex items-center gap-2 text-sm">
              <AlertCircle className="size-4 shrink-0" />
              {formError}
            </p>
          ) : null}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isDisabled={isSubmitting}
          >
            {isSubmitting ? <Spinner size="sm" /> : null}
            {t("submit")}
          </Button>
        </form>

        {/* Sinov ma'lumotlari — reviewer darhol kira olishi uchun */}
        <div className="border-border bg-surface-secondary mt-4 rounded-xl border p-4">
          <p className="text-sm font-medium">{t("demoTitle")}</p>
          <p className="text-muted mt-0.5 text-xs">{t("demoHint")}</p>
          <div className="mt-3 space-y-2">
            {DEMO_USERS.map((user) => (
              <button
                key={user.phone}
                type="button"
                onClick={() => fillDemo(user)}
                className="border-border bg-surface hover:border-accent flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-xs transition-colors"
              >
                <span className="font-medium">{user.phone}</span>
                <span className="text-muted">{user.password}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Container>
  );
}

function inputClass(hasError: boolean) {
  return cn(
    "w-full rounded-lg border bg-field px-3 py-2.5 text-field-foreground",
    "placeholder:text-field-placeholder focus:outline-none transition-colors",
    hasError ? "border-danger" : "border-border focus:border-accent",
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {error ? <span className="text-danger mt-1 block text-xs">{error}</span> : null}
    </label>
  );
}

export default function SignInPage() {
  // `useSearchParams` Suspense chegarasini talab qiladi
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  );
}
