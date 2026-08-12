import { z } from "zod";

/**
 * Telefon raqami: foydalanuvchi "+998 90 123 45 67" ko'rinishida kiritadi,
 * tekshirishdan oldin faqat raqamlar qoldiriladi.
 */
export const signInSchema = z.object({
  phone: z
    .string()
    .transform((value) => value.replace(/\D/g, ""))
    .refine((digits) => digits.length === 12 && digits.startsWith("998"), {
      message: "Telefon raqamini to'liq kiriting",
    }),
  password: z.string().min(6, "Parol kamida 6 ta belgidan iborat bo'lishi kerak"),
});

export type SignInValues = z.input<typeof signInSchema>;

/**
 * Forma uchun alohida sxema: transformsiz, shunda react-hook-form'ning kirish
 * va chiqish tiplari bir xil bo'ladi va maydon qiymati maska bilan
 * ("+998 90 123 45 67") ko'rinishida qoladi.
 */
export const signInFormSchema = z.object({
  phone: z
    .string()
    .refine((value) => onlyDigits(value).length === 12, {
      message: "Telefon raqamini to'liq kiriting",
    }),
  password: z.string().min(6, "Parol kamida 6 ta belgidan iborat bo'lishi kerak"),
});

export type SignInFormValues = z.infer<typeof signInFormSchema>;

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

/**
 * Kiritilayotgan raqamga maska qo'yish: "+998 90 123 45 67".
 * Foydalanuvchi qanday yozishidan qat'i nazar 998 prefiksi saqlanadi.
 */
export function maskPhone(value: string): string {
  let digits = onlyDigits(value).slice(0, 12);
  if (!digits.startsWith("998")) {
    digits = ("998" + digits).slice(0, 12);
  }

  const rest = digits.slice(3);
  const parts = [
    rest.slice(0, 2),
    rest.slice(2, 5),
    rest.slice(5, 7),
    rest.slice(7, 9),
  ].filter(Boolean);

  return `+998${parts.length ? " " + parts.join(" ") : ""}`;
}
