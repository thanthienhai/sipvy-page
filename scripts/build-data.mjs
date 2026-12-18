// Chuyển data/seed-data.json (nguồn gốc từ hệ thống SIPVY) sang data/products.json
// đúng kiểu `Product` mà giao diện đang dùng. Chạy: npm run build:data
import { existsSync, readFileSync, writeFileSync } from "node:fs"

const seed = JSON.parse(readFileSync(new URL("../data/seed-data.json", import.meta.url), "utf8"))
// Danh mục chủ đích (chọn, đặt tên, gắn thẻ, thêm sản phẩm mới): xem data/catalog.json.
const catalog = JSON.parse(readFileSync(new URL("../data/catalog.json", import.meta.url), "utf8"))
const NOW = "2026-01-01T00:00:00.000Z"

// Ảnh sản phẩm đã duyệt nằm trong catalog.productImages (public/products/<slug>.webp) và được ưu tiên
// hơn ảnh seed/newProducts. FALLBACK_BY_CATEGORY chỉ còn là lưới an toàn cho sản phẩm chưa có ảnh riêng
// (ví dụ khi thêm slug mới vào keep mà chưa bổ sung productImages).
const FALLBACK_BY_CATEGORY = {
  "tra-shan-tuyet": "/san-pham-noi-bat/co-thu.jpg",
  "tra-o-long": "/san-pham-noi-bat/o-long.jpg",
  "tra-sen": "/san-pham-noi-bat/sen-tay-ho.jpeg",
  "tra-xanh": "/san-pham-noi-bat/tra-lai.jpg",
  "tra-thao-moc": "/banner/hieu-ve-tra.jpg",
  "phu-kien-tra": "/placeholder.jpg",
}
const fixImage = (url, categoryId) =>
  url.includes("images.unsplash.com") ? FALLBACK_BY_CATEGORY[categoryId] : url


// ---- Định vị "trà cho người trẻ": bỏ từ so sánh tuyệt đối, công dụng sức khỏe (xem docs/brand-guideline.md).
// Chỉ áp dụng khi build; data/seed-data.json (nguồn) giữ nguyên.
const nfc = (t) => String(t).normalize("NFC")
const re = (parts, flags) => new RegExp(parts.map(nfc).join(""), flags)
const STRIP_WORDS = re([String.raw`\s+(Thượng Hạng|Cao Cấp|Tinh Xảo)`], "g")
const MAU_SO = re([String.raw`\s+Mẫu\s+Số\s+(\d+)$`])
const SO = re([String.raw`\s+Số\s+(\d+)$`])
const cleanName = (name) =>
  nfc(name)
    .replace(STRIP_WORDS, "")
    .replace(MAU_SO, " Mẫu $1")
    .replace(SO, " — Loại $1")
    .trim()

const DESCRIPTION_BY_CATEGORY = {
  "tra-shan-tuyet": "Trà Shan Tuyết hái từ những cây chè cổ thụ trên núi cao Tây Bắc. Hậu ngọt, dễ pha một ấm hay một bình lớn.",
  "tra-xanh": "Trà xanh Tân Cương Thái Nguyên với hương cốm non, vị chát nhẹ và hậu ngọt. Pha nhanh, hợp uống lúc làm việc.",
  "tra-o-long": "Trà Ô Long lên men bán phần, hương hoa cỏ nhẹ và vị ngọt dịu. Uống nóng hay ủ lạnh đều hợp.",
  "tra-sen": "Trà Sen ướp thủ công với hoa sen tươi, hương sen thanh nhẹ. Một món trà Việt dễ uống cho buổi chiều.",
  "tra-thao-moc": "Trà thảo mộc hương thơm nhẹ, không chứa trà, dễ uống vào buổi tối. Hãm nóng và thưởng thức chậm.",
}
const ADVICE = re([String.raw`\s*Sự lựa chọn hoàn hảo cho không gian trà đạo\.`])
const cleanDescription = (text, categoryId) =>
  DESCRIPTION_BY_CATEGORY[categoryId] ??
  nfc(text || "")
    .replace(ADVICE, "")
    .replace(nfc("Bộ chén tống cao cấp"), nfc("Bộ chén tống"))
    .replace(nfc("chế tác thủ công tinh xảo"), nfc("chế tác thủ công"))
    .trim()
