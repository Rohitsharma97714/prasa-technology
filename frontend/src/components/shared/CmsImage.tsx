import Image from "next/image";
import type { ContentMedia } from "@/types/content";

// Use only public, same-origin media paths built by the content mapper.
// Avoid Next image-cache copies of images that may later become private.
export function CmsImage({ image, className = "" }: { image: ContentMedia; className?: string }) {
  return (
    <Image
      src={image.url}
      alt={image.alt}
      width={960}
      height={540}
      unoptimized
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
