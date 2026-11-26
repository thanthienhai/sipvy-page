import Image from "next/image"
import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { User, ArrowLeft, ArrowRight } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getAllArticles, getArticleBySlug, getRelatedArticles } from "@/lib/data/articles"
import { productsForArticle } from "@/lib/data/article-products"
import { renderArticleWithToc } from "@/lib/article-sanitizer"
import { BASE_PATH, SITE_URL } from "@/lib/config"
import { formatDate } from "@/lib/format"
import { safeJsonLd } from "@/lib/json-ld"
import { cn } from "@/lib/utils"
import PageHeader from "@/components/storefront/page-header"
import SectionHeading from "@/components/storefront/section-heading"
import StorefrontContainer from "@/components/storefront/storefront-container"
import { ArticleReadingProgress, ArticleToc } from "@/components/storefront/article-reading-tools"
import { MarketingButtonLink } from "@/components/storefront/marketing-link"
import ProductCard from "@/components/storefront/product-card"

const ARTICLE_BODY_ID = "article-body"

export const dynamicParams = false
export function generateStaticParams() {
  return getAllArticles().map((a) => ({ slug: a.slug }))
}

/**
 * Link nội bộ trong bài là `/duong-dan`. Site xuất tĩnh dùng `trailingSlash` và có thể chạy dưới
 * basePath, nên thêm `/` cuối và basePath để mở thẳng, không qua chuyển hướng.
 */
