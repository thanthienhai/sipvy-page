"use client"

import type { ReactNode } from "react"
import { MessageCircle } from "lucide-react"

import { Button, type ButtonProps } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { track } from "@/lib/analytics"
import { SITE_CHANNELS } from "@/lib/site-config"

/** Kênh nhắn tin đang dùng: Zalo nếu có, nếu không thì Messenger; null nếu chưa có kênh nào. */
export function getChatChannel(): { name: "zalo" | "messenger"; href: string } | null {
  if (SITE_CHANNELS.zaloHref) return { name: "zalo", href: SITE_CHANNELS.zaloHref }
  if (SITE_CHANNELS.messengerHref) return { name: "messenger", href: SITE_CHANNELS.messengerHref }
  return null
}

interface ChatLinkProps extends Pick<ButtonProps, "variant" | "size" | "className"> {
  children?: ReactNode
  /** Vị trí đặt nút, dùng để đo ("product_page", "cart", ...). */
  location: string
  /**
   * Nội dung tin nhắn mẫu. Messenger/Zalo không cho điền sẵn tin nhắn qua link, nên nội dung được
   * sao chép vào clipboard để khách dán vào khung chat.
   */
  message?: string
}

/** Nút mở chat Zalo/Messenger. Không hiện gì nếu chưa cấu hình kênh nào (xem lib/site-config.ts). */
export default function ChatLink({ children, location, message, variant = "outline", size, className }: ChatLinkProps) {
  const { toast } = useToast()
  const channel = getChatChannel()
  if (!channel) return null

  const onClick = async () => {
    track("chat_click", { channel: channel.name, location, with_message: Boolean(message) })
    if (!message) return
    try {
      await navigator.clipboard.writeText(message)
      toast({ title: "Đã sao chép nội dung", description: "Dán vào khung chat để gửi cho SIPVY." })
    } catch {
      // Không sao chép được thì vẫn mở chat; khách tự gõ nội dung.
    }
  }

  return (
    <Button asChild variant={variant} size={size} className={className}>
      <a href={channel.href} target="_blank" rel="noopener noreferrer" onClick={onClick}>
        <MessageCircle className="mr-2 h-4 w-4" aria-hidden="true" />
        {children ?? (channel.name === "zalo" ? "Nhắn Zalo" : "Nhắn Messenger")}
        <span className="sr-only"> (mở tab mới)</span>
      </a>
    </Button>
  )
}
