"use client"

import { useEffect, useState } from "react"
import { MessageCircle } from "lucide-react"
import { usePathname } from "next/navigation"

import { getChatChannel } from "@/components/storefront/chat-link"
import { track } from "@/lib/analytics"

/**
 * Nút chat nổi ở góc dưới bên trái. Chỉ hiện sau khi khách cuộn qua khoảng nửa màn hình đầu để không
 * che hero; ẩn khi chưa cấu hình kênh nào và ở trang Liên hệ (đã có đủ kênh).
 */
export default function FloatingChat() {
  const pathname = usePathname()
  const channel = getChatChannel()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight * 0.6)
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  if (!channel || pathname?.startsWith("/lien-he")) return null

  const label = channel.name === "zalo" ? "Nhắn Zalo với SIPVY" : "Nhắn Messenger với SIPVY"
  return (
    <a
      href={channel.href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("chat_click", { channel: channel.name, location: "floating" })}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`floating-chat fixed flex h-12 items-center gap-2 rounded-full bg-green-800 px-4 text-sm font-medium text-white shadow-lg transition-opacity duration-300 hover:bg-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">Nhắn SIPVY</span>
      <span className="sr-only sm:hidden">{label}</span>
      <span className="sr-only"> (mở tab mới)</span>
    </a>
  )
}
