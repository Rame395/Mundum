"use client";

import Image from "next/image";
import { normalizeImageSrc } from "@/lib/image-src";

function isOptimizableNextSrc(src: string): boolean {
  return (
    src.startsWith("/") ||
    src.startsWith("https://lh3.googleusercontent.com/")
  );
}

export function SafeImage({
  src,
  alt,
  fill = false,
  width,
  height,
  sizes,
  priority = false,
  className = "",
  onError,
}: {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
  onError?: () => void;
}) {
  const resolvedSrc = normalizeImageSrc(src);

  if (isOptimizableNextSrc(resolvedSrc)) {
    const isUploaded = resolvedSrc.startsWith("/api/uploads/");
    if (fill) {
      return (
        <Image
          src={resolvedSrc}
          alt={alt}
          fill
          sizes={sizes ?? "100vw"}
          priority={priority}
          unoptimized={isUploaded}
          onError={onError}
          className={className}
        />
      );
    }
    return (
      <Image
        src={resolvedSrc}
        alt={alt}
        width={width ?? 800}
        height={height ?? 600}
        sizes={sizes}
        priority={priority}
        unoptimized={isUploaded}
        onError={onError}
        className={className}
      />
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={resolvedSrc}
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={onError}
      className={
        fill ? `absolute inset-0 h-full w-full ${className}` : className
      }
    />
  );
}
