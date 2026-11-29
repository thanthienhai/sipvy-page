// Tạo 4 ảnh đồ hoạ minh hoạ quy cách cho Hộp khám phá 4 vị và 3 Hộp quà
// (dùng tạm khi chưa có ảnh chụp lô hàng thật; 100% vector + logo SIPVY, không dùng ảnh bên khác).
// Chạy: node scripts/make-product-graphics.mjs
import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"

const root = path.resolve(import.meta.dirname, "..")
const outDir = path.join(root, "public", "products")
fs.mkdirSync(outDir, { recursive: true })

const FONT = "Segoe UI, Arial, Helvetica, sans-serif"

function pouch(x, y, w, h, color, darkColor, label, weight) {
  const rx = 16
  return `
    <g transform="translate(${x} ${y})">
      <rect x="4" y="8" width="${w}" height="${h}" rx="${rx}" fill="#000000" opacity="0.08"/>
      <rect width="${w}" height="${h}" rx="${rx}" fill="${color}"/>
      <path d="M0 ${rx} Q0 0 ${rx} 0 H${w - rx} Q${w} 0 ${w} ${rx} V40 H0 Z" fill="${darkColor}"/>
      <line x1="12" y1="26" x2="${w - 12}" y2="26" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="4 4"/>
      <rect x="14" y="54" width="${w - 28}" height="${h - 74}" rx="10" fill="#ffffff" fill-opacity="0.94"/>
      <text x="${w / 2}" y="${h / 2 + 2}" text-anchor="middle" font-family="${FONT}" font-size="22" font-weight="700" fill="${darkColor}">${label}</text>
      <text x="${w / 2}" y="${h / 2 + 34}" text-anchor="middle" font-family="${FONT}" font-size="18" font-weight="600" fill="#57534e">${weight}</text>
    </g>
  `
}

