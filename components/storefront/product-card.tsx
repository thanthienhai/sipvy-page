import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import { Star } from "lucide-react"

import { ProductListLink } from "@/components/product/product-list-navigation"
import RelatedProductAction, { type RelatedProductActionVariant } from "@/components/product/related-product-action"
import PriceDisplay from "@/components/storefront/price-display"
import StatusBadge, { stockStatus } from "@/components/storefront/status-badge"
import { discountPercent, formatVnd } from "@/lib/format"
import { cn } from "@/lib/utils"

/** Minimal shape shared by storefront products, Prisma rows and combos. */
export interface ProductCardData {
  productId?: string
  /** Chỉ đặt khi sản phẩm có đúng một biến thể bán được; null = khách chọn quy cách ở trang chi tiết. */
  quickAddVariant?: RelatedProductActionVariant | null
  name: string
  slug: string
  /** Image URL; a placeholder is used when missing. */
  image?: string | null
  /** Ảnh nhỏ cho giỏ hàng khi thêm nhanh; trống thì dùng image. */
  thumbnail?: string | null
  price: number
  originalPrice?: number | null
  categoryName?: string | null
  description?: string | null
  inStock?: boolean
  /** Remaining units (products) or sets (combos); enables the "low stock" state. */
  stockQuantity?: number | null
  featured?: boolean
  /** True when variants have different prices, so the card shows "Từ <price>". */
  priceFrom?: boolean
  /** Nhãn vị/dịp ngắn ("Cho người mới", "Hợp pha lạnh"), tối đa vài nhãn. */
  highlights?: string[]
  /** Giá ước tính cho một lần pha (₫); hiện thành "~9.600₫/lần pha". */
  perServing?: number | null
}

interface ProductCardProps {
  item: ProductCardData
  /** "product" links to /san-pham/<slug>, "combo" to /combo/<slug>. */
  variant?: "product" | "combo"
  tone?: "green" | "amber"
  /** `sizes` hint matching the grid the card is placed in. */
  sizes?: string
  priority?: boolean
  showStock?: boolean
  /** Thay nhãn tình trạng mặc định (ví dụ nhãn "Nhận đặt trước"). Chỉ hiện khi showStock bật. */
  stockBadge?: ReactNode
  /** Overrides the default detail URL (e.g. to append a `returnTo` query). */
  href?: string
  /** Saves the catalog scroll position before navigating (client link; the card itself stays a server component). */
  trackListNavigation?: boolean
  /** Optional footer slot (e.g. a price note), rendered below the card link. */
  footer?: ReactNode
  /** Tắt nhãn "Nổi bật" ở khu vực mà mọi thẻ đều nổi bật (tránh lặp nhãn). */
  showFeaturedBadge?: boolean
  className?: string
}

const PRODUCT_SIZES = "(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
const COMBO_SIZES = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"

/**
 * Server component: one product/combo card used by home, campaign landings and
 * the combo grid. Image + text form one link; the quick-add button sits outside
 * that link (no nested interactive content).
 */
export default function ProductCard({
  item,
  variant = "product",
  tone = "green",
  sizes,
  priority = false,
  showStock = true,
  stockBadge,
  footer,
  href: hrefOverride,
  trackListNavigation = false,
  showFeaturedBadge = true,
  className,
}: ProductCardProps) {
  const isCombo = variant === "combo"
  const href = hrefOverride ?? (isCombo ? `/combo/${item.slug}` : `/san-pham/${item.slug}`)
  const percent = discountPercent(item.originalPrice, item.price)
  const stockKey = stockStatus(item.inStock ?? true, item.stockQuantity)
  const stockLabel =
    isCombo && stockKey !== "OUT_OF_STOCK" && typeof item.stockQuantity === "number"
      ? `Còn hàng (${item.stockQuantity} bộ)`
      : undefined
  const amber = tone === "amber"

  const linkProps = {
    href,
    prefetch: false,
    className:
      "flex flex-1 flex-col rounded-t-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-700",
  }
  const cardBody = (
    <>
        <div className={cn("relative w-full overflow-hidden bg-stone-100", isCombo ? "aspect-[4/3]" : "aspect-square")}>
          <Image
            src={item.image || "/placeholder.svg"}
            alt={item.name}
            fill
            sizes={sizes ?? (isCombo ? COMBO_SIZES : PRODUCT_SIZES)}
            priority={priority}
            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          {percent > 0 ? (
            <span aria-hidden="true" className="absolute left-3 top-3 rounded-md bg-red-700 px-2 py-0.5 text-xs font-semibold text-white">
              -{percent}%
            </span>
          ) : (
            showFeaturedBadge && item.featured && (
              <span className="absolute left-3 top-3 inline-flex items-center gap-0.5 rounded-md bg-amber-700 px-2 py-0.5 text-xs font-semibold text-white">
                <Star className="h-3 w-3 fill-white" aria-hidden="true" /> Nổi bật
              </span>
            )
          )}
        </div>
        <div className="flex flex-1 flex-col p-3 md:p-4">
          {item.categoryName && (
            <p className={cn("mb-1 line-clamp-1 text-xs font-semibold uppercase tracking-wide", amber ? "text-amber-800" : "text-green-800")}>
              {item.categoryName}
            </p>
          )}
          <h3
            className={cn(
              "mb-1 line-clamp-2 text-sm font-semibold text-stone-900 transition-colors md:text-base",
              amber ? "group-hover:text-amber-800" : "group-hover:text-green-800",
            )}
          >
            {item.name}
          </h3>
          {item.description && <p className="mb-2 line-clamp-2 text-sm text-stone-600">{item.description}</p>}
          {item.highlights && item.highlights.length > 0 && (
            <ul className="mb-2 flex flex-wrap gap-1" aria-label="Phù hợp với">
              {item.highlights.map((label) => (
                <li
                  key={label}
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-xs font-medium",
                    amber ? "border-amber-200 bg-amber-50 text-amber-900" : "border-green-200 bg-green-50 text-green-900",
                  )}
                >
                  {label}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-auto space-y-2 pt-2">
            <PriceDisplay price={item.price} originalPrice={item.originalPrice} from={item.priceFrom} tone={tone} />
            {item.perServing ? (
              <p className="text-xs text-stone-600">
                <span aria-hidden="true">≈</span>
                <span className="sr-only">Khoảng</span> {formatVnd(item.perServing)} mỗi lần pha
              </p>
            ) : null}
            {showStock && (stockBadge ?? <StatusBadge kind="stock" status={stockKey} label={stockLabel} />)}
          </div>
        </div>
    </>
  )

  const showAction = !isCombo && Boolean(item.productId)
  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md",
        amber ? "hover:border-amber-700" : "hover:border-green-700",
        className,
      )}
    >
      {trackListNavigation ? (
        <ProductListLink {...linkProps}>{cardBody}</ProductListLink>
      ) : (
        <Link {...linkProps}>{cardBody}</Link>
      )}
      {showAction && (
        <div className="px-3 pb-3 md:px-4 md:pb-4">
          <RelatedProductAction
            productId={item.productId!}
            slug={item.slug}
            name={item.name}
            image={item.thumbnail || item.image || "/placeholder.svg"}
            inStock={item.inStock ?? true}
            defaultVariant={item.quickAddVariant ?? null}
            chooseLabel="Chọn khối lượng"
            source="product_card"
            className="h-10 w-full"
          />
        </div>
      )}
      {footer && <div className="px-3 pb-3 md:px-4 md:pb-4">{footer}</div>}
    </article>
  )
}
