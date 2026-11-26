import type { Product } from "@/lib/types"

/** Thẻ dữ liệu -> nhãn ngắn hiện trên thẻ sản phẩm. Thứ tự trong mảng là thứ tự ưu tiên. */
const HIGHLIGHT_LABELS: ReadonlyArray<[tag: string, label: string]> = [
  ["dung-thu", "Dùng thử"],
  ["moi-uong-tra", "Cho người mới"],
  ["cold-brew", "Hợp pha lạnh"],
  ["hang-ngay", "Uống mỗi ngày"],
  ["qua-tang", "Làm quà"],
]

/** Tối đa `limit` nhãn vị/dịp từ các thẻ của sản phẩm. */
export function productHighlights(tags: readonly string[] | undefined, limit = 2): string[] {
  if (!tags?.length) return []
  return HIGHLIGHT_LABELS.filter(([tag]) => tags.includes(tag))
    .map(([, label]) => label)
    .slice(0, limit)
}

/** "100g" -> 100; "1 hộp", "default" -> null. */
export function parseGrams(weight: string): number | null {
  const match = /^(\d+(?:[.,]\d+)?)\s*g$/i.exec(weight.trim())
  return match ? Number(match[1].replace(",", ".")) : null
}

/**
 * Giá ước tính cho một lần pha, làm tròn tới trăm đồng. Trả về null khi không tính được
 * (hộp quà, khối lượng không phải gam, chưa có `servingGrams`).
 */
export function pricePerServing(grams: number | null | undefined, servingGrams: number | null | undefined, price: number): number | null {
  if (!grams || !servingGrams || servingGrams <= 0 || !Number.isFinite(price)) return null
  const servings = grams / servingGrams
  if (servings < 1) return null
  return Math.round(price / servings / 100) * 100
}

/** Giá mỗi lần pha của biến thể rẻ nhất (biến thể đang là giá "Từ" trên thẻ). */
export function productPerServing(product: Pick<Product, "weight" | "price" | "servingGrams">): number | null {
  const base = product.weight.find((v) => v.price === product.price) ?? product.weight[0]
  if (!base) return null
  return pricePerServing(parseGrams(base.weight), product.servingGrams, base.price)
}
