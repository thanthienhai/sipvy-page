"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Gift, Loader2, Send } from "lucide-react"

import ChatLink, { getChatChannel } from "@/components/storefront/chat-link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useCart } from "@/contexts/cart-context"
import { useToast } from "@/hooks/use-toast"
import { track } from "@/lib/analytics"
import { readAttribution } from "@/lib/attribution"
import { formatVnd } from "@/lib/format"
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping"
import { SITE_CONTACT } from "@/lib/site-config"
import { submitForm } from "@/lib/submit-form"

// 0 + 9–10 số, hoặc +84 + 9–10 số (không có số 0 thừa sau +84). Dấu cách, chấm, gạch, ngoặc được bỏ trước khi kiểm.
const PHONE_PATTERN = /^(0\d{9,10}|\+84[1-9]\d{8,9})$/
const cleanPhone = (value: string) => value.replace(/[\s.\-()]/g, "")
const fieldClass = "h-11 rounded-xl border-stone-300 bg-white text-[15px]"
const GIFT_MESSAGE_MAX = 200
const REFERRAL_CODE_MAX = 50

const HEARD_FROM_OPTIONS = [
  { value: "", label: "-- Chọn nguồn (tuỳ chọn) --" },
  { value: "tiktok", label: "TikTok" },
  { value: "facebook", label: "Facebook / Instagram" },
  { value: "google", label: "Tìm kiếm Google" },
  { value: "friend", label: "Bạn bè / Người quen giới thiệu" },
  { value: "koc", label: "KOC / Video review" },
  { value: "returning", label: "Đã từng mua tại SIPVY" },
  { value: "other", label: "Khác" },
] as const

const PAYMENTS = [
  { value: "cod", label: "Thanh toán khi nhận hàng (COD)" },
  { value: "bank", label: "Chuyển khoản — SIPVY gửi thông tin tài khoản khi xác nhận đơn" },
] as const

/** Ảnh chụp đơn vừa gửi, dùng cho màn hình thành công (giỏ hàng đã được xoá sau khi gửi). */
export interface OrderResult {
  reference: string
  payment: (typeof PAYMENTS)[number]["value"]
  isGift: boolean
  items: { name: string; weight: string; quantity: number; lineTotal: number }[]
  totals: { subtotal: number; shipping: number; total: number }
}

