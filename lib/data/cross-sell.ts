import { getProducts, getProductThumbnail } from "@/lib/data/products"
import type { CrossSellItem } from "@/components/product/cross-sell"

/** Gói dùng thử (mỗi gói đúng một biến thể bán được) để gợi ý mua kèm / thêm cho đủ miễn phí vận chuyển. */
export function getCrossSellItems(excludeSlug?: string, limit = 8, options: { extraSlugs?: string[]; sortByPriceDesc?: boolean } = {}): CrossSellItem[] {
  const extra = options.extraSlugs ?? []
  const items = getProducts()
    .filter((p) => p.slug !== excludeSlug && (p.category.slug === "dung-thu" || extra.includes(p.slug)) && p.inStock)
    .flatMap((p): CrossSellItem[] => {
      const sellable = (p.variants || p.weight).filter((v) => v.status === "ACTIVE" && v.inStock && v.stockQuantity > 0)
      if (sellable.length !== 1) return []
      const [v] = sellable
      return [
        {
          productId: p.id,
          slug: p.slug,
          name: p.name,
          // Mua kèm chỉ hiện ảnh 80px: dùng thumbnail tối giản của combo, fallback ảnh chính.
          image: getProductThumbnail(p),
          price: v.price,
          defaultVariant: { id: v.id, sku: v.sku, boxType: v.boxType, weight: v.weight, price: v.price, stockQuantity: v.stockQuantity },
        },
      ]
    })
  // Giỏ hàng: món giá cao đứng trước để khách dễ gom đủ mức miễn phí vận chuyển bằng ít món hơn.
  if (options.sortByPriceDesc) items.sort((a, b) => b.price - a.price)
  return items.slice(0, limit)
}
