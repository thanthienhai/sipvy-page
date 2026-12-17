import Image from "next/image"
import type { Metadata } from "next"
import { ImageIcon } from "lucide-react"

import PageHeader from "@/components/storefront/page-header"
import StorefrontContainer from "@/components/storefront/storefront-container"
import { withBase } from "@/lib/config"
import { teaCredits, TEA_META, TEA_IDS, type TeaId } from "@/lib/data/tea-visuals"

export const metadata: Metadata = {
  title: "Nguồn ảnh và ghi công | SIPVY",
  description: "Danh sách tác giả, giấy phép và nguồn của các ảnh lá trà, hoa sen và thảo mộc được dùng trên website SIPVY.",
  alternates: { canonical: "/nguon-anh" },
  robots: { index: true, follow: true },
}

const isTeaId = (id: string): id is TeaId => (TEA_IDS as readonly string[]).includes(id)

export default function ImageCreditsPage() {
  const credits = teaCredits()

  return (
    <>
      <PageHeader
        breadcrumbs={[{ href: "/", label: "Trang chủ" }, { label: "Nguồn ảnh" }]}
        icon={<ImageIcon className="h-7 w-7" aria-hidden="true" />}
        title="Nguồn ảnh và ghi công"
        description="Các ảnh lá trà, hoa sen và thảo mộc trên website được chỉnh sửa từ ảnh do các tác giả chia sẻ theo giấy phép mở. Cảm ơn các tác giả dưới đây."
      />

      <StorefrontContainer className="py-10 md:py-14">
        <div className="max-w-3xl space-y-4 text-[15px] leading-relaxed text-stone-700">
          <p>
            Mỗi ảnh được SIPVY chỉnh sửa (tách nền, cắt, đổi kích thước) để đặt lên nền màu của trang. Bản gốc thuộc về tác giả; giấy phép của bản gốc
            được giữ nguyên và ghi cùng từng ảnh. Ảnh theo giấy phép CC BY-SA, nếu có, được đánh dấu: bản đã chỉnh sửa cũng được chia sẻ theo cùng giấy phép đó.
          </p>
          <p>
            Hình minh hoạ chỉ thể hiện hình dáng chung của từng loại trà; không đại diện cho một sản phẩm, vùng trồng hay lô hàng cụ thể.
          </p>
          <p>
            Một số ảnh trong danh sách dưới đây cũng là ảnh thô được SIPVY tách nền, cân màu và ghép cùng typography/mã màu để tạo ảnh sản phẩm SIPVY POP
            và NIGHT BREW, đồng thời ghép thành thumbnail tối giản (chỉ cụm lá trà thành phần) cho các hộp combo ở giỏ hàng và mục Mua kèm, và thành ô danh mục
            lá trà thật ở trang chủ. Riêng ảnh hỗn hợp thảo mộc khô trung tính dùng cho dòng Trà Thảo Mộc là ảnh của{" "}
            <span className="font-semibold text-stone-800">lil artsy</span> trên Pexels, theo{" "}
            <a href="https://www.pexels.com/license/" target="_blank" rel="noopener noreferrer" className="text-green-800 underline-offset-2 hover:underline">
              Pexels License
            </a>
            ; ảnh đã được cắt, cân màu và ghép vào thiết kế sản phẩm.{" "}
            <a
              href="https://www.pexels.com/photo/white-and-brown-ceramic-bowl-1793035/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-800 underline-offset-2 hover:underline"
            >
              Xem ảnh gốc trên Pexels
            </a>
            .
          </p>
          <p>
            Hồ sơ nguồn chi tiết theo từng ảnh sản phẩm (tác giả, giấy phép, URL nguồn và ghi chú chỉnh sửa) được lưu tại{" "}
            <a href={withBase("/products/manifest.json")} className="text-green-800 underline-offset-2 hover:underline">
              manifest ảnh sản phẩm
            </a>
            .
          </p>
        </div>

        {credits.length === 0 ? (
          <p className="mt-8 text-stone-600">Danh sách đang được cập nhật.</p>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {credits.map((c) => {
              const meta = isTeaId(c.id) ? TEA_META[c.id] : null
              return (
                <li key={c.file} className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-4">
                  <div className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl ${meta?.panel ?? "bg-stone-100"}`}>
                    <Image src={`/tea/${c.file}`} alt={c.alt} fill sizes="80px" className="object-contain p-1.5" />
                  </div>
                  <div className="min-w-0 text-sm">
                    <p className="font-semibold text-stone-900">{c.alt}</p>
                    <p className="mt-1 text-stone-600">
                      Tác giả: <span className="text-stone-800">{c.author || "không rõ"}</span>
                    </p>
                    <p className="text-stone-600">
                      Giấy phép:{" "}
                      {c.licenseUrl ? (
                        <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer" className="text-green-800 underline-offset-2 hover:underline">
                          {c.license}
                        </a>
                      ) : (
                        <span className="text-stone-800">{c.license || "xem nguồn"}</span>
                      )}
                      {c.shareAlike ? <span className="text-stone-500"> (chia sẻ tương tự)</span> : null}
                    </p>
                    {c.sourceUrl ? (
                      <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-green-800 underline-offset-2 hover:underline">
                        Xem ảnh gốc{c.source ? ` (${c.source})` : ""}
                      </a>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </StorefrontContainer>
    </>
  )
}
