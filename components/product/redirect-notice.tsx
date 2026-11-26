"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import StorefrontContainer from "@/components/storefront/storefront-container"

/**
 * Trang cho sản phẩm cũ đã ngừng hiển thị. Site tĩnh không có máy chủ để chuyển hướng 301,
 * nên trang tự chuyển bằng trình duyệt và luôn có link bấm tay.
 */
export default function RedirectNotice({ to, label }: { to: string; label: string }) {
  const router = useRouter()
  useEffect(() => {
    router.replace(to)
  }, [router, to])

  return (
    <StorefrontContainer className="py-16 text-center">
      <h1 className="text-2xl font-semibold text-stone-900">Sản phẩm này đã được cập nhật</h1>
      <p className="mt-3 text-stone-600">Đang chuyển bạn tới trang mới.</p>
      <Link href={to} className="mt-6 inline-block rounded-full bg-green-800 px-6 py-3 font-medium text-white hover:bg-green-900">
        {label}
      </Link>
    </StorefrontContainer>
  )
}
