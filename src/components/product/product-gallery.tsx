"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@heroui/react";
import { FileText } from "lucide-react";

/**
 * Hujjat sahifalarining oldindan ko'rish galereyasi.
 *
 * Rasm kesilmasligi kerak (`object-contain`) — poster bu slayd yoki
 * sahifaning ko'rinishi, cheti kesilsa matn yo'qoladi. Ramka nisbati esa
 * fayl turiga qarab tanlanadi: taqdimot yotiq (16:9), matnli hujjat esa
 * tik (A4 ga yaqin). Aks holda ularning biri kichrayib, atrofi bo'sh
 * qolardi.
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
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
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
                "gallery-thumb bg-surface-secondary relative size-16 shrink-0 overflow-hidden rounded-lg border",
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
          "border-border bg-surface-secondary relative flex-1 overflow-hidden rounded-xl border",
          frame,
        )}
      >
        <Image
          src={images[active]}
          alt={alt}
          fill
          sizes="(max-width: 1024px) 100vw, 45vw"
          priority
          className="object-contain"
        />
      </div>
    </div>
  );
}
