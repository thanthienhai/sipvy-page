import Image from "next/image"

import { cn } from "@/lib/utils"
import { teaImage, TEA_META, type TeaId } from "@/lib/data/tea-visuals"

interface TeaLeafProps {
  id: TeaId
  /** Which picture of this tea to use (wraps); lets neighbouring cards differ. */
  variant?: number
  /** Rendered pixel size of the longest edge (also the `sizes` hint). */
  size?: number
  /** Decorative by default: the text next to it already names the tea. */
  decorative?: boolean
  priority?: boolean
  className?: string
}

/**
 * A background-free tea-leaf picture (`public/tea`). It keeps its natural aspect ratio
 * inside a `size` x `size` box, so it can sit on any tinted panel.
 */
export default function TeaLeaf({ id, variant = 0, size = 96, decorative = true, priority = false, className }: TeaLeafProps) {
  const image = teaImage(id, variant)
  if (!image) return null
  const scale = size / Math.max(image.width, image.height)
  return (
    <Image
      src={image.src}
      alt={decorative ? "" : image.alt || TEA_META[id].name}
      aria-hidden={decorative ? true : undefined}
      width={Math.max(1, Math.round(image.width * scale))}
      height={Math.max(1, Math.round(image.height * scale))}
      sizes={`${size}px`}
      priority={priority}
      className={cn("select-none object-contain drop-shadow-[0_6px_10px_rgba(20,83,45,0.18)]", className)}
      draggable={false}
    />
  )
}
