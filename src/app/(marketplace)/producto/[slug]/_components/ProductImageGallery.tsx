"use client";

import { useState } from "react";
import Image from "next/image";
import { ViewTransition } from "react";

import { listingImageTransition } from "@/lib/view-transitions";
import { cn } from "@/lib/cn";

type ProductImageGalleryProps = {
  listingId: string;
  title: string;
  images: string[];
};

export function ProductImageGallery({
  listingId,
  title,
  images,
}: ProductImageGalleryProps) {
  const [selected, setSelected] = useState(0);
  const safeImages = images.length > 0 ? images : ["/next.svg"];
  const activeIndex = Math.min(selected, safeImages.length - 1);
  const activeSrc = safeImages[activeIndex]!;

  return (
    <div className="flex flex-col gap-3">
      <ViewTransition name={listingImageTransition(listingId)} share="morph">
        <div className="relative aspect-[4/3] overflow-hidden bg-sc-bg-elevated">
          <Image
            src={activeSrc}
            alt={title}
            fill
            className="object-contain"
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
      </ViewTransition>

      {safeImages.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto pb-1">
          {safeImages.map((src, index) => (
            <li key={`${src}-${index}`} className="shrink-0">
              <button
                type="button"
                onClick={() => setSelected(index)}
                className={cn(
                  "relative size-16 cursor-pointer overflow-hidden rounded-md border-2 transition-colors",
                  index === activeIndex
                    ? "border-sc-yellow"
                    : "border-transparent opacity-70 hover:opacity-100",
                )}
                aria-label={`Ver imagen ${index + 1} de ${safeImages.length}`}
                aria-current={index === activeIndex ? "true" : undefined}
              >
                <Image src={src} alt="" fill className="object-cover" sizes="64px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
