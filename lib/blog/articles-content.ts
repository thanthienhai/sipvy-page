import fs from "node:fs"
import path from "node:path"

import { parseMarkdownWithFrontMatter, type FrontMatterValue } from "./frontmatter"

/**
 * Loader + validator for the blog sources in `content/blog/*.md`.
 * The same checks run in `npm run test:blog` (CI) and before `npm run blog:sync`,
 * so an article that breaks the editorial/legal rules can never reach the database.
 */

export const BLOG_CATEGORIES = ["Kiến thức trà", "Vùng trà", "Pha trà", "Văn hoá", "Cẩm nang"] as const
export type BlogCategory = (typeof BLOG_CATEGORIES)[number]

export const BLOG_COVERS = [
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
  "dung-cu",
  "van-hoa",
] as const
export type BlogCover = (typeof BLOG_COVERS)[number]

export interface BlogSource {
  title: string
  url: string
}

export interface BlogArticleSource {
  slug: string
  title: string
  excerpt: string
  category: BlogCategory
  tags: string[]
  cover: BlogCover
  readTime: string
  related: string[]
  replaces: string | null
  sources: BlogSource[]
  content: string
  wordCount: number
  file: string
}

export interface BlogIssue {
  level: "error" | "warning"
  message: string
}

export interface LoadedBlogArticle {
  file: string
  article: BlogArticleSource | null
  issues: BlogIssue[]
}

/** Internal routes an article may link to besides `/tin-tuc/<slug>`. */
const ALLOWED_INTERNAL_PATHS = new Set(["/san-pham", "/hieu-ve-tra", "/gioi-thieu", "/lien-he", "/tin-tuc", "/tra-cho-genz"])

/**
 * Remove diacritics so the same rule matches "lão hoá" and "lão hóa".
 * Works per character on NFC text, so the result has the SAME length as the
 * input and match indices can be used to slice the original text.
 */
export function foldVietnamese(input: string): string {
  return Array.from(input.normalize("NFC"))
    .map((ch) => ch.normalize("NFD").replace(/\p{M}+/gu, ""))
    .join("")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
}

/** Health / medicinal claims: never allowed (Luật Quảng cáo, Luật An toàn thực phẩm). */
const CLAIM_PATTERNS: Array<[RegExp, string]> = [
  [/\bchua (benh|tri)\b/, "tuyên bố chữa bệnh"],
  [/\bdieu tri\b/, "tuyên bố điều trị"],
  [/\bphong (benh|ngua)\b/, "tuyên bố phòng bệnh"],
  [/\bngua (ung thu|benh|mun|tim)\b/, "tuyên bố ngừa bệnh"],
  [/\bchong (ung thu|lao hoa|oxy hoa)\b/, "tuyên bố chống ung thư/lão hoá/oxy hoá"],
  [/\b(giam can|dot mo|giam mo|giam beo)\b/, "tuyên bố giảm cân/mỡ"],
  [/\b(detox|thanh loc|thai doc|giai doc)\b/, "tuyên bố detox/thanh lọc"],
  [/\bha (huyet ap|duong huyet|mo mau|cholesterol)\b/, "tuyên bố hạ huyết áp/đường huyết/mỡ máu"],
  [/\btang (mien dich|de khang|cuong (suc khoe|mien dich|tri nho))\b/, "tuyên bố tăng miễn dịch/sức khoẻ"],
  [/\btot cho (tim|gan|than|da day|suc khoe|nao|mat|da)\b/, "tuyên bố 'tốt cho' cơ quan/sức khoẻ"],
  [/\bloi ich (cua .{1,30} )?(cho )?suc khoe\b/, "tuyên bố lợi ích sức khoẻ"],
  [/\bduoc khoa hoc chung minh\b/, "viện dẫn 'khoa học chứng minh'"],
  [/\b(than duoc|sieu thuc pham|thanh nhiet|bo (gan|than|mau))\b/, "ngôn từ thần dược/thanh nhiệt/bổ"],
  [/\b(so 1|so mot|hao hang nhat|dam bao (chat luong|hieu qua))\b/, "so sánh tuyệt đối/cam kết"],
  [/\b(hoan toan tu nhien|khong (chua )?hoa chat|khong tac dung phu|an toan tuyet doi)\b/, "tuyên bố tuyệt đối về tự nhiên/an toàn"],
]

/** Phrases that deserve a human look but are legitimate in context (e.g. "oxy hoá 100%"). */
const WARN_PATTERNS: Array<[RegExp, string]> = [
  [/\b((tot|ngon|hay|chat luong|cao cap|thuong hang) nhat|hang dau)\b/, "so sánh cao nhất (ổn nếu nói về cách pha/dữ kiện, không ổn nếu nói về sản phẩm)"],
  [/\b100\s?%/, "'100%'"],
  [/\bduy nhat\b/, "'duy nhất'"],
  [/\btuyet doi\b/, "'tuyệt đối'"],
  [/\btim mach\b/, "'tim mạch'"],
  [/\b(chat chong oxy hoa|chong oxy hoa|antioxidant)\b/, "'chất chống oxy hoá'"],
  [/\bsuc khoe\b/, "'sức khoẻ'"],
]

