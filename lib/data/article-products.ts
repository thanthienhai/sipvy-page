import { getProducts, toProductCardData } from "@/lib/data/products"
import type { ProductCardData } from "@/components/storefront/product-card"
import type { Article } from "@/lib/data/articles"
import type { Product } from "@/lib/types"

/** Thẻ/từ khoá của bài -> điều kiện chọn sản phẩm. Dòng đầu khớp được ưu tiên. */
const RULES: ReadonlyArray<{ keywords: string[]; match: (p: Product) => boolean }> = [
  { keywords: ["cold brew", "trà lạnh", "trà đá"], match: (p) => p.tags.includes("cold-brew") },
  { keywords: ["shan tuyết", "cổ thụ"], match: (p) => p.category.slug === "tra-shan-tuyet" },
  { keywords: ["oolong", "ô long"], match: (p) => p.category.slug === "tra-o-long" },
  { keywords: ["trà sen", "sen tây hồ"], match: (p) => p.category.slug === "tra-sen" },
  { keywords: ["thảo mộc", "tisane"], match: (p) => p.category.slug === "tra-thao-moc" },
  { keywords: ["trà xanh", "tân cương", "trà nhài", "sencha", "matcha"], match: (p) => p.category.slug === "tra-xanh" },
]

/**
 * Sản phẩm gợi ý ở cuối bài: tối đa 3, ưu tiên trà đúng chủ đề của bài (theo thẻ và tiêu đề),
 * cuối cùng luôn có một gói để thử (Hộp khám phá) nếu còn hàng. Bài không khớp chủ đề nào chỉ hiện gói thử.
 */
export function productsForArticle(article: Pick<Article, "title" | "tags">, limit = 3): ProductCardData[] {
  const haystack = [article.title, ...article.tags].join(" ").toLowerCase()
  const all = getProducts().filter((p) => p.inStock)
  const picked: Product[] = []
  const add = (p: Product) => {
    if (!picked.some((x) => x.slug === p.slug)) picked.push(p)
  }

  for (const rule of RULES) {
    if (rule.keywords.some((k) => haystack.includes(k))) {
      all.filter(rule.match).slice(0, 2).forEach(add)
      break
    }
  }
  all.filter((p) => p.category.slug === "dung-thu").slice(0, 1).forEach(add)
  return picked.slice(0, limit).map(toProductCardData)
}
