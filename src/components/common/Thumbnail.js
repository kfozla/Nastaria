"use client";

import Image from "next/image";
import { useState } from "react";
import { getMediaUrl } from "@/utils/mediaUrl";

export default function Thumbnail({
  src,
  alt,
  children,
  contain = false,
  referrerPolicy,
}) {
  const [failed, setFailed] = useState(null);
  const url = getMediaUrl(src);
  if (!url || url === failed) return children;
  return (
    <Image
      key={url}
      unoptimized
      src={url}
      width={96}
      height={96}
      alt={alt}
      referrerPolicy={referrerPolicy}
      loading="lazy"
      className={
        "h-full w-full " + (contain ? "object-contain p-2" : "object-cover")
      }
      onError={() => setFailed(url)}
    />
  );
}