function withSiteLinks(html: string): string {
  return html.replace(/href="(\/[^"/][^"]*|\/)"/g, (_m, href: string) => {
    const [path, hash = ""] = href.split(/(?=#)/)
    const withSlash = path.endsWith("/") || path.includes("?") ? path : `${path}/`
    return `href="${BASE_PATH}${withSlash}${hash}"`
  })
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const article = getArticleBySlug(slug)
  if (!article) return { title: "Không tìm thấy bài viết" }

  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/tin-tuc/${slug}` },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      url: `/tin-tuc/${slug}`,
      type: "article",
      publishedTime: article.publishedAt,
      authors: [article.author],
      tags: article.tags,
      images: [{ url: article.image, width: 1600, height: 900, alt: article.title }],
    },
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = getArticleBySlug(slug)
  if (!article) notFound()

  const related = getRelatedArticles(article, 3)
  const products = productsForArticle(article)
  const allArticles = getAllArticles()
  const nextArticle = allArticles[allArticles.findIndex((a) => a.slug === article.slug) + 1] ?? null
  const { html, headings } = renderArticleWithToc(article.content)
  const renderedArticle = withSiteLinks(html)
  const hasToc = headings.length >= 2

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    image: `${SITE_URL}${BASE_PATH}${article.image}`,
    datePublished: article.publishedAt,
    inLanguage: "vi",
    articleSection: article.category,
    keywords: article.tags.join(", "),
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}${BASE_PATH}/tin-tuc/${slug}/` },
    author: { "@type": "Organization", name: article.author },
    publisher: {
      "@type": "Organization",
      name: "SIPVY",
      logo: { "@type": "ImageObject", url: `${SITE_URL}${BASE_PATH}/logo.png` },
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />

      <PageHeader
        breadcrumbs={[{ href: "/", label: "Trang chủ" }, { href: "/tin-tuc", label: "Blog" }, { label: article.title }]}
        eyebrow={
          <span className="inline-flex flex-wrap items-center gap-2">
            <Badge className="border-0 bg-stone-100 text-stone-700 hover:bg-stone-100">{article.category}</Badge>
            <span>{formatDate(article.publishedAt)}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readTime}</span>
          </span>
        }
        title={article.title}
        description={article.excerpt}
        variant="default"
      />
      <StorefrontContainer className="-mt-2">
        <div className="flex items-center gap-2 text-sm text-stone-600">
          <User className="h-4 w-4" aria-hidden="true" />
          <span>{article.author}</span>
        </div>
      </StorefrontContainer>

      {/* ============ COVER IMAGE ============ */}
      <StorefrontContainer className="mt-4">
        <div className="relative mx-auto aspect-[16/9] max-w-4xl overflow-hidden rounded-2xl shadow-xl">
          <Image src={article.image} alt={article.title} fill sizes="(max-width: 1024px) 100vw, 896px" className="object-cover" priority />
        </div>
      </StorefrontContainer>

      {/* ============ CONTENT + TABLE OF CONTENTS ============ */}
      <StorefrontContainer className="py-10 md:py-14">
        <div className={cn("grid gap-8 lg:gap-10", hasToc && "lg:grid-cols-[minmax(0,1fr)_280px]")}>
          <ArticleToc headings={headings} className="lg:sticky lg:top-[var(--header-offset)] lg:col-start-2 lg:row-start-1 lg:self-start" />

          <article id={ARTICLE_BODY_ID} className="prose prose-green max-w-none lg:col-start-1 lg:row-start-1">
            <ArticleReadingProgress targetId={ARTICLE_BODY_ID} className="sticky top-[var(--header-offset)] z-10 mb-8" />
            <div
              className="article-content text-base leading-relaxed md:text-lg [&_h2]:scroll-mt-[calc(var(--header-offset)+1rem)] [&_h3]:scroll-mt-[calc(var(--header-offset)+1rem)] [&_h4]:scroll-mt-[calc(var(--header-offset)+1rem)]"
              dangerouslySetInnerHTML={{ __html: renderedArticle }}
            />

            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-stone-200 pt-6">
              <span className="mr-2 text-sm font-semibold text-stone-700">Thẻ:</span>
              {article.tags.map((t) => (
                <Badge key={t} variant="secondary" className="bg-stone-100 text-stone-700 hover:bg-stone-100">
                  {t}
                </Badge>
              ))}
            </div>

            <div className="mt-8">
              <Button asChild variant="outline" className="border-stone-300 text-stone-800">
                <Link href="/tin-tuc">
                  <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
                  Quay lại danh sách
                </Link>
              </Button>
            </div>
          </article>
        </div>
      </StorefrontContainer>

      {/* ============ TRÀ TRONG BÀI NÀY ============ */}
      {products.length > 0 && (
        <section className="border-t border-stone-200 bg-white py-10 md:py-14" aria-labelledby="article-products-heading">
          <StorefrontContainer>
            <SectionHeading
              title={<span id="article-products-heading">Trà trong bài này</span>}
              description="Muốn thử ngay? Chọn gói nhỏ trước, hợp vị rồi mua gói lớn."
              level={2}
            />
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
              {products.map((item) => (
                <li key={item.slug}>
                  <ProductCard item={item} showStock={false} />
                </li>
              ))}
            </ul>
          </StorefrontContainer>
        </section>
      )}

      {/* ============ BÀI TIẾP THEO ============ */}
      {nextArticle && (
        <section className="border-t border-stone-200 bg-stone-50 py-8" aria-label="Bài tiếp theo">
          <StorefrontContainer>
            <Link href={`/tin-tuc/${nextArticle.slug}`} className="group flex items-center justify-between gap-4">
              <span>
                <span className="block text-sm font-semibold uppercase tracking-wider text-green-700">Bài tiếp theo</span>
                <span className="mt-1 block text-lg font-semibold text-stone-900 group-hover:text-green-800">{nextArticle.title}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-green-800 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
            </Link>
          </StorefrontContainer>
        </section>
      )}

      {/* ============ RELATED ============ */}
      {related.length > 0 && (
        <section className="border-t border-stone-200 bg-stone-50 py-10 md:py-14">
          <StorefrontContainer>
            <SectionHeading title="Bài viết liên quan" level={2} />
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((a) => (
                <li key={a.slug}>
                  <Link href={`/tin-tuc/${a.slug}`} className="group block h-full">
                    <div className="relative mb-3 aspect-[16/10] overflow-hidden rounded-lg">
                      <Image
                        src={a.image}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    </div>
                    <h3 className="line-clamp-2 text-base font-semibold leading-snug text-stone-900 transition-colors group-hover:text-green-800">{a.title}</h3>
                    <p className="mt-1 text-xs text-stone-600">{formatDate(a.publishedAt, "short")}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </StorefrontContainer>
        </section>
      )}

      {/* ============ CTA ============ */}
      <section className="bg-green-900 py-14 text-stone-100">
        <StorefrontContainer className="text-center">
          <h2 className="mb-3 text-2xl font-bold tracking-tight md:text-3xl">Muốn thử một gói trà?</h2>
          <p className="mx-auto mb-6 max-w-xl text-stone-300">Xem các gói trà SIPVY và chọn loại hợp khẩu vị của bạn.</p>
          <MarketingButtonLink
            href="/san-pham"
            label="Xem sản phẩm"
            location="article_footer"
            size="lg"
            className="h-12 rounded-full bg-amber-300 px-7 font-semibold text-stone-900 hover:bg-amber-200"
          >
            Xem sản phẩm
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </MarketingButtonLink>
        </StorefrontContainer>
      </section>
    </>
  )
}
