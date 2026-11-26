"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"

import { getProductBySlug } from "@/lib/data/products"
import { formatVnd } from "@/lib/format"

interface Recipe {
  tag: string
  title: string
  desc: string
  time: string
  img: string
  thumb: string
  /** Slug trà dùng trong công thức; trang tự lấy tên và giá thật từ danh mục. */
  slug: string
  steps: string[]
}

const RECIPES: Recipe[] = [
  {
    tag: "Cold brew",
    title: "Cold Brew Ô Long Táo & Bạc Hà",
    desc: "Thức uống mát lạnh cho buổi chiều làm việc. Ủ lạnh cho vị êm, ít chát.",
    time: "Ủ 6-8 tiếng qua đêm",
    img: "/art/cat-xanh.svg",
    thumb: "/art/cat-o-long.svg",
    slug: "tra-tra-o-long-21",
    steps: [
      "Cho khoảng 8g trà ô long (lá rời) vào bình thuỷ tinh 500ml, hoặc vào túi lọc vải nếu bạn có.",
      "Rót nước lọc nguội hoặc nước suối đầy bình, đậy nắp kín.",
      "Để ngăn mát tủ lạnh 6-8 tiếng. Lọc bỏ lá trà, thêm vài lát táo, vài lá bạc hà và thưởng thức!",
    ],
  },
  {
    tag: "Trà xanh đá",
    title: "Trà Xanh Đá Chanh Mật Ong",
    desc: "Trà xanh pha đậm rồi đổ lên đá, thơm cốm non, chua nhẹ và ngọt dịu. Xong trong chưa đầy 5 phút.",
    time: "5 phút",
    img: "/art/cat-thao-moc.svg",
    thumb: "/art/cat-sen.svg",
    slug: "tra-tra-xanh-11",
    steps: [
      "Cho khoảng 6g trà xanh vào ly hoặc ấm, rót 150ml nước 80°C (đừng dùng nước sôi hẳn).",
      "Hãm 1-2 phút rồi lọc bỏ lá trà.",
      "Thêm 1 thìa mật ong, vài lát chanh và đổ lên cốc đầy đá. Khuấy nhẹ và uống ngay!",
    ],
  },
  {
    tag: "Trà sữa tại nhà",
    title: "Trà Sữa Shan Tuyết Mộc",
    desc: "Thoả cơn thèm trà sữa ngay tại nhà, tự chọn độ ngọt. Vị đậm từ lá trà Shan Tuyết quyện cùng sữa tươi.",
    time: "5 phút hãm nóng",
    img: "/art/story.svg",
    thumb: "/art/cat-shan-tuyet.svg",
    slug: "tra-tra-shan-tuyet-6",
    steps: [
      "Hãm khoảng 8g trà Shan Tuyết với 100ml nước nóng gần sôi trong 3-5 phút để lấy cốt trà đậm.",
      "Lọc bỏ lá trà, thêm mật ong hoặc đường tuỳ khẩu vị và khuấy tan.",
      "Thêm 100ml sữa tươi không đường và đá viên. Thơm đậm vị trà, uống ngay!",
    ],
  },
]

export default function QuickRecipes() {
  const [activeIdx, setActiveIdx] = useState(0)
  const current = RECIPES[activeIdx]
  const currentProduct = getProductBySlug(current.slug)

  return (
    <section id="recipe" className="py-16 md:py-24 bg-white border-t border-stone-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-sm uppercase tracking-[0.2em] font-extrabold text-green-700 block mb-2">
            Trở thành Barista tại bàn làm việc
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
            3 công thức dễ làm tại nhà
          </h2>
          <p className="text-stone-600 text-sm mt-2">
            Không cần máy móc hay quy trình rườm rà. Chọn công thức bạn thích để xem ngay cách làm:
          </p>
        </div>

        {/* Recipe Tabs with Visual Image Avatars */}
        <div className="flex justify-center gap-2 sm:gap-3 mb-8 flex-wrap">
          {RECIPES.map((recipe, idx) => {
            const isActive = idx === activeIdx
            return (
              <button
                key={recipe.title}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                  isActive
                    ? "bg-green-700 text-white shadow-sm"
                    : "bg-stone-50 border border-stone-200 text-stone-700 hover:bg-stone-100"
                }`}
              >
                <div className="relative w-5 h-5 rounded-md overflow-hidden shrink-0">
                  <Image
                    src={recipe.thumb}
                    alt=""
                    fill
                    sizes="24px"
                    className="object-cover"
                  />
                </div>
                <span>
                  {idx + 1}. {recipe.title.split(" ")[0]} {recipe.title.split(" ")[1]}
                </span>
              </button>
            )
          })}
        </div>

        {/* Display Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200 shadow-md">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            
            {/* Recipe Picture */}
            <div className="md:col-span-5 relative rounded-2xl overflow-hidden h-64 sm:h-80 bg-stone-100">
              <Image
                src={current.img}
                alt={current.title}
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                className="object-cover"
              />
              <div className="absolute bottom-3 left-3 bg-stone-900/70 backdrop-blur-md px-3 py-1 rounded-full text-xs text-white">
                Thời gian: <span>{current.time}</span>
              </div>
            </div>

            {/* Recipe Details */}
            <div className="md:col-span-7 space-y-4">
              <div className="inline-block px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm font-bold uppercase tracking-wider">
                {current.tag}
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
                {current.title}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed font-normal">
                {current.desc}
              </p>
              
              <div className="space-y-2.5 pt-2">
                <div className="text-sm font-bold uppercase text-stone-900 tracking-wider">
                  Các bước thực hiện:
                </div>
                <ol className="space-y-2 text-sm sm:text-sm text-stone-700">
                  {current.steps.map((st, i) => (
                    <li key={st} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-green-100 text-green-800 font-bold flex items-center justify-center shrink-0 text-sm mt-0.5">
                        {i + 1}
                      </span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {currentProduct && (
                <div className="pt-3">
                  <Link
                    href={`/san-pham/${currentProduct.slug}`}
                    className="inline-flex min-h-11 items-center rounded-full bg-green-800 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-900"
                  >
                    Mua đúng loại trà này · {formatVnd(currentProduct.price)}
                  </Link>
                  <p className="mt-1.5 text-sm text-stone-600">{currentProduct.name}</p>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>
    </section>
  )
}