// Thảo mộc: dữ liệu gốc ghi "Thành phần: trà tự nhiên", mâu thuẫn với mô tả "không chứa lá trà"; bỏ dòng này tới khi có thành phần thật.
const isHerbalComposition = (categoryId, spec) => categoryId === "tra-thao-moc" && spec.label === "Thành phần"
const cleanSpec = (spec) => ({ ...spec, value: nfc(spec.value).replace(/^100%\s+/, "").replace(nfc("Gốm sứ cao cấp/Tử sa"), nfc("Gốm sứ / Tử sa")) })

// ---- Chọn và chỉnh sản phẩm theo data/catalog.json
const keep = new Set(catalog.keep ?? [])
const bySlug = Object.fromEntries(seed.products.map((p) => [p.slug, p]))

// Sản phẩm gốc: chỉ giữ slug trong `keep` (nếu keep rỗng thì giữ hết); bỏ giá gạch của dữ liệu gốc
// (gạch ở 52/52 sản phẩm, sai ở biến thể 200g/500g). Giảm giá chỉ lấy từ `promos`.
const keepOrder = [...keep]
const byKeepOrder = (a, b) => keepOrder.indexOf(a.slug) - keepOrder.indexOf(b.slug)
const curated = seed.products
  .filter((p) => keep.size === 0 || keep.has(p.slug))
  .sort(keep.size === 0 ? () => 0 : byKeepOrder)
  .map((p) => {
    const o = catalog.overrides?.[p.slug] ?? {}
    const promo = catalog.promos?.[p.slug] ?? {}
    // priceOverrides: đổi giá một biến thể gốc ({ slug: { "100g": 120000 } }). extraWeights: thêm gói mới ({ slug: [{ weight, price }] }).
    // Cả hai nằm trong data/catalog.json, không sửa data/seed-data.json (nguồn gốc).
    const priceOv = catalog.priceOverrides?.[p.slug] ?? {}
    const extra = catalog.extraWeights?.[p.slug] ?? []
    for (const key of Object.keys(priceOv)) {
      if (!(p.weights ?? []).some((w) => w.weight === key)) {
        console.error(`LỖI catalog.priceOverrides: ${p.slug} không có biến thể ${key}`)
        process.exit(1)
      }
    }
    const grams = (w) => parseFloat(String(w.weight).replace(/[^\d.]/g, "")) || 0
    const weights = [
      ...(p.weights ?? []).map((w) => ({ ...w, price: priceOv[w.weight] ?? w.price })),
      ...extra.map((e) => ({ weight: e.weight, price: e.price, boxType: "standard" })),
    ]
      .map((w) => ({ ...w, originalPrice: promo[w.weight] }))
      .sort((a, b) => grams(a) - grams(b))
    return {
      ...p,
      ...(o.name ? { name: o.name } : {}),
      originalPrice: weights[0]?.originalPrice,
      weights,
      _note: o.note,
      _tags: o.tags,
      _featured: o.featured,
      _provisional: o.provisional,
      _serving: o.servingGrams,
      _profile: o.profile,
    }
  })

// Sản phẩm mới (gói thử, hộp quà). `brewFrom`: mượn hướng dẫn pha và thông số của một sản phẩm gốc.
const added = (catalog.newProducts ?? []).map((n) => {
  const ref = n.brewFrom ? bySlug[n.brewFrom] : undefined
  return {
    ...n,
    specifications: n.specifications ?? ref?.specifications ?? [],
    brewingInstructions: n.brewingInstructions ?? ref?.brewingInstructions ?? [],
    _profileCategory: ref?.categoryId,
    _tags: n.tags,
    _featured: n.featured,
    _provisional: n.provisional,
  }
})

