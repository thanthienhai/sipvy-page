import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ChevronRight } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getProductBySlug, getProducts, getRedirects, getRelatedProducts } from "@/lib/data/products"
import { computeProductAggregates } from "@/lib/data/product-aggregates"
import { SITE_URL, withBase } from "@/lib/config"
import { safeJsonLd } from "@/lib/json-ld"
import type { Product } from "@/lib/types"
import ProductImageGallery from "@/components/product/product-image-gallery"
import ProductDetailSections from "@/components/product/product-detail-sections"
import RelatedProducts from "@/components/product/related-products"
import ProductPurchaseControls from "@/components/product/product-purchase-controls"
import RedirectNotice from "@/components/product/redirect-notice"
import ProductReviews from "@/components/product/product-reviews"
import CrossSell from "@/components/product/cross-sell"
import { getCrossSellItems } from "@/lib/data/cross-sell"

// Xuất tĩnh: mỗi sản phẩm một trang HTML dựng sẵn lúc build; slug lạ trả 404.
export const dynamicParams = false
export function generateStaticParams() {
  // Slug cũ đã ẩn vẫn được dựng thành trang tự chuyển hướng để link cũ không chết.
  return [...getProducts().map((p) => p.slug), ...Object.keys(getRedirects())].map((slug) => ({ slug }))
}

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

const absoluteUrl = (url: string) =>
  /^https?:\/\//i.test(url) ? url : `${SITE_URL}${withBase(url.startsWith("/") ? url : `/${url}`)}`

/** Không bao giờ rỗng: mô tả ngắn, rồi mô tả đầy đủ, rồi tên + danh mục. */
function getProductDescription(product: Product): string {
  const text = (product.shortDescription || product.description || "").replace(/\s+/g, " ").trim()
  if (text) return text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text
  return `${product.name} - ${product.category.name} tại SIPVY`
}

/** Chỉ hiện những thông tin đã có dữ liệu thật; không in "Chưa cập nhật". */
function productFacts(product: Product): { label: string; value: string; wide?: boolean }[] {
  const facts = [
    { label: "Nguồn gốc", value: product.origin },
    { label: "Hạn dùng", value: product.shelfLife },
    { label: "Bảo quản", value: product.storageInstructions, wide: true },
  ]
  return facts.filter((f): f is { label: string; value: string; wide?: boolean } => Boolean(f.value?.trim()))
}

function buildProductJsonLd(product: Product) {
  const variants = product.variants || product.weight
  const aggregates = computeProductAggregates(variants, product)
  const url = `${SITE_URL}${withBase(`/san-pham/${product.slug}/`)}`
  const availability = aggregates.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
  const offers =
    aggregates.maxPrice > aggregates.price
      ? {
          "@type": "AggregateOffer",
          priceCurrency: "VND",
          lowPrice: aggregates.price,
          highPrice: aggregates.maxPrice,
          offerCount: variants.length,
          availability,
          url,
        }
      : { "@type": "Offer", priceCurrency: "VND", price: aggregates.price, availability, url }

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: getProductDescription(product),
    image: product.images.map((image) => absoluteUrl(image.url)),
    sku: variants[0]?.sku || product.id,
    category: product.category.name,
    brand: { "@type": "Brand", name: "SIPVY" },
    url,
    offers,
    // Chỉ có khi đã có đánh giá thật của khách.
    ...(product.reviews.length > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number((product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(1)),
            reviewCount: product.reviews.length,
          },
        }
      : {}),
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = getProductBySlug(slug)
  if (!product) {
    const redirects = getRedirects()
    if (slug in redirects) {
      const target = redirects[slug]
      return {
        title: "Sản phẩm đã được cập nhật",
        robots: { index: false, follow: true },
        alternates: { canonical: target ? `/san-pham/${target}/` : "/san-pham/" },
      }
    }
    return { title: "Không tìm thấy sản phẩm" }
  }

  const description = getProductDescription(product)
  return {
    title: product.name,
    description,
    alternates: { canonical: `/san-pham/${product.slug}/` },
    openGraph: {
      title: `${product.name} | SIPVY`,
      description,
      type: "website",
      images: product.images[0]?.url ? [{ url: absoluteUrl(product.images[0].url), alt: product.name }] : undefined,
    },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = getProductBySlug(slug)
  if (!product) {
    const redirects = getRedirects()
    if (slug in redirects) {
      const target = redirects[slug]
      return (
        <RedirectNotice
          to={target ? `/san-pham/${target}` : "/san-pham"}
          label={target ? "Xem sản phẩm thay thế" : "Xem tất cả sản phẩm"}
        />
      )
    }
    notFound()
  }

  const relatedProducts = getRelatedProducts(product.slug)
  const crossSell = product.category.slug === "dung-thu" ? [] : getCrossSellItems(product.slug)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(buildProductJsonLd(product)) }} />
      {/* Breadcrumb */}
      <div className="bg-green-50 py-4">
        <div className="container px-4 md:px-6">
          <div className="flex items-center text-sm text-green-800">
            <Link href="/" className="hover:underline">Trang chủ</Link>
            <ChevronRight className="mx-1 h-4 w-4" />
            <Link href="/san-pham" className="hover:underline">Sản phẩm</Link>
            <ChevronRight className="mx-1 h-4 w-4" />
            <span>{product.name}</span>
          </div>
        </div>
      </div>

      {/* Product Detail */}
      <div className="container px-4 pb-24 pt-8 md:px-6 md:py-8">
        <div className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div>
            <ProductImageGallery images={product.images} />
          </div>

          <div className="space-y-6">
            <div>
              <Badge variant="secondary" className="mb-2 bg-green-100 text-green-900 hover:bg-green-100">
                {product.category.name}
              </Badge>
              <h1 className="mb-2 font-sans text-3xl font-medium tracking-tight text-green-900">{product.name}</h1>
              <p className="mb-4 text-gray-700">{product.shortDescription}</p>
            </div>

            <ProductPurchaseControls product={product} />

            {product.profile && (
              <Card className="border-green-100 bg-white">
                <CardContent className="space-y-2 p-4 text-sm">
                  <h2 className="font-semibold text-green-900">Hồ sơ vị</h2>
                  <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[auto_1fr]">
                    <dt className="font-medium text-stone-900">Vị</dt>
                    <dd className="text-stone-700">{product.profile.taste}</dd>
                    <dt className="font-medium text-stone-900">Cách uống</dt>
                    <dd className="text-stone-700">{product.profile.serve}</dd>
                    <dt className="font-medium text-stone-900">Caffeine</dt>
                    <dd className="text-stone-700">{product.profile.caffeine}</dd>
                  </dl>
                </CardContent>
              </Card>
            )}

            {productFacts(product).length > 0 && (
              <Card className="border-green-100 bg-green-50/50">
                <CardContent className="grid gap-3 p-4 text-sm sm:grid-cols-2">
                  {productFacts(product).map((fact) => (
                    <div key={fact.label} className={fact.wide ? "sm:col-span-2" : undefined}>
                      <span className="font-medium text-green-900">{fact.label}:</span> <span className="text-gray-700">{fact.value}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <h2 className="sr-only">Chi tiết sản phẩm</h2>
        <ProductDetailSections product={product} />

        <ProductReviews reviews={product.reviews} productName={product.name} />

        <CrossSell items={crossSell} />

        {relatedProducts.length > 0 && <RelatedProducts products={relatedProducts} />}
      </div>
    </>
  )
}