function sentenceAround(text: string, index: number): string {
  const start = Math.max(text.lastIndexOf(".", index), text.lastIndexOf("\n", index), text.lastIndexOf("!", index), text.lastIndexOf("?", index))
  const endCandidates = [".", "\n", "!", "?"].map((ch) => text.indexOf(ch, index)).filter((i) => i !== -1)
  const end = endCandidates.length ? Math.min(...endCandidates) : text.length
  return text.slice(start + 1, end)
}

/** A claim phrase inside a negating sentence ("không thay thế thuốc", "không chữa bệnh") is only a warning. */
const NEGATION = /\b(khong|chua (co|duoc)|chua chung minh|khong the|dung|tranh)\b/

export function scanClaims(rawBody: string): BlogIssue[] {
  const body = rawBody.normalize("NFC")
  const folded = foldVietnamese(body)
  const issues: BlogIssue[] = []
  for (const [pattern, label] of CLAIM_PATTERNS) {
    const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`
    const re = new RegExp(pattern.source, flags)
    let match: RegExpExecArray | null
    while ((match = re.exec(folded))) {
      const sentence = sentenceAround(folded, match.index)
      const negated = NEGATION.test(sentence)
      const snippet = body.slice(match.index, match.index + match[0].length + 40).replace(/\s+/g, " ")
      issues.push({
        level: negated ? "warning" : "error",
        message: `${label}: "…${snippet}…"${negated ? " (câu có phủ định, cần người xem lại)" : ""}`,
      })
      if (match.index === re.lastIndex) re.lastIndex += 1
    }
  }
  for (const [pattern, label] of WARN_PATTERNS) {
    const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`
    const re = new RegExp(pattern.source, flags)
    let match: RegExpExecArray | null
    while ((match = re.exec(folded))) {
      const snippet = body.slice(Math.max(0, match.index - 30), match.index + match[0].length + 30).replace(/\s+/g, " ")
      issues.push({ level: "warning", message: `${label} cần kiểm tra ngữ cảnh: "…${snippet}…"` })
      if (match.index === re.lastIndex) re.lastIndex += 1
    }
  }
  return issues
}

export function countWords(body: string): number {
  return body
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length
}

function asString(value: FrontMatterValue | undefined): string {
  return typeof value === "string" ? value.trim() : ""
}

function asStringList(value: FrontMatterValue | undefined): string[] {
  if (Array.isArray(value) && value.every((v) => typeof v === "string")) return (value as string[]).map((v) => v.trim()).filter(Boolean)
  return []
}

function asSources(value: FrontMatterValue | undefined): BlogSource[] {
  if (!Array.isArray(value)) return []
  const out: BlogSource[] = []
  for (const item of value) {
    if (typeof item === "object" && item) out.push({ title: (item.title ?? "").trim(), url: (item.url ?? "").trim() })
  }
  return out
}