const GIFT_CATEGORIES = new Set(["qua-tang"])
const sourceProducts = [...added, ...curated]
const usedCategories = new Set(sourceProducts.map((p) => p.categoryId))
// Danh mục mới (Dùng thử, Hộp quà) đứng đầu để bộ lọc ở trang sản phẩm hiện chúng trước.
const categories = [...(catalog.newCategories ?? []), ...seed.categories]
  .filter((c) => usedCategories.has(c.slug))
  .map((c) => ({ id: c.slug, name: c.name, slug: c.slug }))
const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]))

const products = sourceProducts.map((p) => {
  const weights = p.weights?.length ? p.weights : [{ weight: "default", price: p.price }]
  const variants = weights.map((w, i) => ({
    id: `${p.slug}:${i}`,
    weight: w.weight,
    boxType: w.boxType || "standard",
    sku: `${p.slug}-${w.weight}-${w.boxType || "standard"}`.toUpperCase().replace(/[^A-Z0-9]+/g, "-"),
    price: w.price,
    originalPrice: w.originalPrice ?? p.originalPrice,
    stockQuantity: 100,
    inStock: true,
    status: "ACTIVE",
  }))
  const spec = (labels) => p.specifications?.find((s) => labels.includes(s.label))?.value
  return {
    id: p.slug,
    name: cleanName(p.name),
    slug: p.slug,
    description: [cleanDescription(p.shortDescription, p.categoryId), p._note].filter(Boolean).join(" "),
    shortDescription: [cleanDescription(p.shortDescription, p.categoryId), p._note].filter(Boolean).join(" "),
    price: Math.min(...variants.map((v) => v.price)),
    originalPrice: p.originalPrice,
    origin: spec(["Xuất xứ"]),
    shelfLife: spec(["Hạn sử dụng", "HSD"]),
    storageInstructions: spec(["Bảo quản"]),
    // Thumbnail tối giản cho ngữ cảnh ảnh nhỏ (combo); trống thì giao diện fallback ảnh chính.
    thumbnail: catalog.productThumbnails?.[p.slug],
    images: [
      ...new Set(
        (catalog.productImages?.[p.slug] ? [catalog.productImages[p.slug]] : p.images).map((url) =>
          fixImage(url, p.categoryId),
        ),
      ),
    ].map((url, i) => ({
      id: `${p.slug}:img${i}`,
      url,
      alt: `Ảnh minh họa sản phẩm ${cleanName(p.name)}`,
      isPrimary: i === 0,
    })),
    category: catBySlug[p.categoryId],
    weight: variants,
    variants,
    inStock: true,
    stockQuantity: 100,
    specifications: (p.specifications ?? []).filter((s) => !isHerbalComposition(p.categoryId, s)).map(cleanSpec),
    brewingInstructions: p.brewingInstructions ?? [],
    reviews: [],
    relatedProducts: [],
    tags: p._tags ?? [],
    profile: GIFT_CATEGORIES.has(p.categoryId) || p.brewFrom === undefined && p.categoryId === "dung-thu" ? undefined : (p._profile ?? catalog.categoryProfiles?.[p._profileCategory ?? p.categoryId]),
    servingGrams: catalog.servingGrams && !GIFT_CATEGORIES.has(p.categoryId) ? (p._serving ?? catalog.servingGrams) : undefined,
    featured: Boolean(p._featured),
    createdAt: NOW,
    updatedAt: NOW,
  }
})

// "Nổi bật": lấy từ data/catalog.json. Nếu catalog chưa đánh dấu cái nào thì rơi về cách cũ
// (2 sản phẩm đầu của mỗi nhóm trà, bỏ phụ kiện).
if (!products.some((p) => p.featured)) {
  const seen = {}
  for (const p of products) {
    if (p.category.slug === "phu-kien-tra") continue
    seen[p.category.slug] = (seen[p.category.slug] ?? 0) + 1
    if (seen[p.category.slug] <= 2) p.featured = true
  }
}

