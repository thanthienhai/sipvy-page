"""Tạo ô danh mục trang chủ SIPVY theo hệ SIPVY POP.

Thay 5 minh hoạ SVG phẳng ở mục "Khám phá theo danh mục" bằng lá trà thật
phóng lớn trên nền màu nhận diện của từng dòng trà, cùng hệ với ảnh sản phẩm
v5. Ảnh không chứa chữ: tên danh mục do HTML hiển thị ở đáy ô, nên không có
chữ li ti hay chữ đè nhau khi thu nhỏ.

Chạy: python3 scripts/make-category-tiles.py
Đầu ra: public/categories/<slug>.webp (1000x1250, tỉ lệ 4:5 của ô danh mục)
Nguồn lá trà: public/tea/*.webp (ghi công ở /nguon-anh); Thảo Mộc dùng ảnh
Pexels của lil artsy như ảnh sản phẩm v5 (ghi công ở /nguon-anh).
"""
import math
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
TEA = ROOT / "public" / "tea"
OUT = ROOT / "public" / "categories"
W, H = 1000, 1250

HERBAL_URL = "https://images.pexels.com/photos/1793035/pexels-photo-1793035.jpeg?auto=compress&w=1260&h=750&dpr=1"
HERBAL_CACHE = Path("/tmp/sipvy-pexels-1793035.jpg")

# Cùng bảng màu POP với ảnh sản phẩm v5.
PALETTES = {
    "shan": dict(bg1=(205, 242, 92), bg2=(244, 255, 190), accent=(255, 105, 55),
                 glow=(150, 255, 120), glow2=(255, 120, 170)),
    "green": dict(bg1=(140, 238, 190), bg2=(232, 255, 238), accent=(255, 140, 60),
                  glow=(90, 230, 170), glow2=(255, 205, 90)),
    "oolong": dict(bg1=(255, 196, 138), bg2=(255, 240, 208), accent=(0, 128, 110),
                   glow=(255, 170, 80), glow2=(255, 110, 90)),
    "lotus": dict(bg1=(255, 183, 209), bg2=(255, 236, 244), accent=(20, 110, 70),
                  glow=(255, 120, 180), glow2=(150, 255, 190)),
    "herbal": dict(bg1=(205, 188, 255), bg2=(246, 238, 255), accent=(255, 176, 32),
                   glow=(190, 150, 255), glow2=(255, 205, 90)),
}

CATEGORIES = {
    "tra-shan-tuyet": dict(flavor="shan", assets=["shan-tuyet-1.webp"], rotate=-4),
    "tra-xanh": dict(flavor="green", assets=["tra-xanh-3.webp"], rotate=3),
    "tra-o-long": dict(flavor="oolong", assets=["o-long-1.webp"], rotate=-3),
    "tra-sen": dict(flavor="lotus", assets=["tra-xanh-3.webp", "tra-sen-2.webp"], lotus=True),
    "tra-thao-moc": dict(flavor="herbal", herbal=True),
}


def gradient(top, bottom):
    small = Image.new("RGB", (1, 256))
    for i in range(256):
        t = i / 255
        small.putpixel((0, i), tuple(int(top[j] + (bottom[j] - top[j]) * t) for j in range(3)))
    return small.resize((W, H)).convert("RGBA")


def load_asset(name):
    img = Image.open(TEA / name).convert("RGBA")
    bbox = img.getchannel("A").getbbox()
    return img.crop(bbox) if bbox else img


