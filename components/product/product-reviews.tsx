import { Star } from "lucide-react"

import ChatLink from "@/components/storefront/chat-link"
import type { ProductReview } from "@/lib/types"

/** Đánh giá của khách. Chưa có đánh giá thật thì hiện lời mời chia sẻ, không dùng nội dung mẫu. */
export default function ProductReviews({ reviews, productName }: { reviews: ProductReview[]; productName: string }) {
  const count = reviews.length
  const average = count ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 0

  return (
    <section className="mb-12" aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="mb-4 text-2xl font-medium tracking-tight text-green-900">
        Khách nói gì về sản phẩm này
      </h2>
      {count === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-6">
          <p className="text-stone-700">
            Chưa có đánh giá cho sản phẩm này. Nếu bạn đã dùng, SIPVY rất muốn nghe cảm nhận của bạn (và xin phép được đăng nếu bạn đồng ý).
          </p>
          <ChatLink location="product_reviews" className="mt-4" message={`Mình đã dùng ${productName} và muốn chia sẻ cảm nhận:`}>
            Gửi cảm nhận qua chat
          </ChatLink>
        </div>
      ) : (
        <>
          <p className="mb-4 flex items-center gap-2 text-stone-700">
            <span className="flex" role="img" aria-label={`${average.toFixed(1)} trên 5 sao`}>
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className={`h-5 w-5 ${i < Math.round(average) ? "fill-amber-400 text-amber-400" : "text-stone-300"}`}
                  aria-hidden="true"
                />
              ))}
            </span>
            {average.toFixed(1)} · {count} đánh giá
          </p>
          <ul className="grid gap-4 md:grid-cols-2">
            {reviews.map((review) => (
              <li key={review.id} className="rounded-xl border border-stone-200 bg-white p-5">
                <p className="mb-2 flex" role="img" aria-label={`${review.rating} trên 5 sao`}>
                  {Array.from({ length: review.rating }, (_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                  ))}
                </p>
                <blockquote className="mb-3 leading-relaxed text-stone-700">&ldquo;{review.comment}&rdquo;</blockquote>
                <p className="text-sm font-semibold text-stone-900">{review.customerName}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