// ---- Kiểm tra dữ liệu: giá gạch phải lớn hơn giá bán, slug không trùng.
const problems = []
const slugs = new Set()
for (const p of products) {
  if (slugs.has(p.slug)) problems.push(`slug trùng: ${p.slug}`)
  slugs.add(p.slug)
  const productImage = catalog.productImages?.[p.slug]
  if (!productImage) {
    problems.push(`${p.slug}: thiếu ảnh trong catalog.productImages`)
  } else if (!existsSync(new URL(`../public${productImage}`, import.meta.url))) {
    problems.push(`${p.slug}: không tìm thấy file ảnh public${productImage}`)
  }
  const productThumbnail = catalog.productThumbnails?.[p.slug]
  if (productThumbnail && !existsSync(new URL(`../public${productThumbnail}`, import.meta.url))) {
    problems.push(`${p.slug}: không tìm thấy file thumbnail public${productThumbnail}`)
  }
  // Gói lớn hơn không được đắt hơn theo từng gram so với gói nhỏ hơn (cùng sản phẩm, cùng loại hộp).
  const gramsOf = (v) => parseFloat(String(v.weight).replace(/[^\d.]/g, "")) || 0
  const sized = p.variants.filter((v) => gramsOf(v) > 0 && v.boxType === "standard").sort((a, b) => gramsOf(a) - gramsOf(b))
  for (let i = 1; i < sized.length; i++) {
    if (sized[i].price / gramsOf(sized[i]) > sized[i - 1].price / gramsOf(sized[i - 1]) + 1e-9) {
      problems.push(`${p.slug}: ${sized[i].weight} đắt hơn ${sized[i - 1].weight} tính theo gram`)
    }
  }
  for (const v of p.variants) {
    if (v.originalPrice != null && v.originalPrice <= v.price) {
      problems.push(`${p.slug} (${v.weight}): giá gạch ${v.originalPrice} không lớn hơn giá bán ${v.price}`)
    }
  }
}
for (const slug of Object.keys(catalog.productImages ?? {})) {
  if (!slugs.has(slug)) problems.push(`catalog.productImages: slug không tồn tại trong danh mục: ${slug}`)
}
for (const slug of Object.keys(catalog.productThumbnails ?? {})) {
  if (!slugs.has(slug)) problems.push(`catalog.productThumbnails: slug không tồn tại trong danh mục: ${slug}`)
}
// Hộp khám phá phải rẻ hơn tổng 4 gói thử lẻ (nếu không, mua lẻ có lợi hơn mua hộp).
{
  const box = products.find((p) => p.slug === "hop-kham-pha-4-vi")
  const singles = products.filter((p) => p.slug.startsWith("goi-thu-"))
  if (box && singles.length === 4) {
    const sum = singles.reduce((t, p) => t + p.price, 0)
    if (box.price >= sum) problems.push(`hop-kham-pha-4-vi: giá ${box.price} không rẻ hơn tổng 4 gói thử lẻ ${sum}`)
  }
}
if (problems.length) {
  console.error("LỖI dữ liệu:\n- " + problems.join("\n- "))
  process.exit(1)
}

// ---- Chuyển hướng cho trang sản phẩm cũ đã ẩn: về sản phẩm cùng dòng có giá gần nhất, hoặc /san-pham.
// (Trang tĩnh không có máy chủ nên mỗi slug cũ được dựng thành một trang nhỏ tự chuyển hướng.)
const redirects = {}
for (const old of seed.products) {
  if (slugs.has(old.slug)) continue
  const oldPrice = old.weights?.[0]?.price ?? old.price
  const sameLine = products
    .filter((p) => p.category.slug === old.categoryId)
    .sort((a, b) => Math.abs(a.price - oldPrice) - Math.abs(b.price - oldPrice))
  redirects[old.slug] = sameLine[0]?.slug ?? null
}

writeFileSync(new URL("../data/products.json", import.meta.url), JSON.stringify({ categories, products, redirects }, null, 2))
console.log(`OK: ${categories.length} danh mục, ${products.length} sản phẩm, ${products.filter((p) => p.featured).length} nổi bật`)

const provisional = sourceProducts.filter((p) => p._provisional)
if (provisional.length) {
  console.warn(
    `CẢNH BÁO: ${provisional.length}/${products.length} sản phẩm đang dùng giá trị TẠM (tên, giá, nội dung hộp, ảnh). ` +
      `Chủ shop cần xác nhận trước khi bán: xem docs/giai-doan-0-quyet-dinh.md`,
  )
}
