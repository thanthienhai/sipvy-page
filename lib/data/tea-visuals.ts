import manifest from "@/public/tea/manifest.json"

/**
 * Tea-leaf cut-outs (`public/tea/*.webp`, transparent background) and how the storefront
 * picks one for a tea type, a product category or an article cover.
 * The files and `manifest.json` (author, licence, source) are produced by the image pipeline;
 * attribution is shown on /nguon-anh.
 */

export const TEA_IDS = [
  "la-che-tuoi",
  "tra-xanh",
  "tra-trang",
  "o-long",
  "tra-den",
  "pho-nhi",
  "shan-tuyet",
  "tra-sen",
  "tra-nhai",
  "thao-moc",
] as const
export type TeaId = (typeof TEA_IDS)[number]

export interface TeaVisualEntry {
  file: string
  id: string
  kind: string
  alt: string
  width: number
  height: number
  hasAlpha?: boolean
  source?: string
  sourceUrl?: string
  author?: string
  license?: string
  licenseUrl?: string
  shareAlike?: boolean
  changes?: string
}

export interface TeaImage {
  src: string
  alt: string
  width: number
  height: number
  kind: string
}

export interface TeaMeta {
  /** Short Vietnamese name used in UI chips and alt fallbacks. */
  name: string
  /** Tailwind classes for a soft tinted panel behind a cut-out (works on white cards). */
  panel: string
  /** Solid tone for dots, borders and chips. */
  dot: string
  /** Blog article that explains this tea type, when one exists. */
  article?: string
}

export const TEA_META: Record<TeaId, TeaMeta> = {
  "la-che-tuoi": { name: "Lá chè tươi", panel: "bg-gradient-to-br from-lime-100 via-green-100 to-emerald-200", dot: "bg-lime-700", article: "6-dong-tra-tu-mot-cay-che" },
  "tra-xanh": { name: "Trà xanh", panel: "bg-gradient-to-br from-green-100 via-emerald-100 to-green-200", dot: "bg-green-700", article: "tra-xanh-hap-va-tra-xanh-sao" },
  "tra-trang": { name: "Trà trắng", panel: "bg-gradient-to-br from-stone-50 via-stone-100 to-emerald-100", dot: "bg-stone-400", article: "bach-tra-tra-trang-la-gi" },
  "o-long": { name: "Ô long", panel: "bg-gradient-to-br from-amber-100 via-orange-100 to-amber-200", dot: "bg-amber-700", article: "phan-biet-oolong-thuong-hang" },
  "tra-den": { name: "Trà đen", panel: "bg-gradient-to-br from-orange-100 via-red-100 to-stone-300", dot: "bg-stone-700", article: "tra-den-hong-tra-la-gi" },
  "pho-nhi": { name: "Phổ nhĩ", panel: "bg-gradient-to-br from-stone-200 via-amber-100 to-stone-300", dot: "bg-stone-800", article: "pho-nhi-song-va-chin" },
  "shan-tuyet": { name: "Shan tuyết cổ thụ", panel: "bg-gradient-to-br from-lime-100 via-stone-100 to-green-200", dot: "bg-lime-800", article: "che-shan-tuyet-tay-bac-suoi-giang" },
  "tra-sen": { name: "Trà sen", panel: "bg-gradient-to-br from-pink-50 via-rose-100 to-emerald-100", dot: "bg-rose-600", article: "cach-uop-tra-sen-truyen-thong" },
  "tra-nhai": { name: "Trà nhài", panel: "bg-gradient-to-br from-yellow-50 via-stone-50 to-green-100", dot: "bg-yellow-600", article: "tra-nhai-uop-huong-la-gi" },
  "thao-moc": { name: "Trà thảo mộc", panel: "bg-gradient-to-br from-orange-50 via-rose-100 to-amber-100", dot: "bg-orange-700", article: "tra-thao-moc-khong-phai-tra" },
}

const ENTRIES = (manifest as TeaVisualEntry[]).filter((e) => (TEA_IDS as readonly string[]).includes(e.id))

/** Other tea ids whose picture is an acceptable stand-in when a type has none of its own. */
const SUBSTITUTES: Partial<Record<TeaId, TeaId[]>> = {
  "shan-tuyet": ["tra-trang", "tra-xanh"],
  "tra-trang": ["shan-tuyet", "tra-xanh"],
  "la-che-tuoi": ["tra-xanh"],
  "tra-nhai": ["tra-xanh", "tra-sen"],
  "tra-sen": ["tra-xanh"],
  "thao-moc": ["tra-nhai"],
  "pho-nhi": ["tra-den"],
}

function toImage(entry: TeaVisualEntry): TeaImage {
  return { src: `/tea/${entry.file}`, alt: entry.alt, width: entry.width, height: entry.height, kind: entry.kind }
}

/** All cut-outs for a tea type (own pictures only), in manifest order. */
export function teaImages(id: TeaId): TeaImage[] {
  return ENTRIES.filter((e) => e.id === id).map(toImage)
}

/**
 * One cut-out for a tea type. `index` rotates through the available variants (wraps),
 * so neighbouring cards can show different pictures of the same tea.
 */
export function teaImage(id: TeaId, index = 0): TeaImage | null {
  const candidates: TeaId[] = [id, ...(SUBSTITUTES[id] ?? [])]
  for (const candidate of candidates) {
    const list = teaImages(candidate)
    if (list.length > 0) return list[((index % list.length) + list.length) % list.length]
  }
  return null
}

/** Diacritic-free, lowercase text used for keyword matching. */
function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
}

const MATCHERS: Array<[RegExp, TeaId]> = [
  [/\b(shan tuyet|co thu|tay con linh)\b/, "shan-tuyet"],
  [/\b(o long|oolong|thiet quan am)\b/, "o-long"],
  [/\b(tra trang|bach tra|bach hao|bach mau don)\b/, "tra-trang"],
  [/\b(pho nhi|pu-?erh)\b/, "pho-nhi"],
  [/\b(tra den|hong tra|ky mon|assam)\b/, "tra-den"],
  [/\b(sen|lotus)\b/, "tra-sen"],
  [/\b(nhai|lai|jasmine|huong hoa)\b/, "tra-nhai"],
  [/\b(thao moc|hoa cuc|cuc|hoa hong|atiso|gung|bac ha)\b/, "thao-moc"],
  [/\b(xanh|matcha|tan cuong|thai nguyen|sencha)\b/, "tra-xanh"],
]

/** Guess the tea type from category/product names (first matching text wins, most specific rule first). */
export function teaIdFromText(...texts: Array<string | null | undefined>): TeaId | null {
  for (const text of texts) {
    if (!text) continue
    const folded = fold(text)
    for (const [pattern, id] of MATCHERS) {
      if (pattern.test(folded)) return id
    }
  }
  return null
}

/** Every credit line needed on /nguon-anh, grouped by author/licence. */
export function teaCredits(): TeaVisualEntry[] {
  return [...(manifest as TeaVisualEntry[])]
}
