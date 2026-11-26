import { BASE_PATH } from "@/lib/config"
import responsive from "@/lib/responsive-images.json"

// Xuất tĩnh không có máy chủ tối ưu ảnh nên ta tự chuẩn bị bản nhiều kích cỡ trước:
//  - ảnh có trong lib/responsive-images.json (xem scripts/make-responsive-images.py) -> bản WebP gần cỡ cần nhất;
//  - banner trang chủ có sẵn 3 cỡ (768/1200/1600);
//  - ảnh khác giữ nguyên (+ basePath); ảnh Unsplash thì xin đúng kích thước qua tham số của họ.
const RESPONSIVE = responsive as Record<string, number[]>
const BANNER = /^\/banner\/banner_tra-(?:768|1200|1600)\.webp$/
const BANNER_WIDTHS = [768, 1200, 1600]

/** Cỡ nhỏ nhất đủ rộng; nếu không có thì cỡ lớn nhất. */
function pickWidth(available: number[], wanted: number): number {
  const sorted = [...available].sort((a, b) => a - b)
  return sorted.find((w) => w >= wanted) ?? sorted[sorted.length - 1]
}

export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (/^https?:\/\//.test(src)) {
    if (src.includes("images.unsplash.com")) {
      const sep = src.includes("?") ? "&" : "?"
      return `${src}${sep}auto=format&fit=crop&w=${width}&q=${quality || 75}`
    }
    return src
  }

  if (BANNER.test(src)) return `${BASE_PATH}/banner/banner_tra-${pickWidth(BANNER_WIDTHS, width)}.webp`

  const widths = RESPONSIVE[src]
  if (widths?.length) {
    const stem = src.replace(/^\//, "").replace(/\.[^.]+$/, "")
    return `${BASE_PATH}/_r/${stem}-${pickWidth(widths, width)}.webp`
  }
  return `${BASE_PATH}${src}`
}
