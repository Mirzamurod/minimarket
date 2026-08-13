"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@heroui/react";
import { FileText } from "lucide-react";

/**
 * Hujjat sahifalarining oldindan ko'rish galereyasi.
 *
 * Rasm kesilmasligi kerak (`object-contain`) — bu slayd yoki sahifaning to'liq
 * ko'rinishi, cheti kesilsa matn yo'qoladi. Ramka nisbati fayl turiga qarab
 * tanlanadi: taqdimot yotiq, matnli hujjat tik. Qolgan bo'sh joy esa xira
 * qilingan o'sha rasmning o'zi bilan to'ldiriladi — letterbox tasodifiy
 * bo'shliqqa emas, ataylab qilingan fonga o'xshaydi.
 *
 * Thumbnail'lar ham **aynan shu nisbatda**: kvadrat bo'lganda rasm boshqa
 * joydan kesilib, asosiy rasmga o'xshamay qolardi.
 *
 * Ba'zi mahsulotlarda rasm umuman bo'lmaydi — u holda o'rniga belgi.
 */

/** Matnli formatlar tik ko'rinadi, qolganlari yotiq */
const PORTRAIT_TYPES = [".docx", ".doc", ".pdf"];

export function ProductGallery({
  images,
  alt,
  fileType,
}: {
  images: string[];
  alt: string;
  fileType: string | null;
}) {
  const [active, setActive] = useState(0);

  const frame = PORTRAIT_TYPES.includes(fileType ?? "")
    ? "aspect-[3/4] sm:aspect-[4/5]"
    : "aspect-[16/9]";

  if (images.length === 0) {
    return (
      <div
        className={cn(
          "border-border bg-surface-secondary text-muted flex items-center justify-center rounded-xl border",
          frame,
        )}
      >
        <FileText className="size-12" aria-hidden />
      </div>
    );
  }

  return (
    /*
     * `sm:items-start` — faqat qator rejimida. Flex'ning standart `stretch`
     * qiymati asosiy rasm konteynerini yon ustun balandligiga cho'zib, uning
     * aspect-ratio'sini buzardi. Mobil (`flex-col-reverse`) rejimida esa
     * cho'zilish aynan kerak: rasm to'liq kenglikni egallashi lozim.
     */
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-start">
      {/* Thumbnaillar. Ko'p sahifali hujjatlarda ular uzun ro'yxat bo'ladi —
          shuning uchun o'z konteyneri ichida skroll qiladi. */}
      {images.length > 1 ? (
        <div className="flex gap-2 overflow-auto sm:max-h-[420px] sm:flex-col">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`${alt} — ${index + 1}`}
              aria-current={active === index}
              className={cn(
                "gallery-thumb bg-surface-secondary relative w-16 shrink-0 overflow-hidden rounded-lg border",
                frame,
                active === index
                  ? "border-accent"
                  : "border-border hover:border-muted",
              )}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="64px"
                className="object-cover object-top"
              />
            </button>
          ))}
        </div>
      ) : null}

      <div
        className={cn(
          "border-border bg-surface-secondary relative w-full flex-1 overflow-hidden rounded-xl border",
          frame,
        )}
      >
        {/*
          Xira fon — asosiy rasmning o'zi, kattalashtirilib blurlangan.
          Rasm nisbati ramka nisbatiga to'liq mos kelmaganda qoladigan bo'sh
          joyni to'ldiradi.
        */}
        <Image
          src={images[active]}
          alt=""
          aria-hidden
          fill
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="scale-[1.15] object-cover blur-xl brightness-[0.55]"
        />

        <Image
          src={images[active]}
          alt={alt}
          fill
          sizes="(max-width: 1024px) 100vw, 45vw"
          priority
          className="relative z-10 object-contain"
        />
      </div>
    </div>
  );
}
