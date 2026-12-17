import raw from "@/data/products.json"
import type { Product, ProductCategory } from "@/lib/types"
import type { ProductCardData } from "@/components/storefront/product-card"
import { productHighlights, productPerServing } from "@/lib/product-labels"

const data = raw as unknown as { categories: ProductCategory[]; products: Product[]; redirects?: Record<string, string | null> }

export const getProducts = (): Product[] => data.products
/** Slug cũ đã ẩn -> slug sản phẩm thay thế (null = về trang danh mục). */
export const getRedirects = (): Record<string, string | null> => data.redirects ?? {}
export const getCategories = (): ProductCategory[] => data.categories
export const getProductBySlug = (slug: string): Product | null => data.products.find((p) => p.slug === slug) ?? null
export const getFeaturedProducts = (limit = 4): Product[] => data.products.filter((p) => p.featured).slice(0, limit)

/** Ảnh cho ngữ cảnh nhỏ (giỏ hàng, Mua kèm, gợi ý nhỏ): thumbnail combo nếu có, không thì ảnh chính. */
export function getProductThumbnail(product: Product): string {
  return product.thumbnail ?? product.images?.[0]?.url ?? "/placeholder.svg"
}

export function getRelatedProducts(slug: string, limit = 4): Product[] {
  const current = getProductBySlug(slug)
  if (!current) return []
  return data.products
    .filter((p) => p.slug !== slug && p.category.slug === current.category.slug)
    .slice(0, limit)
}

/** Dữ liệu thẻ sản phẩm (trang chủ, các trang chiến dịch). */
export function toProductCardData(product: Product): ProductCardData {
  const maxVariantPrice = product.weight.reduce((max, v) => Math.max(max, v.price), product.price)
  const sellable = (product.variants ?? product.weight).filter(
    (v) => v.status === "ACTIVE" && v.inStock && v.stockQuantity > 0,
  )
  const only = sellable.length === 1 ? sellable[0] : null
  return {
    productId: product.id,
    quickAddVariant: only
      ? { id: only.id, sku: only.sku, boxType: only.boxType, weight: only.weight, price: only.price, stockQuantity: only.stockQuantity }
      : null,
    name: product.name,
    slug: product.slug,
    image: product.images?.[0]?.url,
    thumbnail: getProductThumbnail(product),
    price: product.price,
    originalPrice: product.originalPrice,
    categoryName: product.category?.name,
    inStock: product.inStock,
    stockQuantity: product.stockQuantity,
    featured: product.featured,
    priceFrom: maxVariantPrice > product.price,
    highlights: productHighlights(product.tags),
    perServing: productPerServing(product),
  }
}

/** Thẻ sản phẩm theo điều kiện, KHÔNG rơi về sản phẩm nổi bật khi không có kết quả. */
export function getProductCardsBy(match: (p: Product) => boolean, take = 8): ProductCardData[] {
  return data.products.filter(match).slice(0, take).map(toProductCardData)
}

/** Sản phẩm cho trang chiến dịch: lọc theo `match`, thiếu thì lấy nổi bật. */
export function getLandingProductCards(match: (p: Product) => boolean, take = 8, fallbackTake = 6): ProductCardData[] {
  let rows = data.products.filter(match).slice(0, take)
  if (rows.length === 0) rows = data.products.filter((p) => p.featured).slice(0, fallbackTake)
  return rows.map(toProductCardData)
}
