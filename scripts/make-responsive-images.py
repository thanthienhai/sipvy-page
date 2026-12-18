"""Tạo bản WebP nhiều kích cỡ cho các ảnh JPG/PNG đang dùng trên trang, để trình duyệt tải đúng cỡ cần.

Site xuất tĩnh không có máy chủ tối ưu ảnh, nên làm trước và commit kết quả.
Chạy: python scripts/make-responsive-images.py   (cần Pillow: pip install pillow)

Đầu ra:
  public/_r/<đường-dẫn-ảnh>-<rộng>.webp
  lib/responsive-images.json   { "/đường/dẫn/anh.jpg": [480, 800], ... }  (đọc bởi lib/image-loader.ts)
"""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
OUT = PUBLIC / "_r"

# Ảnh nguồn -> các độ rộng muốn có (bị cắt nếu lớn hơn ảnh gốc).
SOURCES = {
    "san-pham-noi-bat/co-thu.jpg": [480, 800],
    "san-pham-noi-bat/o-long.jpg": [480, 800],
    "san-pham-noi-bat/sen-tay-ho.jpeg": [480, 800],
    "san-pham-noi-bat/tra-lai.jpg": [480, 800],
    "banner/hieu-ve-tra.jpg": [480, 800, 1200],
    "products/hop-kham-pha-4-vi.png": [480, 800],
    "products/hop-qua-tang-ban.png": [480, 800],
    "products/hop-qua-tang-nguoi-thuong.png": [480, 800],
    "products/hop-qua-bieu-bo-me.png": [480, 800],
    "logo.png": [96, 192],
}

# Ảnh sản phẩm v5 đã duyệt: public/products/<slug>.webp (1200x1200).
for product_image in sorted((PUBLIC / "products").glob("*.webp")):
    SOURCES[f"products/{product_image.name}"] = [480, 800, 1200]

# Thumbnail tối giản của combo (800x800) cho giỏ hàng/Mua kèm/gợi ý nhỏ.
for thumbnail in sorted((PUBLIC / "products" / "thumbnails").glob("*.webp")):
    SOURCES[f"products/thumbnails/{thumbnail.name}"] = [240, 480, 800]

# Ô danh mục trang chủ SIPVY POP (1000x1250).
for category_tile in sorted((PUBLIC / "categories").glob("*.webp")):
    SOURCES[f"categories/{category_tile.name}"] = [480, 800, 1000]

manifest = {}
for rel, widths in SOURCES.items():
    src = PUBLIC / rel
    if not src.exists():
        print("bỏ qua (không có):", rel)
        continue
    img = Image.open(src)
    img.load()
    has_alpha = img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info)
    img = img.convert("RGBA" if has_alpha else "RGB")
    made = []
    for w in widths:
        if w > img.width:
            w = img.width
        if w in made:
            continue
        h = round(img.height * w / img.width)
        resized = img.resize((w, h), Image.LANCZOS)
        stem = rel.rsplit(".", 1)[0]
        target = OUT / f"{stem}-{w}.webp"
        target.parent.mkdir(parents=True, exist_ok=True)
        resized.save(target, "WEBP", quality=80, method=6)
        made.append(w)
        print(f"{rel} -> {target.relative_to(PUBLIC)} ({target.stat().st_size // 1024} KB)")
    manifest["/" + rel] = sorted(made)

(ROOT / "lib" / "responsive-images.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print("OK:", len(manifest), "ảnh")
