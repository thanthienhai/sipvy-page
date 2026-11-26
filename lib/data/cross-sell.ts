import { getProducts } from "@/lib/data/products"
import type { CrossSellItem } from "@/components/product/cross-sell"

/** Gói dùng thử (mỗi gói đúng một biến thể bán được) để gợi ý mua kèm / thêm cho đủ miễn phí vận chuyển. */
export function getCrossSellItems(excludeSlug?: string, limit = 8): CrossSellItem[] {
  return getProducts()
    .filter((p) => p.slug !== excludeSlug && p.category.slug === "dung-thu" && p.inStock)
    .flatMap((p): CrossSellItem[] => {
      const sellable = (p.variants || p.weight).filter((v) => v.status === "ACTIVE" && v.inStock && v.stockQuantity > 0)
      if (sellable.length !== 1) return []
      const [v] = sellable
      return [
        {
          productId: p.id,
          slug: p.slug,
          name: p.name,
          image: p.images[0]?.url ?? "/placeholder.svg",
          price: v.price,
          defaultVariant: { id: v.id, sku: v.sku, boxType: v.boxType, weight: v.weight, price: v.price, stockQuantity: v.stockQuantity },
        },
      ]
    })
    .slice(0, limit)
}
