"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { formatVnd } from "@/lib/format"
import { parseGrams, pricePerServing } from "@/lib/product-labels"
import { useRouter } from "next/navigation"
import { Banknote, Minus, Phone, Plus, RefreshCw, Share2, ShoppingCart, Truck, Zap } from "lucide-react"

import { useCart } from "@/contexts/cart-context"
import { Product } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import ChatLink from "@/components/storefront/chat-link"
import { useToast } from "@/hooks/use-toast"
import { track } from "@/lib/analytics"
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT_FEE } from "@/lib/shipping"
import { SITE_CONTACT } from "@/lib/site-config"

/** "100g", hoặc "100g · hộp quà" khi loại hộp khác mặc định "standard" (mã kỹ thuật không hiện cho khách). */
function variantLabel(variant: { weight: string; boxType?: string | null }) {
  return variant.boxType && variant.boxType !== "standard" ? `${variant.weight} · ${variant.boxType}` : variant.weight
}

/** Số còn lại chỉ hiện khi sắp hết; còn nhiều thì chỉ nói "Còn hàng". */
const LOW_STOCK_NOTICE = 10

interface ProductPurchaseControlsProps {
  product: Product
}

export default function ProductPurchaseControls({ product }: ProductPurchaseControlsProps) {
  const { addToCart } = useCart()
  const { toast } = useToast()
  const router = useRouter()
  const variants = product.variants || product.weight
  const firstAvailableWeight = variants.find((variant) => variant.status === "ACTIVE" && variant.inStock && variant.stockQuantity > 0) || variants[0]
  const [selectedWeightId, setSelectedWeightId] = useState(firstAvailableWeight?.id || "")
  const [quantityInput, setQuantityInput] = useState("1")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isSharePending, setIsSharePending] = useState(false)
  const [hasSeenPurchaseCta, setHasSeenPurchaseCta] = useState(false)
  const [showMobilePurchaseBar, setShowMobilePurchaseBar] = useState(false)
  const purchaseButtonRef = useRef<HTMLButtonElement>(null)

  const selectedWeight = useMemo(
    () => variants.find((variant) => variant.id === selectedWeightId),
    [variants, selectedWeightId]
  )
  const stockQuantity = Math.max(0, selectedWeight?.stockQuantity ?? 0)
  const isInStock = Boolean(selectedWeight && selectedWeight.status === "ACTIVE" && selectedWeight.inStock && stockQuantity > 0)
  const price = selectedWeight?.price ?? product.price
  const originalPrice =
    selectedWeight?.originalPrice && selectedWeight.originalPrice > selectedWeight.price ? selectedWeight.originalPrice : undefined
  const discountPercent = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0
  const perServing = pricePerServing(parseGrams(selectedWeight?.weight ?? ""), product.servingGrams, price)
  // Ảnh lưu vào giỏ là thumbnail nhỏ (combo tối giản); gallery/chi tiết vẫn dùng ảnh chính.
  const image = product.thumbnail || product.images.find((item) => item.isPrimary)?.url || product.images[0]?.url || "/placeholder.svg"

  useEffect(() => {
    const target = purchaseButtonRef.current
    if (!target || typeof IntersectionObserver === "undefined") return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasSeenPurchaseCta(true)
          setShowMobilePurchaseBar(false)
        } else if (hasSeenPurchaseCta) {
          setShowMobilePurchaseBar(true)
        }
      },
      { threshold: 0.1 },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [hasSeenPurchaseCta])

  const handleAddToCart = (): boolean => {
    setError(null)
    setSuccess(false)

    const quantity = Number(quantityInput)
    if (!Number.isInteger(quantity) || quantity < 1) {
      setError("Số lượng phải là số nguyên lớn hơn 0.")
      return false
    }
    if (!isInStock) {
      setError("Biến thể này hiện đã hết hàng.")
      return false
    }
    if (!selectedWeight) {
      setError("Vui lòng chọn biến thể sản phẩm.")
      return false
    }
    if (quantity > stockQuantity) {
      setError(`Sản phẩm chỉ còn ${stockQuantity} sản phẩm.`)
      return false
    }

    addToCart({
      productId: product.id,
      variantId: selectedWeight.id,
      sku: selectedWeight.sku,
      boxType: selectedWeight.boxType,
      slug: product.slug,
      name: product.name,
      image,
      price,
      weight: selectedWeight.weight,
      stockQuantity,
      quantity,
    })
    setSuccess(true)
    track("add_to_cart", {
      product: product.slug,
      variant: selectedWeight.weight,
      quantity,
      value: price * quantity,
      source: "product_page",
    })
    return true
  }

  const handleBuyNow = () => {
    if (handleAddToCart()) {
      track("buy_now", { product: product.slug, value: price })
      router.push("/gio-hang")
    }
  }

  // Auto-clear the inline mobile-bar feedback so it does not linger over the page.
  useEffect(() => {
    if (!success) return
    const timer = window.setTimeout(() => setSuccess(false), 4000)
    return () => window.clearTimeout(timer)
  }, [success])

  const handleShare = async () => {
    if (isSharePending) return
    setIsSharePending(true)
    // Canonical product URL: never leak ?returnTo=... or other transient query params.
    const base = (process.env.NEXT_PUBLIC_APP_URL || window.location.origin).replace(/\/$/, "")
    const url = `${base}/san-pham/${product.slug}`
    const shareData = {
      title: product.name,
      text: product.shortDescription || `Khám phá ${product.name} tại SIPVY`,
      url,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
        toast({ title: "Đã chia sẻ sản phẩm" })
      } else {
        await navigator.clipboard.writeText(url)
        toast({ title: "Đã sao chép liên kết", description: "Bạn có thể dán liên kết để chia sẻ sản phẩm." })
      }
    } catch (shareError) {
      if (shareError instanceof DOMException && shareError.name === "AbortError") return

      try {
        await navigator.clipboard.writeText(url)
        toast({ title: "Đã sao chép liên kết", description: "Trình duyệt không hỗ trợ chia sẻ trực tiếp." })
      } catch {
        toast({ title: "Không thể chia sẻ", description: "Hãy sao chép đường dẫn trên thanh địa chỉ.", variant: "destructive" })
      }
    } finally {
      setIsSharePending(false)
    }
  }

  const message = error ? (
    <p className="text-red-600">{error}</p>
  ) : success ? (
    <div className="flex items-center gap-2 text-green-700">
      <Badge variant="secondary" className="bg-green-100 text-green-800">Đã thêm</Badge>
      Sản phẩm đã được thêm vào giỏ hàng.
    </div>
  ) : null

  return (
    <>
      {/* Price follows the selected variant (shared state with the purchase controls). */}
      <div className="space-y-2" data-testid="product-price">
        <div className="flex flex-wrap items-center gap-x-3">
          <span className="text-3xl font-bold text-green-800">{formatVnd(price)}</span>
          {originalPrice && (
            <span className="text-lg text-gray-500 line-through">{formatVnd(originalPrice)}</span>
          )}
        </div>
        {originalPrice && discountPercent > 0 && <Badge variant="destructive">Tiết kiệm {discountPercent}%</Badge>}
        {perServing ? (
          <p className="text-sm text-stone-600">
            Khoảng {formatVnd(perServing)} mỗi lần pha (ước tính {product.servingGrams}g trà mỗi lần)
          </p>
        ) : null}
      </div>

      {variants.length > 1 ? (
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-green-900">Chọn khối lượng:</legend>
          <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-3">
            {variants.map((weight) => {
              const disabled = weight.status !== "ACTIVE" || !weight.inStock || weight.stockQuantity < 1
              const grams = parseGrams(weight.weight)
              const per100 = grams ? Math.round(weight.price / grams * 100 / 1000) * 1000 : null
              const checked = selectedWeightId === weight.id
              return (
                <label
                  key={weight.id}
                  className={`relative flex min-h-[4.25rem] cursor-pointer flex-col justify-center rounded-xl border p-3 text-sm transition-colors focus-within:ring-2 focus-within:ring-green-700 focus-within:ring-offset-2 ${
                    checked ? "border-green-700 bg-green-50" : "border-stone-300 bg-white hover:border-green-600"
                  } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
                >
                  <input
                    type="radio"
                    name="product-weight"
                    value={weight.id}
                    checked={checked}
                    disabled={disabled}
                    onChange={() => {
                      setSelectedWeightId(weight.id)
                      setError(null)
                      setSuccess(false)
                    }}
                    className="sr-only"
                  />
                  <span className="font-semibold text-stone-900">{variantLabel(weight)}</span>
                  <span className="text-green-800">{formatVnd(weight.price)}</span>
                  <span className="min-h-4 text-xs text-stone-600">{per100 ? `≈ ${formatVnd(per100)}/100g` : "\u00a0"}</span>
                  {disabled ? <span className="text-xs text-red-700">Hết hàng</span> : null}
                </label>
              )
            })}
          </div>
        </fieldset>
      ) : variants.length === 1 ? (
        <p className="text-sm text-stone-700">
          <span className="font-medium text-green-900">Quy cách:</span> {variantLabel(variants[0])}
        </p>
      ) : null}

      <div className="space-y-2">
        <label htmlFor="product-quantity" className="text-sm font-medium text-green-900">Số lượng:</label>
        <div className="flex w-fit items-stretch overflow-hidden rounded-lg border border-stone-300">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-11 w-11 rounded-none"
            disabled={!isInStock || !(Number(quantityInput) > 1)}
            aria-label="Giảm số lượng"
            onClick={() => {
              const next = Math.max(1, (Number.parseInt(quantityInput, 10) || 1) - 1)
              setQuantityInput(String(next))
              setError(null)
              setSuccess(false)
            }}
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Input
            id="product-quantity"
            type="number"
            inputMode="numeric"
            min={1}
            max={Math.max(1, stockQuantity)}
            value={quantityInput}
            onChange={(event) => {
              setQuantityInput(event.target.value)
              setError(null)
              setSuccess(false)
            }}
            className="h-11 w-16 rounded-none border-0 text-center focus-visible:ring-inset"
            disabled={!isInStock}
            aria-describedby="product-purchase-message"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-11 w-11 rounded-none"
            disabled={!isInStock || Number(quantityInput) >= stockQuantity}
            aria-label="Tăng số lượng"
            onClick={() => {
              const next = Math.min(Math.max(1, stockQuantity), (Number.parseInt(quantityInput, 10) || 0) + 1)
              setQuantityInput(String(next))
              setError(null)
              setSuccess(false)
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div aria-hidden="true" className={`w-3 h-3 rounded-full ${isInStock ? "bg-green-500" : "bg-red-500"}`} />
        <span className={`text-sm ${isInStock ? "text-green-700" : "text-red-700"}`}>
          {isInStock ? (stockQuantity < LOW_STOCK_NOTICE ? `Còn hàng (chỉ còn ${stockQuantity})` : "Còn hàng") : "Hết hàng"}
        </span>
      </div>

      <div className="space-y-3">
        <Button
          ref={purchaseButtonRef}
          type="button"
          className="w-full bg-green-800 hover:bg-green-900 text-white h-12"
          disabled={!isInStock}
          onClick={handleAddToCart}
        >
          <ShoppingCart className="mr-2 h-5 w-5" aria-hidden="true" />
          {isInStock ? "Thêm vào giỏ hàng" : "Hết hàng"}
        </Button>
        {isInStock && (
          <Button
            type="button"
            variant="outline"
            className="h-12 w-full border-green-800 text-green-900 hover:bg-green-50"
            onClick={handleBuyNow}
          >
            <Zap className="mr-2 h-5 w-5" aria-hidden="true" />
            Mua ngay
          </Button>
        )}
        <ul className="space-y-1.5 rounded-xl border border-green-100 bg-green-50/60 p-3 text-sm text-stone-700" aria-label="Cam kết khi đặt hàng">
          <li className="flex items-center gap-2">
            <Banknote className="h-4 w-4 shrink-0 text-green-800" aria-hidden="true" /> Thanh toán khi nhận hàng (COD) hoặc chuyển khoản khi SIPVY xác nhận đơn
          </li>
          <li className="flex items-center gap-2">
            <Truck className="h-4 w-4 shrink-0 text-green-800" aria-hidden="true" /> Giao toàn quốc 2–5 ngày làm việc · Phí giao {formatVnd(SHIPPING_FLAT_FEE)}, miễn phí từ {formatVnd(FREE_SHIPPING_THRESHOLD)}
          </li>
          <li className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 shrink-0 text-green-800" aria-hidden="true" /> Đổi trả 7 ngày nếu lỗi, hư hỏng do vận chuyển hoặc giao sai
          </li>
          <li className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-green-800" aria-hidden="true" /> Cần tư vấn? Gọi{" "}
            <a href={SITE_CONTACT.hotlineHref} className="font-semibold text-green-900 underline-offset-2 hover:underline">
              {SITE_CONTACT.hotline}
            </a>{" "}
            ({SITE_CONTACT.supportHours})
          </li>
        </ul>
        <div className="flex gap-2">
          <ChatLink location="product_page" className="flex-1" message={`Mình muốn hỏi về: ${product.name}${selectedWeight ? ` (${variantLabel(selectedWeight)})` : ""}`}>
            Hỏi nhanh
          </ChatLink>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={handleShare}
            disabled={isSharePending}
            aria-label="Chia sẻ sản phẩm"
          >
            <Share2 className="mr-2 h-4 w-4" aria-hidden="true" />
            Chia sẻ
          </Button>
        </div>
      </div>

      {/* While the sticky mobile bar is showing, its own live region announces the result instead. */}
      <div
        id="product-purchase-message"
        aria-live={showMobilePurchaseBar ? "off" : "polite"}
        className="min-h-5 text-sm"
      >
        {message}
      </div>

      {showMobilePurchaseBar && (
        <div className="storefront-bottom-bar storefront-bottom-bar--purchase fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(28,25,23,0.12)] backdrop-blur md:hidden">
          <div
            role="status"
            aria-live="polite"
            className="mx-auto mb-2 max-w-2xl text-sm empty:hidden"
            data-testid="purchase-bar-message"
          >
            {message}
          </div>
          <div className="mx-auto flex max-w-2xl items-center gap-3 pb-[env(safe-area-inset-bottom)]">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-stone-600">
                {selectedWeight ? variantLabel(selectedWeight) : "Sản phẩm"}
              </p>
              <p className="text-base font-semibold text-green-800">{formatVnd(price)}</p>
            </div>
            <Button
              type="button"
              className="h-11 shrink-0 bg-green-800 px-4 text-white hover:bg-green-900"
              disabled={!isInStock}
              onClick={handleAddToCart}
                >
              <ShoppingCart className="mr-2 h-4 w-4" aria-hidden="true" />
              {isInStock ? "Thêm vào giỏ" : "Hết hàng"}
            </Button>
          </div>
        </div>
      )}
    </>
  )
}
