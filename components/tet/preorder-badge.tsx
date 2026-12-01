"use client"

import { useEffect, useState } from "react"
import { Clock } from "lucide-react"

import StatusBadge, { stockStatus } from "@/components/storefront/status-badge"

/** Hộp quà Tết bắt đầu giao từ mốc này (giờ Việt Nam). Trước mốc: "Nhận đặt trước"; từ mốc: "Còn hàng" như bình thường. */
export const GIFT_SHIPPING_START = "2026-12-15T00:00:00+07:00"
const START_MS = Date.parse(GIFT_SHIPPING_START)

interface PreorderBadgeProps {
  inStock?: boolean
  stockQuantity?: number | null
}

/**
 * Nhãn tình trạng cho hộp quà Tết. Kiểm tra ngày ở trình duyệt để nhãn tự đổi sau 15/12/2026
 * mà không cần build lại (site xuất tĩnh). Lần render đầu luôn là "đặt trước" để khớp HTML tĩnh.
 */
export default function PreorderBadge({ inStock = true, stockQuantity }: PreorderBadgeProps) {
  const [started, setStarted] = useState(false)
  useEffect(() => {
    setStarted(Date.now() >= START_MS)
  }, [])

  const key = stockStatus(inStock, stockQuantity)
  if (started || key === "OUT_OF_STOCK") return <StatusBadge kind="stock" status={key} />

  return (
    <span className="inline-flex items-start gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-900">
      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Nhận đặt trước — bắt đầu giao từ 15/12/2026</span>
    </span>
  )
}