def lotus_subject():
    tea = load_asset("tra-xanh-3.webp")
    flower = load_asset("tra-sen-2.webp")
    canvas = Image.new("RGBA", (1000, 700), (0, 0, 0, 0))
    tea.thumbnail((920, 580), Image.LANCZOS)
    canvas.alpha_composite(tea, ((1000 - tea.width) // 2, 700 - tea.height - 10))
    flower.thumbnail((460, 380), Image.LANCZOS)
    canvas.alpha_composite(flower, (1000 - flower.width - 20, 0))
    bbox = canvas.getchannel("A").getbbox()
    return canvas.crop(bbox) if bbox else canvas


def herbal_subject():
    if not HERBAL_CACHE.exists():
        req = urllib.request.Request(HERBAL_URL, headers={"User-Agent": "Mozilla/5.0"})
        HERBAL_CACHE.write_bytes(urllib.request.urlopen(req, timeout=60).read())
    photo = Image.open(HERBAL_CACHE).convert("RGB").crop((240, 30, 900, 690))
    photo = photo.resize((760, 760), Image.LANCZOS)
    mask = Image.new("L", photo.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, *photo.size), radius=64, fill=255)
    card = Image.new("RGBA", (photo.width + 28, photo.height + 28), (0, 0, 0, 0))
    ImageDraw.Draw(card).rounded_rectangle((0, 0, *card.size), radius=76, fill=(255, 255, 255, 255))
    card.paste(photo, (14, 14), mask)
    return card.rotate(-3, expand=True, resample=Image.BICUBIC)


def background(pal):
    img = gradient(pal["bg1"], pal["bg2"])
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(glow)
    d.ellipse((-260, -300, 560, 420), fill=pal["glow"] + (110,))
    d.ellipse((560, 120, 1240, 760), fill=pal["glow2"] + (80,))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(110)))

    d = ImageDraw.Draw(img)
    # Vòng tròn outline lệch góc + chấm trang trí kiểu poster POP, không chữ.
    d.ellipse((640, -190, 1140, 310), outline=(255, 255, 255, 150), width=26)
    d.ellipse((-170, 760, 210, 1140), outline=(255, 255, 255, 90), width=20)
    for i, (x, y, r) in enumerate([(120, 150, 16), (205, 105, 10), (845, 430, 13),
                                    (120, 560, 11), (880, 640, 9)]):
        color = pal["accent"] if i % 2 == 0 else (255, 255, 255)
        d.ellipse((x - r, y - r, x + r, y + r), fill=color + (220,))
    # Dải accent chéo ở góc trên trái.
    d.polygon([(0, 0), (300, 0), (0, 170)], fill=pal["accent"] + (255,))
    return img


def paste_subject(base, subject, rotate=0):
    subject = subject.copy()
    subject.thumbnail((900, 760), Image.LANCZOS)
    if rotate:
        subject = subject.rotate(rotate, expand=True, resample=Image.BICUBIC)
    # Nâng sáng/màu nhẹ như ảnh sản phẩm v5.
    alpha = subject.getchannel("A")
    rgb = ImageEnhance.Color(ImageEnhance.Brightness(subject.convert("RGB")).enhance(1.05)).enhance(1.06)
    subject = rgb.convert("RGBA")
    subject.putalpha(alpha)

    # Cụm trà nằm ở nửa trên/giữa; đáy ô để trống cho tên danh mục trong HTML.
    x = (W - subject.width) // 2
    y = 190 + max(0, (700 - subject.height) // 2)
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    shadow_alpha = alpha.point(lambda v: int(v * 0.32))
    shadow.paste((10, 50, 35, 255), (x + 10, y + 22), shadow_alpha)
    base.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(18)))
    base.alpha_composite(subject, (x, y))


def make(slug, spec):
    pal = PALETTES[spec["flavor"]]
    img = background(pal)
    if spec.get("herbal"):
        subject = herbal_subject()
    elif spec.get("lotus"):
        subject = lotus_subject()
    else:
        subject = load_asset(spec["assets"][0])
    paste_subject(img, subject, rotate=spec.get("rotate", 0))

    OUT.mkdir(parents=True, exist_ok=True)
    target = OUT / f"{slug}.webp"
    img.convert("RGB").save(target, "WEBP", quality=88, method=6)
    print(f"{slug}: {target.relative_to(ROOT)} ({target.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    for slug, spec in CATEGORIES.items():
        make(slug, spec)
