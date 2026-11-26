import Image from "next/image"
import Link from "next/link"
import type { Metadata } from "next"
import { ArrowRight, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { getLandingProductCards } from "@/lib/data/products"
import Breadcrumb from "@/components/storefront/breadcrumb"
import ProductCard from "@/components/storefront/product-card"
import ProductRail from "@/components/storefront/product-rail"
import StorefrontContainer from "@/components/storefront/storefront-container"

import MoodMatcher from "./mood-matcher"
import QuickRecipes from "./quick-recipes"

export const metadata: Metadata = {
  title: "Trà cho người trẻ - Cold brew, trà đá, trà sữa mộc | SIPVY",
  description:
    "Trà SIPVY cho người trẻ: cách pha cold brew ủ lạnh, trà xanh đá và trà sữa mộc từ trà lá rời. Dễ pha, tự chọn độ ngọt, hợp góc làm việc của bạn.",
  alternates: { canonical: "/tra-cho-genz" },
  openGraph: {
    title: "Trà cho người trẻ | SIPVY",
    description: "Cold brew, trà xanh đá, trà sữa mộc: pha nhanh tại bàn làm việc, tự chọn độ ngọt",
    url: "/tra-cho-genz",
    images: [{ url: "/og.png", width: 1200, height: 676, alt: "Trà SIPVY cho người trẻ" }],
  },
}

export default function GenZPage() {
  const displayProducts = getLandingProductCards(
    (p) => p.tags.some((t) => ["genz", "cold-brew"].includes(t)),
    8,
  )

  return (
    <div className="bg-white">
      {/* ============ TOP PROMO BAR ============ */}
      <div className="bg-gradient-to-r from-green-800 via-green-700 to-green-700 text-white text-sm py-2.5 px-4 text-center font-medium flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5">
        <span className="inline-block whitespace-nowrap px-2 py-0.5 rounded-full bg-white/20 text-white font-bold text-xs uppercase tracking-wider">
          Trà cho người trẻ
        </span>
        <span>
          Chọn trà theo tâm trạng, thêm vào giỏ và gửi yêu cầu đặt hàng. SIPVY liên hệ xác nhận từng đơn.
        </span>
        <a href="#mood-matcher" className="inline-flex min-h-11 items-center whitespace-nowrap underline underline-offset-4 hover:text-green-200 font-semibold ml-1">
          Chọn trà ngay →
        </a>
      </div>

      {/* ============ HERO SECTION ============ */}
      <section className="relative pt-8 pb-16 md:pt-12 md:pb-24 overflow-hidden bg-gradient-to-b from-green-50/50 via-white to-white border-b border-stone-100">
        <StorefrontContainer>
          <div className="mb-6">
            <Breadcrumb items={[{ href: "/", label: "Trang chủ" }, { label: "Trà cho người trẻ" }]} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-green-100/90 text-green-800 text-sm font-bold tracking-wide border border-green-200">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span>Trà Việt cho người trẻ — dễ pha, dễ uống</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-stone-900 leading-[1.12] tracking-tight">
                Trà cho người trẻ.
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-green-600 via-green-600 to-green-500">
                  Dễ pha, tự chọn độ ngọt,
                </span>
                pha gọn, không cầu kỳ.
              </h1>

              <p className="text-stone-600 text-base sm:text-lg leading-relaxed max-w-xl font-normal">
                Không cần dụng cụ cầu kỳ. SIPVY gợi ý cách pha trà Việt theo phong cách <strong>cold brew ủ lạnh, trà xanh đá và trà sữa mộc</strong> — gọn, đẹp mắt trên bàn làm việc và hợp gu người trẻ.
              </p>

              {/* Visual Micro Chips */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                <span className="px-3.5 py-1.5 bg-white border border-stone-200 rounded-xl text-sm text-stone-800 font-semibold flex items-center gap-2 shadow-2xs">
                  <span className="relative w-5 h-5 rounded-md overflow-hidden shrink-0">
                    <Image
                      src="/art/cat-xanh.svg"
                      alt=""
                      fill
                      sizes="20px"
                      className="object-cover"
                    />
                  </span>
                  Cold brew tủ lạnh qua đêm
                </span>
                <span className="px-3.5 py-1.5 bg-white border border-stone-200 rounded-xl text-sm text-stone-800 font-semibold flex items-center gap-2 shadow-2xs">
                  <span className="relative w-5 h-5 rounded-md overflow-hidden shrink-0">
                    <Image
                      src="/art/cat-o-long.svg"
                      alt=""
                      fill
                      sizes="20px"
                      className="object-cover"
                    />
                  </span>
                  Pha nhanh tại bàn làm việc
                </span>
                <span className="px-3.5 py-1.5 bg-white border border-stone-200 rounded-xl text-sm text-stone-800 font-semibold flex items-center gap-2 shadow-2xs">
                  <span className="relative w-5 h-5 rounded-md overflow-hidden shrink-0">
                    <Image
                      src="/art/cat-thao-moc.svg"
                      alt=""
                      fill
                      sizes="20px"
                      className="object-cover"
                    />
                  </span>
                  Có gói thử 20g để thử trước
                </span>
              </div>

              {/* CTA Buttons */}
              <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <Button asChild size="lg" className="h-12 rounded-xl bg-green-700 hover:bg-green-800 text-white font-bold text-sm shadow-md shadow-green-600/20 px-7">
                  <a href="#mood-matcher">
                    Chọn trà theo Mood hôm nay
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 rounded-xl border-stone-300 bg-white hover:bg-stone-50 text-stone-900 font-bold text-sm px-7">
                  <a href="#products">Xem sản phẩm</a>
                </Button>
              </div>

              {/* Social Proof Bar */}
              <div className="pt-5 border-t border-stone-100 flex items-center gap-4">
                <div className="text-sm text-stone-600">
                  <p>
                    <span className="font-bold text-stone-900">Góc làm việc của bạn</span> có thể thêm một bình cold brew
                  </p>
                  <p className="text-xs text-stone-500">Chọn trà theo tâm trạng, chuẩn bị trong vài phút</p>
                </div>
              </div>
            </div>

            {/* Right Card Visual */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="absolute -inset-2 bg-gradient-to-r from-green-300 to-green-300 rounded-3xl blur-xl opacity-30" />
                
                <div className="relative bg-white p-4 sm:p-5 rounded-3xl shadow-xl border border-stone-200/80 overflow-hidden">
                  <div className="relative h-[380px] sm:h-[420px] rounded-2xl overflow-hidden group">
                    <Image
                      src="/art/story.svg"
                      alt="Ly Cold Brew Trà thảo mộc tươi mát"
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 500px"
                      className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-transparent to-transparent" />
                    
                    <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full text-sm font-bold text-stone-900 flex items-center gap-2 shadow-sm">
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500" /> Cold Brew Oolong
                    </div>

                    <div className="absolute top-4 right-4 bg-green-700 text-white px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider">
                      Gợi ý hôm nay
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <span className="text-sm tracking-wider uppercase text-green-300 font-bold">
                        Khoảnh khắc 14:00
                      </span>
                      <h2 className="text-xl font-bold mt-0.5">Chiều làm việc, một ly trà ủ lạnh</h2>
                      <div className="mt-2 text-sm text-stone-200">
                        Chuẩn bị vài phút tối hôm trước — sáng mai có ngay
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 p-3.5 bg-green-50/70 rounded-2xl flex items-center justify-between border border-green-200/60">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-green-200">
                        <Image
                          src="/art/cat-sen.svg"
                          alt=""
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-stone-900">Cách pha Cold Brew siêu dễ</div>
                        <div className="text-xs text-stone-600">Cho lá trà vào nước lạnh → bỏ ngăn mát 6-8h</div>
                      </div>
                    </div>
                    <a href="#recipe" className="text-sm font-bold text-green-700 hover:text-green-800 hover:underline">
                      Xem ngay
                    </a>
                  </div>
                </div>

                <div className="absolute -bottom-5 -left-5 bg-stone-900 text-white w-24 h-24 rounded-full p-2 flex flex-col items-center justify-center text-center shadow-xl border-4 border-white">
                  <span className="text-xs uppercase tracking-wider font-semibold text-green-400">Trà Việt</span>
                  <span className="text-sm font-extrabold text-white">SIPVY</span>
                  <span className="text-xs text-stone-400">Dễ pha</span>
                </div>
              </div>
            </div>

          </div>
        </StorefrontContainer>
      </section>

      {/* ============ INTERACTIVE 1: MOOD MATCHER ============ */}
      <MoodMatcher />

      {/* ============ INTERACTIVE 3: QUICK RECIPES ============ */}
      <QuickRecipes />

      {/* ============ PRODUCTS RAIL FROM DATABASE ============ */}
      <ProductRail
        id="products"
        className="bg-stone-50 border-t border-stone-200"
        eyebrow="Gợi ý cho bạn"
        title="Trà dễ pha cho bàn làm việc"
        description="Chọn theo gu, pha nhanh tại nhà hoặc tại văn phòng"
      >
        {displayProducts.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-stone-600">Sản phẩm đang được cập nhật...</p>
            <Link href="/san-pham" className="mt-2 inline-block text-green-700 hover:underline font-semibold text-sm">
              Xem toàn bộ sản phẩm →
            </Link>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {displayProducts.map((item) => (
              <li key={item.slug}>
                <ProductCard item={item} />
              </li>
            ))}
          </ul>
        )}
      </ProductRail>

      {/* ============ FAQ SECTION ============ */}
      <section id="faq" className="py-16 bg-stone-50 border-t border-stone-200">
        <StorefrontContainer className="max-w-3xl">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900">Những câu hỏi thường gặp</h2>
            <p className="text-sm text-stone-500 mt-1">Vài câu hỏi hay gặp khi bắt đầu pha trà</p>
          </div>

          <Accordion type="single" collapsible className="space-y-3">
            <AccordionItem value="faq-1" className="bg-white px-5 rounded-2xl border border-stone-200/80">
              <AccordionTrigger className="text-sm font-bold text-stone-900 hover:no-underline">
                Uống trà buổi tối có sao không?
              </AccordionTrigger>
              <AccordionContent className="text-sm text-stone-600 leading-relaxed pt-1 pb-4">
                Trà làm từ lá trà (xanh, oolong, đen) có caffeine, lượng khác nhau tuỳ loại và cách pha. Nếu bạn nhạy cảm với caffeine, hãy uống sớm trong ngày hoặc chọn trà thảo mộc không chứa lá trà; kiểm tra thành phần ở trang sản phẩm hoặc hỏi SIPVY qua hotline.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-2" className="bg-white px-5 rounded-2xl border border-stone-200/80">
              <AccordionTrigger className="text-sm font-bold text-stone-900 hover:no-underline">
                Nên bắt đầu với loại nào?
              </AccordionTrigger>
              <AccordionContent className="text-sm text-stone-600 leading-relaxed pt-1 pb-4">
                Nếu chưa biết mình hợp vị nào, bạn thử Hộp khám phá 4 vị hoặc một gói thử 20g. Mỗi gói pha được khoảng 2–4 lần, đủ để chọn trước khi mua gói lớn. Vẫn phân vân thì nhắn SIPVY qua hotline hoặc chat.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-3" className="bg-white px-5 rounded-2xl border border-stone-200/80">
              <AccordionTrigger className="text-sm font-bold text-stone-900 hover:no-underline">
                Giao hàng trong bao lâu?
              </AccordionTrigger>
              <AccordionContent className="text-sm text-stone-600 leading-relaxed pt-1 pb-4">
                Thời gian giao dự kiến 2–5 ngày làm việc trên toàn quốc, sau 1 ngày xử lý đơn. Khi nhận hàng, bạn nên kiểm tra số kiện và tình trạng hộp; nếu có vấn đề, chụp ảnh và báo SIPVY trong 24 giờ. Chi tiết xem ở Chính sách vận chuyển.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </StorefrontContainer>
      </section>

      {/* ============ CTA ============ */}
      <section className="py-16 md:py-20 bg-stone-900 text-white border-t border-stone-800">
        <StorefrontContainer className="max-w-2xl text-center">
          <Sparkles className="mx-auto mb-4 h-10 w-10 text-green-400" aria-hidden="true" />
          <h2 className="text-3xl font-extrabold mb-3">Chưa biết chọn gì?</h2>
          <p className="text-stone-300 text-sm leading-relaxed mb-8">
            Chọn trà theo tâm trạng hôm nay, hoặc xem toàn bộ sản phẩm và bắt đầu từ mức giá dễ nhất.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="h-12 rounded-xl bg-green-500 hover:bg-green-400 text-stone-950 font-bold px-7">
              <a href="#mood-matcher">Chọn trà theo tâm trạng</a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-xl border-stone-700 bg-transparent text-white hover:bg-white/10 px-7">
              <Link href="/san-pham">Khám phá toàn bộ sản phẩm</Link>
            </Button>
          </div>
        </StorefrontContainer>
      </section>
    </div>
  )
}
