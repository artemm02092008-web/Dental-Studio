// components/ServiceMedia.tsx
"use client";

import { useState } from "react";
import { Icon } from "./Icon";
import type { ServiceIcon } from "@/data/services";

/**
 * Картинка услуги с безопасным плейсхолдером.
 * Пока файл не загружен (или не найден) — показывает градиент с иконкой,
 * битой иконки браузера и alt-текста не видно.
 */
export function ServiceMedia({
  src,
  alt,
  icon,
  className,
  mediaClassName = "dir-media",
  fallbackSize = 72,
}: {
  src: string;
  alt: string;
  icon: ServiceIcon;
  className?: string;
  mediaClassName?: string;
  fallbackSize?: number;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={mediaClassName}>
      {failed ? null : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          className={className}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
      {failed ? (
        <span className="dir-media__fallback" aria-hidden="true">
          <Icon name={icon} size={fallbackSize} />
        </span>
      ) : null}
    </div>
  );
}
