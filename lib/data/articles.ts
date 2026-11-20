import { loadBlogArticles, readBlogOrder, type BlogCategory } from "@/lib/blog/articles-content"
import { sanitizeArticleSource } from "@/lib/article-sanitizer"

/**
 * Bài viết của bản tĩnh: đọc từ `content/blog/*.md` lúc build (không có cơ sở dữ liệu).
 * Nếu một bài sai quy tắc nội dung (xem `npm run test:blog`) thì build dừng ngay,
 * để nội dung vi phạm không bao giờ lên website.
 */

export interface Article {
  slug: string
  title: string
  excerpt: string
  category: BlogCategory
  image: string
  author: string
  publishedAt: string
  readTime: string
  tags: string[]
  content: string
}

const AUTHOR = "Đội ngũ SIPVY"
const NEWEST = new Date("2026-11-18T08:00:00+07:00").getTime()
const STEP_DAYS = 6

/** Bài viết lại từ bài cũ giữ nguyên ngày đăng ban đầu. */
const ORIGINAL_DATES: Record<string, string> = {
  "tra-co-thu-ha-giang": "2026-05-12",
  "nghe-thuat-tra-dao-viet": "2026-04-28",
  "phan-biet-oolong-thuong-hang": "2026-04-15",
  "cach-uop-tra-sen-truyen-thong": "2026-03-10",
  "tra-va-thien": "2026-02-20",
}

let cache: Article[] | null = null

function load(): Article[] {
  if (cache) return cache
  const loaded = loadBlogArticles()
  const errors = loaded.flatMap((l) => l.issues.filter((i) => i.level === "error").map((i) => `${l.file}: ${i.message}`))
  if (errors.length > 0) {
    throw new Error(`Nội dung blog có lỗi, dừng build:\n${errors.join("\n")}`)
  }

  const order = readBlogOrder()
  const rank = (slug: string) => {
    const i = order.indexOf(slug)
    return i === -1 ? order.length + 1 : i
  }

  const articles = loaded.flatMap((l) => (l.article ? [l.article] : []))
  cache = articles
    .map((a): Article => {
      const original = ORIGINAL_DATES[a.slug]
      const published = original ? new Date(`${original}T08:00:00+07:00`) : new Date(NEWEST - rank(a.slug) * STEP_DAYS * 86_400_000)
      return {
        slug: a.slug,
        title: a.title,
        excerpt: a.excerpt,
        category: a.category,
        image: `/blog/${a.slug}.webp`,
        author: AUTHOR,
        publishedAt: published.toISOString(),
        readTime: a.readTime,
        tags: a.tags,
        content: sanitizeArticleSource(a.content),
      }
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  return cache
}

export const getAllArticles = (): Article[] => load()

export const getArticleBySlug = (slug: string): Article | null => load().find((a) => a.slug === slug) ?? null

export const getRecentArticles = (limit = 3): Article[] => load().slice(0, limit)

/** Các bài theo đúng thứ tự slug yêu cầu; bỏ qua slug không tồn tại. */
export function getArticlesBySlugs(slugs: readonly string[]): Article[] {
  const all = load()
  return slugs.map((s) => all.find((a) => a.slug === s)).filter((a): a is Article => !!a)
}

/** Bài liên quan: cùng chủ đề và chung thẻ điểm cao nhất, bài mới hơn xếp trước khi bằng điểm. */
export function getRelatedArticles(current: Pick<Article, "slug" | "category" | "tags">, limit = 3): Article[] {
  const tags = new Set(current.tags)
  return load()
    .filter((a) => a.slug !== current.slug)
    .map((article, index) => ({
      article,
      index,
      score: (article.category === current.category ? 2 : 0) + article.tags.filter((t) => tags.has(t)).length * 3,
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((e) => e.article)
}

export function getArticleCategories(): { name: BlogCategory; count: number }[] {
  const counts = new Map<BlogCategory, number>()
  for (const a of load()) counts.set(a.category, (counts.get(a.category) ?? 0) + 1)
  return [...counts.entries()].map(([name, count]) => ({ name, count }))
}
