"""Tạo thumbnail tối giản cho 4 sản phẩm combo SIPVY.

Ảnh chính POP/NIGHT BREW có nhiều chữ nên khi thu xuống 80–96px trong giỏ
hàng/Mua kèm sẽ rối. Thumbnail này chỉ giữ các cụm lá trà thành phần lớn trên
nền màu nhận diện, không nhãn thành phần và không chữ li ti.

Chạy: python3 scripts/make-combo-thumbnails.py
Đầu ra: public/products/thumbnails/<slug>.webp (800x800)
Nguồn lá trà: public/tea/*.webp, ghi công trong public/products/manifest.json.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
TEA = ROOT / "public" / "tea"
OUT = ROOT / "public" / "products" / "thumbnails"
S = 800

PANEL = {
    "shan": (214, 246, 105),
    "green": (166, 240, 196),
    "oolong": (255, 205, 150),
    "lotus": (255, 194, 214),
}

# Đúng thành phần theo data/catalog.json + ảnh chính v5.
COMBOS = {
    "hop-kham-pha-4-vi": {
        "kind": "pop",
        "components": [
            ("shan", "shan-tuyet-1.webp"),
            ("green", "tra-xanh-3.webp"),
            ("oolong", "o-long-1.webp"),
            ("lotus", "lotus-composite"),
        ],
    },
    "hop-qua-tang-ban": {
        "kind": "night",
        "components": [
            ("oolong", "o-long-1.webp"),
            ("green", "tra-xanh-3.webp"),
        ],
    },
    "hop-qua-tang-nguoi-thuong": {
        "kind": "night",
        "components": [
            ("oolong", "o-long-1.webp"),
            ("lotus", "lotus-composite"),
            ("green", "tra-xanh-2.webp"),
        ],
    },
    "hop-qua-bieu-bo-me": {
        "kind": "night",
        "components": [
            ("shan", "shan-tuyet-1.webp"),
            ("lotus", "lotus-composite"),
        ],
    },
}


def gradient(top, bottom):
    small = Image.new("RGB", (1, 256))
    for i in range(256):
        t = i / 255
        small.putpixel((0, i), tuple(int(top[j] + (bottom[j] - top[j]) * t) for j in range(3)))
    return small.resize((S, S)).convert("RGBA")


def load_asset(name):
    img = Image.open(TEA / name).convert("RGBA")
    bbox = img.getchannel("A").getbbox()
    return img.crop(bbox) if bbox else img


def lotus_composite():
    """Cụm trà sen: lá trà xanh + hoa sen, cùng nguồn với ảnh chính v5."""
    tea = load_asset("tra-xanh-3.webp")
    flower = load_asset("tra-sen-2.webp")
    canvas = Image.new("RGBA", (1000, 650), (0, 0, 0, 0))
    tea.thumbnail((900, 560), Image.LANCZOS)
    canvas.alpha_composite(tea, ((1000 - tea.width) // 2, 650 - tea.height - 18))
    flower.thumbnail((430, 320), Image.LANCZOS)
    canvas.alpha_composite(flower, (1000 - flower.width - 28, 8))
    bbox = canvas.getchannel("A").getbbox()
    return canvas.crop(bbox) if bbox else canvas


def paste_contain(base, asset, box, pad_ratio=0.055):
    x0, y0, x1, y1 = box
    max_w = int((x1 - x0) * (1 - pad_ratio * 2))
    max_h = int((y1 - y0) * (1 - pad_ratio * 2))
    img = asset.copy()
    img.thumbnail((max_w, max_h), Image.LANCZOS)
    # Nâng sáng nhẹ để lá trà rõ ở thumbnail 80–96px.
    rgb = ImageEnhance.Brightness(img.convert("RGB")).enhance(1.06)
    rgb = ImageEnhance.Color(rgb).enhance(1.05)
    img = rgb.convert("RGBA")
    img.putalpha(asset.resize(img.size, Image.LANCZOS).getchannel("A"))

    x = x0 + (x1 - x0 - img.width) // 2
    y = y0 + (y1 - y0 - img.height) // 2
    shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    alpha = img.getchannel("A").point(lambda v: int(v * 0.30))
    shadow.paste((8, 45, 32, 255), (x + 8, y + 14), alpha)
    base.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(14)))
    base.alpha_composite(img, (x, y))


def panel(base, box, color, radius=46):
    overlay = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    d.rounded_rectangle((box[0] + 4, box[1] + 10, box[2] + 4, box[3] + 10), radius=radius, fill=(8, 55, 38, 54))
    base.alpha_composite(overlay.filter(ImageFilter.GaussianBlur(12)))
    d = ImageDraw.Draw(base)
    d.rounded_rectangle(box, radius=radius, fill=color + (255,))


def boxes_for(count):
    margin, gap = 34, 22
    if count == 4:
        w = (S - margin * 2 - gap) // 2
        h = (S - margin * 2 - gap) // 2
        return [
            (margin, margin, margin + w, margin + h),
            (margin + w + gap, margin, S - margin, margin + h),
            (margin, margin + h + gap, margin + w, S - margin),
            (margin + w + gap, margin + h + gap, S - margin, S - margin),
        ]
    if count == 3:
        # Một panel lớn phía trên + hai panel dưới: cụm trà nào cũng đủ lớn ở 80px.
        top_h = 342
        w = (S - margin * 2 - gap) // 2
        return [
            (margin, margin, S - margin, margin + top_h),
            (margin, margin + top_h + gap, margin + w, S - margin),
            (margin + w + gap, margin + top_h + gap, S - margin, S - margin),
        ]
    # Hai thành phần xếp ngang: cụm lá trà rộng và lớn hơn hẳn hai cột dọc cao.
    h = (S - margin * 2 - gap) // 2
    return [
        (margin, margin, S - margin, margin + h),
        (margin, margin + h + gap, S - margin, S - margin),
    ]


def make(slug, spec):
    if spec["kind"] == "pop":
        img = gradient((202, 244, 178), (255, 244, 205))
    else:
        img = gradient((54, 164, 126), (12, 84, 70))
        glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        d = ImageDraw.Draw(glow)
        d.ellipse((-180, -240, 560, 420), fill=(150, 255, 190, 92))
        d.ellipse((430, 360, 980, 900), fill=(255, 145, 200, 62))
        img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(90)))

    components = spec["components"]
    # Với combo 3 thành phần, đặt trà sen (có hoa, dễ nhận diện) ở panel lớn phía trên.
    if len(components) == 3:
        components = [components[1], components[0], components[2]]
    for (flavor, asset_name), box in zip(components, boxes_for(len(components))):
        panel(img, box, PANEL[flavor])
        asset = lotus_composite() if asset_name == "lotus-composite" else load_asset(asset_name)
        paste_contain(img, asset, box)

    OUT.mkdir(parents=True, exist_ok=True)
    target = OUT / f"{slug}.webp"
    img.convert("RGB").save(target, "WEBP", quality=88, method=6)
    print(f"{slug}: {target.relative_to(ROOT)} ({target.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    for slug, spec in COMBOS.items():
        make(slug, spec)