export function parseBlogFile(file: string, raw: string, knownSlugs: ReadonlySet<string>): LoadedBlogArticle {
  const issues: BlogIssue[] = []
  const error = (message: string) => issues.push({ level: "error", message })
  const warn = (message: string) => issues.push({ level: "warning", message })

  let parsed
  try {
    parsed = parseMarkdownWithFrontMatter(raw)
  } catch (e) {
    error(e instanceof Error ? e.message : String(e))
    return { file, article: null, issues }
  }
  const { data, body } = parsed
  const expectedSlug = path.basename(file, ".md")

  const title = asString(data.title)
  const slug = asString(data.slug)
  const excerpt = asString(data.excerpt)
  const category = asString(data.category)
  const cover = asString(data.cover)
  const readTime = asString(data.readTime)
  const tags = asStringList(data.tags)
  const related = asStringList(data.related)
  const replaces = asString(data.replaces) || null
  const sources = asSources(data.sources)

  if (!title) error("Thiếu title")
  else if (title.length > 90) warn(`Tiêu đề dài ${title.length} ký tự (khuyến nghị ≤ 70)`)
  if (!slug) error("Thiếu slug")
  else if (slug !== expectedSlug) error(`slug "${slug}" khác tên file "${expectedSlug}"`)
  else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) error(`slug "${slug}" không hợp lệ (chỉ a-z, 0-9, gạch nối)`)
  if (!excerpt) error("Thiếu excerpt")
  else if (excerpt.length < 60 || excerpt.length > 240) warn(`excerpt dài ${excerpt.length} ký tự (khuyến nghị 120–180)`)
  if (!(BLOG_CATEGORIES as readonly string[]).includes(category)) error(`category "${category}" không thuộc: ${BLOG_CATEGORIES.join(" | ")}`)
  if (!(BLOG_COVERS as readonly string[]).includes(cover)) error(`cover "${cover}" không thuộc: ${BLOG_COVERS.join(" | ")}`)
  if (!/^\d+ phút đọc$/.test(readTime)) error(`readTime "${readTime}" phải dạng "N phút đọc"`)
  if (tags.length < 2 || tags.length > 6) error(`Cần 2–6 tags (có ${tags.length})`)
  if (sources.length < 3) error(`Cần ≥ 3 nguồn trong frontmatter (có ${sources.length})`)
  for (const s of sources) {
    if (!s.title) error("Một nguồn thiếu title")
    if (!/^https:\/\/[^\s]+$/.test(s.url)) error(`Nguồn "${s.title}" có url không hợp lệ: "${s.url}"`)
  }
  for (const r of related) {
    if (!knownSlugs.has(r)) error(`related trỏ tới slug chưa tồn tại: ${r}`)
    if (r === slug) error("related không được trỏ về chính bài này")
  }

  // ---- body ----
  if (!body) error("Thân bài trống")
  const words = countWords(body)
  if (words < 900) error(`Bài quá ngắn: ${words} từ (tối thiểu 900)`)
  else if (words < 1100) warn(`Bài hơi ngắn: ${words} từ`)
  if (words > 2600) warn(`Bài dài ${words} từ`)

  const lines = body.split("\n")
  lines.forEach((line, i) => {
    const n = i + 1
    if (/^\s*\|.*\|\s*$/.test(line) || /^\s*\|?\s*:?-{3,}:?\s*\|/.test(line)) error(`Dòng ${n}: bảng Markdown (bộ lọc bài viết xoá mất bảng) — dùng danh sách`)
    if (/^#\s/.test(line)) error(`Dòng ${n}: dùng H1 (#); tiêu đề bài đã là H1`)
    if (/!\[[^\]]*\]\([^)]*\)/.test(line)) error(`Dòng ${n}: ảnh Markdown không được hỗ trợ`)
    if (/<\/?[a-zA-Z][^>]*>/.test(line)) error(`Dòng ${n}: có thẻ HTML`)
    if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(line)) warn(`Dòng ${n}: có emoji`)
  })

  const headings = lines.filter((l) => /^##\s/.test(l))
  if (headings.length < 4) warn(`Chỉ có ${headings.length} mục H2 (nên ≥ 4)`)
  if (!lines.some((l) => /^##\s+Nguồn tham khảo/i.test(l))) error('Thiếu mục "## Nguồn tham khảo"')
  if (!lines.some((l) => /^##\s+Đọc thêm/i.test(l))) warn('Thiếu mục "## Đọc thêm"')

  for (const m of body.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
    const href = m[1]
    if (href.startsWith("/")) {
      const [pathname] = href.split(/[?#]/)
      const articleMatch = /^\/tin-tuc\/([^/]+)$/.exec(pathname)
      if (articleMatch) {
        if (!knownSlugs.has(articleMatch[1])) error(`Link nội bộ tới bài không tồn tại: ${href}`)
      } else if (!ALLOWED_INTERNAL_PATHS.has(pathname)) error(`Link nội bộ không được phép: ${href}`)
      if (href.includes("category=")) error(`Không link vào danh mục sản phẩm cụ thể: ${href}`)
    } else if (!/^https:\/\//.test(href)) {
      error(`Link ngoài phải dùng https: ${href}`)
    }
  }

  issues.push(...scanClaims(body))

  const hasErrors = issues.some((i) => i.level === "error")
  if (hasErrors && (!title || !slug)) return { file, article: null, issues }

  return {
    file,
    article: {
      slug,
      title,
      excerpt,
      category: category as BlogCategory,
      tags,
      cover: cover as BlogCover,
      readTime,
      related,
      replaces,
      sources,
      content: body,
      wordCount: words,
      file,
    },
    issues,
  }
}

export function blogContentDir(root = process.cwd()): string {
  return path.join(root, "content", "blog")
}

/** Reads every `content/blog/*.md` (ignoring `_`-prefixed files) and validates it. */
export function loadBlogArticles(root = process.cwd()): LoadedBlogArticle[] {
  const dir = blogContentDir(root)
  if (!fs.existsSync(dir)) return []
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .sort()
  const knownSlugs = new Set(files.map((f) => path.basename(f, ".md")))
  return files.map((f) => parseBlogFile(path.join(dir, f), fs.readFileSync(path.join(dir, f), "utf8"), knownSlugs))
}

/** Slugs in publish order, newest first (`content/blog/_order.json`). Unlisted slugs go last, alphabetically. */
export function readBlogOrder(root = process.cwd()): string[] {
  const file = path.join(blogContentDir(root), "_order.json")
  if (!fs.existsSync(file)) return []
  const parsed = JSON.parse(fs.readFileSync(file, "utf8"))
  return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : []
}
