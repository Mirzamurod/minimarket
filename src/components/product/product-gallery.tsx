"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@heroui/react";

export function ProductGallery({
  images,
  alt,
}: {
  images: string[];
  alt: string;
}) {
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {/* Thumbnaillar */}
      <div className="flex gap-2 sm:flex-col">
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
            <Image src={image} alt="" fill sizes="64px" className="object-cover" />
          </button>
        ))}
      </div>

      <div className="border-border bg-surface-secondary relative aspect-square flex-1 overflow-hidden rounded-xl border">
        <Image
          src={images[active]}
          alt={alt}
          fill
          sizes="(max-width: 1024px) 100vw, 45vw"
          priority
          className="object-cover"
        />
      </div>
    </div>
  );
}
