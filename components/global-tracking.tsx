"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

import { track } from "@/lib/analytics"
import { captureAttributionFromUrl } from "@/lib/attribution"

/**
 * Đo các lần bấm gọi hotline (`tel:`) ở mọi nơi trên site bằng một listener duy nhất, để không
 * phải gắn onClick vào từng link, đồng thời ghi nhận tham số UTM khi khách truy cập.
 * Nút chat có sự kiện riêng (`chat_click`, xem ChatLink).
 */
export default function GlobalTracking() {
  const pathname = usePathname()

  useEffect(() => {
    captureAttributionFromUrl()
  }, [pathname])

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null
      const anchor = target?.closest?.("a[href^='tel:']")
      if (anchor) track("phone_click", { location: window.location.pathname })
    }
    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [])

  return null
}
