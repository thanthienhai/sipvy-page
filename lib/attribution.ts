/**
 * Lưu và đọc nguồn truy cập (UTM) ở trình duyệt cho tới khi khách gửi đơn.
 *
 * - Chỉ lưu tham số UTM không chứa dữ liệu cá nhân (utm_source, utm_medium,
 *   utm_campaign, utm_content, utm_term) và đường dẫn trang đích.
 * - Dùng localStorage (hết hạn sau 30 ngày) và dự phòng sessionStorage, bọc try/catch
 *   để không lỗi trong chế độ ẩn danh hoặc khi trình duyệt chặn bộ nhớ cục bộ.
 */

export interface AttributionData {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  landingPath?: string
  capturedAt: string
}

const STORAGE_KEY = "sipvy_attribution_v1"
const TTL_MS = 30 * 24 * 60 * 60 * 1000
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const

function cleanParam(value: string | null, maxLength = 100): string | undefined {
  if (!value) return undefined
  const cleaned = value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLength)
  return cleaned || undefined
}

function writeStorage(serialized: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized)
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage.
  }
  try {
    window.sessionStorage.setItem(STORAGE_KEY, serialized)
  } catch {
    // Bỏ qua nếu trình duyệt chặn sessionStorage.
  }
}

function removeStorage(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
  try {
    window.sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

function readRawStorage(): string | null {
  try {
    const fromLocal = window.localStorage.getItem(STORAGE_KEY)
    if (fromLocal) return fromLocal
  } catch {
    // ignore
  }
  try {
    return window.sessionStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

/** Ghi lại UTM từ URL hiện tại nếu có ít nhất một tham số utm_* (last-touch). */
export function captureAttributionFromUrl(): AttributionData | null {
  if (typeof window === "undefined") return null
  try {
    const params = new URLSearchParams(window.location.search)
    const next: Partial<AttributionData> = {}
    let hasUtm = false

    for (const key of UTM_KEYS) {
      const val = cleanParam(params.get(key))
      if (val) {
        next[key] = val
        hasUtm = true
      }
    }

    if (!hasUtm) return null

    const data: AttributionData = {
      ...next,
      landingPath: cleanParam(window.location.pathname, 150),
      capturedAt: new Date().toISOString(),
    }
    writeStorage(JSON.stringify(data))
    return data
  } catch {
    return null
  }
}

/** Đọc nguồn truy cập đã lưu (trả về null nếu chưa có hoặc đã quá 30 ngày). */
export function readAttribution(): AttributionData | null {
  if (typeof window === "undefined") return null
  try {
    const raw = readRawStorage()
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<AttributionData>
    if (!parsed || typeof parsed !== "object" || typeof parsed.capturedAt !== "string") {
      removeStorage()
      return null
    }
    const capturedMs = Date.parse(parsed.capturedAt)
    if (!Number.isFinite(capturedMs) || Date.now() - capturedMs > TTL_MS) {
      removeStorage()
      return null
    }

    const result: AttributionData = { capturedAt: parsed.capturedAt }
    for (const key of UTM_KEYS) {
      const val = cleanParam(typeof parsed[key] === "string" ? parsed[key] : null)
      if (val) result[key] = val
    }
    const landingPath = cleanParam(typeof parsed.landingPath === "string" ? parsed.landingPath : null, 150)
    if (landingPath) result.landingPath = landingPath

    return result
  } catch {
    return null
  }
}
