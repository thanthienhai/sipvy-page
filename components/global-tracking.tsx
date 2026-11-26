"use client"

import { useEffect } from "react"

import { track } from "@/lib/analytics"

/**
 * Đo các lần bấm gọi hotline (`tel:`) ở mọi nơi trên site bằng một listener duy nhất, để không
 * phải gắn onClick vào từng link. Nút chat có sự kiện riêng (`chat_click`, xem ChatLink).
 */
export default function GlobalTracking() {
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
