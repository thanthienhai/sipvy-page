"use client"

import { useEffect, useState } from "react"

/**
 * Đếm ngược tới hạn đặt sớm. Chỉ tính sau khi trang đã tải trên trình duyệt (tránh lệch HTML tĩnh
 * với thời gian hiện tại). `deadline` là ISO 8601 có múi giờ, ví dụ "2027-01-22T23:59:59+07:00".
 */
export default function DeadlineCountdown({ deadline }: { deadline: string }) {
  const [days, setDays] = useState<number | null>(null)

  useEffect(() => {
    const end = new Date(deadline).getTime()
    if (Number.isNaN(end)) return
    const now = Date.now()
    // Số ngày LỊCH (múi giờ Việt Nam, UTC+7) còn lại: 0 = hôm nay là ngày cuối, âm = đã qua hạn.
    const VN_OFFSET = 7 * 3_600_000
    const dayIndex = (t: number) => Math.floor((t + VN_OFFSET) / 86_400_000)
    setDays(now > end ? -1 : dayIndex(end) - dayIndex(now))
  }, [deadline])

  if (days === null) return null
  if (days < 0) return <span> · đã qua hạn đặt sớm, gọi hotline để được tư vấn</span>
  if (days === 0) return <span> · hôm nay là ngày cuối</span>
  return <span> · còn {days} ngày</span>
}