function cardSvg({ bg, blob1, blob2, accent, titleColor, title, subtitle, badgeText, badgeWidth = 320, innerSvg }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">
    <defs>
      <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="${blob1}"/>
      </linearGradient>
    </defs>
    <rect width="1000" height="1000" fill="url(#bgGrad)"/>
    <circle cx="860" cy="170" r="220" fill="${blob2}" opacity="0.55"/>
    <circle cx="130" cy="860" r="200" fill="${blob2}" opacity="0.45"/>

    <!-- Header bar (leaves top-left clear for storefront 'Nổi bật' badge) -->
    <g transform="translate(500 96)">
      <rect x="${-badgeWidth / 2}" y="-26" width="${badgeWidth}" height="44" rx="22" fill="#ffffff" fill-opacity="0.88" stroke="${accent}" stroke-opacity="0.28" stroke-width="2"/>
      <text x="0" y="4" text-anchor="middle" font-family="${FONT}" font-size="20" font-weight="700" letter-spacing="1.5" fill="${accent}">${badgeText}</text>
    </g>

    <text x="500" y="182" text-anchor="middle" font-family="${FONT}" font-size="50" font-weight="800" fill="${titleColor}">${title}</text>
    <text x="500" y="226" text-anchor="middle" font-family="${FONT}" font-size="26" font-weight="500" fill="#44403c">${subtitle}</text>

    ${innerSvg}

    <!-- Subtle disclosure pill -->
    <g transform="translate(500 936)">
      <rect x="-165" y="-22" width="330" height="40" rx="20" fill="#ffffff" fill-opacity="0.82"/>
      <text x="0" y="5" text-anchor="middle" font-family="${FONT}" font-size="18" font-weight="600" fill="#57534e">Hình minh hoạ quy cách hộp</text>
    </g>
  </svg>`
}

function greetingCard(x, y, rot, borderColor, titleColor, heading, line) {
  return `
    <g transform="translate(${x} ${y}) rotate(${rot})">
      <rect x="4" y="8" width="226" height="146" rx="14" fill="#000000" opacity="0.1"/>
      <rect width="226" height="146" rx="14" fill="#fffdf8" stroke="${borderColor}" stroke-width="3"/>
      <circle cx="196" cy="30" r="13" fill="${borderColor}" opacity="0.22"/>
      <path d="M189 30c5-7 13-7 18 0c-5 7-13 7-18 0Z" fill="${titleColor}"/>
      <text x="20" y="48" font-family="${FONT}" font-size="19" font-weight="700" fill="${titleColor}">${heading}</text>
      <line x1="20" y1="74" x2="202" y2="74" stroke="#d6d3d1" stroke-width="3" stroke-linecap="round"/>
      <line x1="20" y1="98" x2="178" y2="98" stroke="#d6d3d1" stroke-width="3" stroke-linecap="round"/>
      <text x="20" y="126" font-family="${FONT}" font-size="16" font-weight="600" fill="#78716c">${line}</text>
    </g>
  `
}

const specs = [
  {
    file: "hop-kham-pha-4-vi.png",
    svg: cardSvg({
      bg: "#f2f8ec",
      blob1: "#e4f0d8",
      blob2: "#cfe6b8",
      accent: "#166534",
      titleColor: "#14532d",
      badgeText: "SIPVY · DÙNG THỬ",
      title: "Hộp khám phá 4 vị",
      subtitle: "4 gói 20g · Pha được 2–4 lần mỗi gói",
      innerSvg: `
        <!-- Box tray -->
        <rect x="90" y="280" width="820" height="540" rx="34" fill="#ffffff" fill-opacity="0.9" stroke="#166534" stroke-opacity="0.22" stroke-width="4"/>
        <rect x="114" y="304" width="772" height="492" rx="24" fill="#f7faf3"/>
        ${pouch(138, 340, 166, 360, "#dcfce7", "#14532d", "Shan Tuyết", "20g")}
        ${pouch(324, 340, 166, 360, "#ecfccb", "#3f6212", "Trà Xanh", "20g")}
        ${pouch(510, 340, 166, 360, "#fef3c7", "#92400e", "Ô Long", "20g")}
        ${pouch(696, 340, 166, 360, "#fce7f3", "#9d174d", "Trà Sen", "20g")}
        <text x="500" y="756" text-anchor="middle" font-family="${FONT}" font-size="22" font-weight="600" fill="#166534">Thử trước 4 sắc trà Việt quen thuộc · 165.000₫</text>
      `,
    }),
  },
  {
    file: "hop-qua-tang-ban.png",
    svg: cardSvg({
      bg: "#f5f8f0",
      blob1: "#e9f2df",
      blob2: "#fde68a",
      accent: "#166534",
      titleColor: "#14532d",
      badgeText: "QUÀ TẶNG · 199.000₫",
      title: "Hộp quà Tặng bạn",
      subtitle: "Ô long 40g + Trà xanh 40g + Thiệp lời nhắn",
      innerSvg: `
        <rect x="140" y="286" width="720" height="530" rx="34" fill="#ffffff" stroke="#15803d" stroke-opacity="0.25" stroke-width="4"/>
        <rect x="164" y="310" width="672" height="482" rx="24" fill="#fafcf7"/>
        ${pouch(205, 346, 200, 370, "#fef3c7", "#b45309", "Ô Long", "40g")}
        ${pouch(435, 346, 200, 370, "#dcfce7", "#15803d", "Trà Xanh", "40g")}
        ${greetingCard(615, 515, 6, "#16a34a", "#166534", "Thiệp lời nhắn", "Ghi tên người nhận")}
        <text x="500" y="760" text-anchor="middle" font-family="${FONT}" font-size="21" font-weight="600" fill="#3f6212">Gọn nhẹ, dễ pha · Sinh nhật, tân gia, tốt nghiệp</text>
      `,
    }),
  },
  {
    file: "hop-qua-tang-nguoi-thuong.png",
    svg: cardSvg({
      bg: "#fdf4f5",
      blob1: "#fae6ea",
      blob2: "#fecdd3",
      accent: "#9f1239",
      titleColor: "#881337",
      badgeText: "QUÀ TẶNG · 399.000₫",
      badgeWidth: 340,
      title: "Hộp quà Tặng người thương",
      subtitle: "3 gói 50g (Ô long, Trà sen, Trà xanh) + Thiệp",
      innerSvg: `
        <rect x="86" y="286" width="828" height="530" rx="34" fill="#ffffff" stroke="#be123c" stroke-opacity="0.24" stroke-width="4"/>
        <rect x="110" y="310" width="780" height="482" rx="24" fill="#fff9fa"/>
        ${pouch(134, 342, 166, 360, "#fef3c7", "#b45309", "Ô Long", "50g")}
        ${pouch(318, 342, 166, 360, "#fce7f3", "#9d174d", "Trà Sen", "50g")}
        ${pouch(502, 342, 166, 360, "#dcfce7", "#15803d", "Trà Xanh", "50g")}
        ${greetingCard(668, 480, 4, "#fb7185", "#9f1239", "Thiệp riêng", "Lời nhắn của bạn")}
        <text x="500" y="760" text-anchor="middle" font-family="${FONT}" font-size="21" font-weight="600" fill="#881337">Hộp chỉn chu · Kỷ niệm, cảm ơn, đồng nghiệp</text>
      `,
    }),
  },
  {
    file: "hop-qua-bieu-bo-me.png",
    svg: cardSvg({
      bg: "#fbf6e8",
      blob1: "#f4ebd3",
      blob2: "#fde68a",
      accent: "#92400e",
      titleColor: "#14532d",
      badgeText: "QUÀ BIẾU HỘP CỨNG · 699.000₫",
      badgeWidth: 440,
      title: "Hộp quà Biếu bố mẹ",
      subtitle: "Shan Tuyết Tuyển chọn 100g + Trà Sen 50g + Thiệp",
      innerSvg: `
        <!-- Rigid box with warm gold rim -->
        <rect x="106" y="282" width="788" height="538" rx="32" fill="#14532d"/>
        <rect x="120" y="296" width="760" height="510" rx="24" fill="#fcfaf2" stroke="#d97706" stroke-width="3"/>
        ${pouch(156, 336, 224, 386, "#dcfce7", "#14532d", "Shan Tuyết", "Tuyển chọn 100g")}
        ${pouch(404, 348, 200, 374, "#fce7f3", "#9d174d", "Trà Sen", "Quà biếu 50g")}
        ${greetingCard(634, 484, 4, "#d97706", "#92400e", "Thiệp biếu tặng", "Miễn phí giao hàng")}
        <text x="500" y="768" text-anchor="middle" font-family="${FONT}" font-size="21" font-weight="700" fill="#92400e">Hộp cứng trang nhã · Giao thẳng tới người nhận</text>
      `,
    }),
  },
]

const logo = await sharp(path.join(root, "public", "logo.png"))
  .resize(56, 56)
  .png()
  .toBuffer()

for (const item of specs) {
  const target = path.join(outDir, item.file)
  await sharp(Buffer.from(item.svg))
    .composite([{ input: logo, left: 904, top: 40 }])
    .png({ compressionLevel: 9 })
    .toFile(target)
  console.log("OK:", path.relative(root, target))
}
