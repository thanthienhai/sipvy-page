import type { Metadata } from "next"
import { Newspaper } from "lucide-react"

import { getAllArticles } from "@/lib/data/articles"
import { formatDate } from "@/lib/format"
import PageHeader from "@/components/storefront/page-header"
import StorefrontContainer from "@/components/storefront/storefront-container"
import ArticleBrowser from "./article-browser"

export const metadata: Metadata = {
  title: "Blog về trà | SIPVY",
  description: "Bài viết chuyên sâu về trà Việt: các dòng trà, vùng trà, cách pha, cách chọn và bảo quản trà, văn hoá thưởng trà.",
  alternates: { canonical: "/tin-tuc" },
  openGraph: {
    title: "Blog về trà | SIPVY",
    description: "Bài viết chuyên sâu về trà Việt",
    url: "/tin-tuc",
    images: [{ url: "/banner/banner_tra-1200.webp", width: 1200, height: 676, alt: "Blog trà Việt SIPVY" }],
  },
}

export default function BlogIndexPage() {
  const articles = getAllArticles().map((a) => ({
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    category: a.category,
    image: a.image,
    readTime: a.readTime,
    dateLabel: formatDate(a.publishedAt, "short"),
  }))

  return (
    <>
      <PageHeader
        breadcrumbs={[{ href: "/", label: "Trang chủ" }, { label: "Blog" }]}
        icon={<Newspaper className="h-7 w-7" aria-hidden="true" />}
        title="Blog về trà"
        description="Các dòng trà, vùng trà, cách pha, cách chọn và văn hoá thưởng trà — tra cứu từ nguồn đáng tin cậy, viết dễ hiểu cho người mới."
      />
      <StorefrontContainer className="py-10">
        <ArticleBrowser articles={articles} />
      </StorefrontContainer>
    </>
  )
}
