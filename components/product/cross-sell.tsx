"use client"

import Image from "next/image"
import Link from "next/link"

import RelatedProductAction, { type RelatedProductActionVariant } from "@/components/product/related-product-action"
import { useCart } from "@/contexts/cart-context"
import { formatVnd } from "@/lib/format"
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping"

export interface CrossSellItem {
  productId: string
  slug: string
  name: string
  image: string
  price: number
  defaultVariant: RelatedProductActionVariant
}

/** "Mua kèm": gói nhỏ dễ thêm vào giỏ, kèm gợi ý còn thiếu bao nhiêu để được miễn phí vận chuyển. */
export default function CrossSell({ items, max = 3 }: { items: CrossSellItem[]; max?: number }) {
  const { cart } = useCart()
  if (items.length === 0) return null

  const inCart = new Set(cart.items.map((item) => item.productId))
  const shown = items.filter((item) => !inCart.has(item.productId)).slice(0, max)
  if (shown.length === 0) return null

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - cart.subtotal)
  const hint =
    cart.items.length === 0
      ? `Đơn từ ${formatVnd(FREE_SHIPPING_THRESHOLD)} được miễn phí vận chuyển.`
      : remaining > 0
        ? `Giỏ của bạn còn thiếu ${formatVnd(remaining)} để được miễn phí vận chuyển.`
        : "Giỏ của bạn đã được miễn phí vận chuyển."

  return (
    <section className="mb-12" aria-labelledby="cross-sell-heading">
      <h2 id="cross-sell-heading" className="mb-1 text-2xl font-medium tracking-tight text-green-900">
        Mua kèm
      </h2>
      <p className="mb-5 text-sm text-stone-600" aria-live="polite">
        {hint}
      </p>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((item) => (
          <li key={item.productId} className="flex items-center gap-4 rounded-xl border border-green-200 bg-white p-3">
            <Link href={`/san-pham/${item.slug}`} aria-hidden="true" tabIndex={-1} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-stone-100">
              <Image src={item.image} alt="" fill sizes="80px" className="object-cover" />
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/san-pham/${item.slug}`} className="line-clamp-2 text-sm font-semibold text-stone-900 hover:text-green-800">
                {item.name}
              </Link>
              <p className="mb-2 text-sm font-bold text-green-800">{formatVnd(item.price)}</p>
              <RelatedProductAction
                productId={item.productId}
                slug={item.slug}
                name={item.name}
                image={item.image}
                inStock
                defaultVariant={item.defaultVariant}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