/** Thông báo sau khi gửi đơn. Nằm ngoài OrderForm vì giỏ hàng trống sẽ gỡ form khỏi trang. */
export function OrderSuccess({ result }: { result: OrderResult }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  // Form dài nằm ngay trên: đưa người dùng tới thông báo (và mã đơn) khi gửi xong, kể cả bàn phím/đọc màn hình.
  useEffect(() => {
    headingRef.current?.focus()
    headingRef.current?.scrollIntoView({ block: "center" })
  }, [])

  return (
    <Card className="border-green-200 bg-green-50/60">
      <CardContent className="flex flex-col items-center p-6 text-center md:p-8">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h2 ref={headingRef} tabIndex={-1} className="mb-2 text-xl font-semibold text-stone-950 focus:outline-none" role="status">
          Đã gửi yêu cầu đặt hàng
        </h2>
        <p className="mb-4 text-sm text-stone-700">
          Mã tham chiếu: <strong>{result.reference}</strong>
        </p>

        <ul className="mb-4 w-full max-w-md divide-y divide-green-100 rounded-xl border border-green-100 bg-white text-left text-sm">
          {result.items.map((item, index) => (
            <li key={`${item.name}-${item.weight}-${index}`} className="flex justify-between gap-3 px-4 py-2.5">
              <span className="text-stone-800">
                {item.name} · {item.weight} × {item.quantity}
              </span>
              <span className="shrink-0 font-medium text-stone-900">{formatVnd(item.lineTotal)}</span>
            </li>
          ))}
          <li className="flex justify-between px-4 py-2.5 text-stone-700">
            <span>Phí giao hàng (dự kiến)</span>
            <span>{result.totals.shipping === 0 ? "Miễn phí" : formatVnd(result.totals.shipping)}</span>
          </li>
          <li className="flex justify-between px-4 py-2.5 font-semibold text-green-800">
            <span>Tổng dự kiến</span>
            <span>{formatVnd(result.totals.total)}</span>
          </li>
        </ul>

        <div className="mb-5 max-w-md space-y-2 text-sm text-stone-700">
          <p>
            SIPVY sẽ gọi hoặc nhắn qua số điện thoại bạn đã cung cấp trong giờ hỗ trợ (thứ 2 – thứ 7: {SITE_CONTACT.supportHours}; Chủ nhật:{" "}
            {SITE_CONTACT.sundayHours}) để xác nhận đơn, phí giao hàng và hình thức thanh toán. Đơn chỉ được tính là chính thức sau khi được xác nhận.
          </p>
          {result.payment === "bank" && (
            <p>Bạn chọn chuyển khoản: SIPVY sẽ gửi thông tin tài khoản khi xác nhận đơn. Vui lòng chưa chuyển tiền trước khi được xác nhận.</p>
          )}
          {result.isGift && <p>Đơn quà: SIPVY sẽ ghi lời nhắn của bạn vào thiệp theo tên người nhận.</p>}
          <p>
            Nếu chưa thấy SIPVY liên hệ, hoặc cần gấp, bạn gọi{" "}
            <a href={SITE_CONTACT.hotlineHref} className="font-medium text-green-800 underline">
              {SITE_CONTACT.hotline}
            </a>
            .
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <ChatLink location="order_success" message={`Mình vừa gửi đơn ${result.reference} trên website SIPVY.`} variant="default" className="bg-green-800 text-white hover:bg-green-900">
            Nhắn SIPVY về đơn này
          </ChatLink>
          <Button asChild variant="outline" className="border-green-200 text-green-800">
            <Link href="/san-pham">Tiếp tục xem sản phẩm</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

/**
 * Tóm tắt giỏ hàng + form đặt hàng. Đơn được gửi tới Google Apps Script (ghi vào Google Sheet);
 * SIPVY gọi/nhắn xác nhận lại với khách rồi mới tính là đơn chính thức. Không thanh toán online.
 */
export default function OrderForm({ onDone }: { onDone: (result: OrderResult) => void }) {
  const { cart, clearCart } = useCart()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [payment, setPayment] = useState<(typeof PAYMENTS)[number]["value"]>("cod")
  const [consent, setConsent] = useState(false)
  const [isGift, setIsGift] = useState(false)
  const [giftMessage, setGiftMessage] = useState("")
  const started = useRef(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (loading) return
    const data = new FormData(e.currentTarget)
    const get = (key: string) => String(data.get(key) || "").trim()
    const phone = cleanPhone(get("phone"))
    const recipientPhone = cleanPhone(get("recipientPhone"))

    if (!get("name") || !get("address")) {
      toast({ title: "Thiếu thông tin", description: "Vui lòng điền họ tên và địa chỉ nhận hàng.", variant: "destructive" })
      return
    }
    if (!PHONE_PATTERN.test(phone)) {
      toast({ title: "Số điện thoại chưa đúng", description: "Ví dụ: 0362023048.", variant: "destructive" })
      return
    }
    if (isGift) {
      if (!get("recipientName")) {
        toast({ title: "Thiếu thông tin quà", description: "Vui lòng điền tên người nhận quà.", variant: "destructive" })
        return
      }
      if (!PHONE_PATTERN.test(recipientPhone)) {
        toast({ title: "Số điện thoại người nhận chưa đúng", description: "Shipper cần số này để giao quà. Ví dụ: 0362023048.", variant: "destructive" })
        return
      }
    }
    if (!consent) {
      toast({
        title: "Chưa đồng ý xử lý dữ liệu",
        description: "Vui lòng tích ô đồng ý để SIPVY xử lý đơn hàng.",
        variant: "destructive",
      })
      return
    }

    const reference = `SV${Date.now().toString(36).toUpperCase()}`
    const items = cart.items.map((item) => ({
      name: item.name,
      sku: item.sku || "",
      weight: item.weight,
      boxType: item.boxType && item.boxType !== "standard" ? item.boxType : "",
      quantity: item.quantity,
      unitPrice: item.price,
      lineTotal: item.price * item.quantity,
    }))
    const totals = { subtotal: cart.subtotal, shipping: cart.shipping, total: cart.total }
    const heardFrom = get("heardFrom")
    const heardFromLabel = HEARD_FROM_OPTIONS.find((opt) => opt.value === heardFrom)?.label || ""
    const referralCode = get("referralCode").slice(0, REFERRAL_CODE_MAX)
    const utm = readAttribution()
    const attribution = {
      ...(heardFrom ? { heardFrom, heardFromLabel } : {}),
      ...(referralCode ? { referralCode } : {}),
      ...(utm || {}),
    }

    setLoading(true)
    try {
      await submitForm("order", {
        reference,
        website: get("website"), // honeypot
        customer: { name: get("name"), phone, email: get("email"), address: get("address"), note: get("note") },
        gift: isGift
          ? {
              isGift: true,
              recipientName: get("recipientName"),
              recipientPhone,
              // Để trống = giao tới địa chỉ nhận hàng ở trên.
              recipientAddress: get("recipientAddress"),
              message: get("giftMessage").slice(0, GIFT_MESSAGE_MAX),
            }
          : { isGift: false },
        payment,
        consent: true,
        items,
        totals,
        attribution,
      })
      track("order_submitted", {
        reference,
        value: totals.total,
        items: items.length,
        payment,
        gift: isGift,
        ...(heardFrom ? { heard_from: heardFrom } : {}),
        ...(referralCode ? { has_referral_code: true } : {}),
        ...(utm?.utm_source ? { utm_source: utm.utm_source } : {}),
        ...(utm?.utm_medium ? { utm_medium: utm.utm_medium } : {}),
        ...(utm?.utm_campaign ? { utm_campaign: utm.utm_campaign } : {}),
      })
      clearCart()
      onDone({
        reference,
        payment,
        isGift,
        items: items.map(({ name, weight, quantity, lineTotal }) => ({ name, weight, quantity, lineTotal })),
        totals,
      })
    } catch (err) {
      toast({
        title: "Chưa gửi được đơn hàng",
        description: err instanceof Error ? err.message : "Vui lòng thử lại hoặc liên hệ hotline.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - cart.subtotal)

  // Tin nhắn mẫu cho khách thích đặt qua chat; được sao chép vào clipboard khi bấm nút chat.
  const chatOrderMessage = [
    "Mình muốn đặt hàng:",
    ...cart.items.map((item) => `- ${item.name} · ${item.weight} × ${item.quantity} = ${formatVnd(item.price * item.quantity)}`),
    `Tổng dự kiến: ${formatVnd(cart.total)}`,
    "Tên / SĐT / Địa chỉ nhận hàng: ",
  ].join("\n")

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-green-900">Đặt hàng</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="mb-5 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-stone-600">Tạm tính</dt>
            <dd className="font-medium text-stone-900">{formatVnd(cart.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-stone-600">Phí giao hàng (dự kiến)</dt>
            <dd className="font-medium text-stone-900">{cart.shipping === 0 ? "Miễn phí" : formatVnd(cart.shipping)}</dd>
          </div>
          <div className="flex justify-between border-t border-stone-200 pt-2 text-base">
            <dt className="font-semibold text-stone-900">Tổng dự kiến</dt>
            <dd className="font-bold text-green-800">{formatVnd(cart.total)}</dd>
          </div>
          {remainingForFreeShip > 0 && (
            <p className="text-xs text-stone-600">Mua thêm {formatVnd(remainingForFreeShip)} để được miễn phí giao hàng.</p>
          )}
        </dl>

        <form
          onSubmit={handleSubmit}
          onFocusCapture={() => {
            if (started.current) return
            started.current = true
            track("begin_order", { items: cart.items.length, value: cart.total })
          }}
          className="space-y-4"
          noValidate
        >
          <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="order-website">Website</label>
            <Input id="order-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="order-name">Họ và tên *</Label>
            <Input id="order-name" name="name" autoComplete="name" required className={fieldClass} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="order-phone">Số điện thoại *</Label>
            <Input id="order-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required className={fieldClass} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="order-email">Email (không bắt buộc)</Label>
            <Input id="order-email" name="email" type="email" autoComplete="email" className={fieldClass} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="order-address">Địa chỉ nhận hàng *</Label>
            <Textarea
              id="order-address"
              name="address"
              rows={2}
              autoComplete="street-address"
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
              required
              className="rounded-xl border-stone-300 bg-white text-[15px]"
            />
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
            <label className="flex cursor-pointer items-start gap-2 text-sm font-medium text-stone-900">
              <input
                type="checkbox"
                checked={isGift}
                onChange={(e) => setIsGift(e.target.checked)}
                className="mt-1 accent-green-700"
              />
              <span className="flex items-center gap-1.5">
                <Gift className="h-4 w-4 text-amber-800" aria-hidden="true" /> Đây là quà tặng
              </span>
            </label>
            {isGift && (
              <div className="mt-3 space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="order-recipient-name">Tên người nhận *</Label>
                  <Input id="order-recipient-name" name="recipientName" autoComplete="off" className={fieldClass} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="order-recipient-phone">Số điện thoại người nhận *</Label>
                  <Input id="order-recipient-phone" name="recipientPhone" type="tel" inputMode="tel" autoComplete="off" className={fieldClass} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="order-recipient-address">Địa chỉ người nhận (nếu khác địa chỉ bên trên)</Label>
                  <Textarea
                    id="order-recipient-address"
                    name="recipientAddress"
                    rows={2}
                    autoComplete="off"
                    placeholder="Để trống nếu giao tới địa chỉ nhận hàng ở trên"
                    className="rounded-xl border-stone-300 bg-white text-[15px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="order-gift-message">Lời nhắn trên thiệp</Label>
                  <Textarea
                    id="order-gift-message"
                    name="giftMessage"
                    rows={3}
                    maxLength={GIFT_MESSAGE_MAX}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Ví dụ: Chúc bạn một năm mới nhiều niềm vui!"
                    className="rounded-xl border-stone-300 bg-white text-[15px]"
                  />
                  <p className="text-xs text-stone-600">
                    {giftMessage.length}/{GIFT_MESSAGE_MAX} ký tự. SIPVY ghi lời nhắn vào thiệp đi kèm hộp quà. Mỗi đơn giao tới một địa chỉ.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="order-note">Ghi chú</Label>
            <Textarea id="order-note" name="note" rows={2} className="rounded-xl border-stone-300 bg-white text-[15px]" />
          </div>

          <div className="grid gap-3 rounded-xl border border-stone-200 bg-stone-50/60 p-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="order-heard-from">Bạn biết SIPVY qua đâu? (không bắt buộc)</Label>
              <select
                id="order-heard-from"
                name="heardFrom"
                defaultValue=""
                className="h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-[15px] text-stone-900 focus:outline-none focus:ring-2 focus:ring-green-700"
              >
                {HEARD_FROM_OPTIONS.map((opt) => (
                  <option key={opt.value || "empty"} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="order-referral-code">Mã giới thiệu / tên KOC (nếu có)</Label>
              <Input
                id="order-referral-code"
                name="referralCode"
                maxLength={REFERRAL_CODE_MAX}
                autoComplete="off"
                placeholder="Ví dụ: SV-LINH"
                className={fieldClass}
              />
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-stone-800">Hình thức thanh toán</legend>
            <div className="space-y-2">
              {PAYMENTS.map((p) => (
                <label key={p.value} className="flex cursor-pointer items-start gap-2 text-sm text-stone-700">
                  <input
                    type="radio"
                    name="payment"
                    value={p.value}
                    checked={payment === p.value}
                    onChange={() => setPayment(p.value)}
                    className="mt-1 accent-green-700"
                  />
                  {p.label}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="flex cursor-pointer items-start gap-2 text-sm text-stone-700">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 accent-green-700"
            />
            <span>
              Tôi đồng ý để SIPVY thu thập và sử dụng họ tên, số điện thoại, địa chỉ để xử lý đơn hàng này, theo{" "}
              <Link href="/chinh-sach-bao-mat" className="text-green-800 underline">
                Chính sách bảo mật
              </Link>
              .
            </span>
          </label>

          <Button type="submit" disabled={loading} className="h-12 w-full rounded-xl bg-green-800 text-white hover:bg-green-900">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> Đang gửi...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" aria-hidden="true" /> Đặt hàng · SIPVY gọi xác nhận
              </>
            )}
          </Button>
          <p className="text-xs leading-5 text-stone-600">
            Đây là yêu cầu đặt hàng, chưa phải thanh toán. SIPVY sẽ liên hệ xác nhận trước khi giao hàng.
          </p>

          {getChatChannel() && (
          <div className="border-t border-stone-200 pt-4">
            <p className="mb-2 text-sm text-stone-700">Quen đặt qua chat? Gửi giỏ hàng cho SIPVY:</p>
            <ChatLink location="cart" message={chatOrderMessage} className="w-full">
              Gửi giỏ hàng qua chat
            </ChatLink>
          </div>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
