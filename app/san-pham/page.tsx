import { Suspense } from "react"
import type { Metadata } from "next"

import ProductCatalog from "@/components/storefront/product-catalog"
import { ProductGridSkeleton } from "@/components/storefront/loading-states"
import StorefrontContainer from "@/components/storefront/storefront-container"

export const metadata: Metadata = {
  title: "Sản phẩm trà | Shan Tuyết, Ô Long, Trà Sen",
  description:
    "Toàn bộ sản phẩm trà SIPVY: trà Shan Tuyết, trà xanh, ô long, trà sen. Dễ pha, dễ uống, đa dạng kích cỡ, giao hàng toàn quốc.",
  alternates: { canonical: "/san-pham/" },
  openGraph: {
    title: "Sản phẩm trà SIPVY",
    description: "Toàn bộ sản phẩm trà Việt SIPVY",
    url: "/san-pham/",
  },
}

// Bộ lọc/tìm kiếm đọc từ URL (?category=...&search=...) và chạy trên trình duyệt,
// nên cần Suspense cho useSearchParams khi xuất tĩnh.
export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <StorefrontContainer className="py-8">
          <ProductGridSkeleton />
        </StorefrontContainer>
      }
    >
      <ProductCatalog />
    </Suspense>
  )
}
