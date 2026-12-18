"""Thiết kế lại toàn bộ hình combo SIPVY.

Hướng đã chốt với chủ shop ngày 2026-12-17:
- Hộp khám phá 4 vị: "Bốn sắc" — dải màu chéo SIPVY POP, cụm lá trà thật lớn
  so le, không ô lưới/nhãn thành phần li ti.
- 3 hộp quà: "Thẻ xếp lớp" — thẻ màu từng dòng trà xếp quạt trên nền xanh
  đậm NIGHT BREW sáng, không nhãn li ti, không lặp tiêu đề.

Chạy: python3 scripts/make-combo-images.py
Đầu ra:
  public/products/<slug>.webp            ảnh chính 1200x1200
  public/products/thumbnails/<slug>.webp thumbnail 800x800 không chữ cho
                                          giỏ hàng/Mua kèm/gợi ý nhỏ
Nguồn lá trà: public/tea/*.webp, ghi công ở /nguon-anh và
public/products/manifest.json. Font Archivo Expanded + Plus Jakarta Sans
tải từ Google Fonts vào /tmp/sipvy-fonts nếu chưa có.
"""
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
TEA = ROOT / "public" / "tea"
PRODUCTS = ROOT / "public" / "products"
THUMBNAILS = PRODUCTS / "thumbnails"
FONT_DIR = Path("/tmp/sipvy-fonts")
FONT_URLS = {
    "Archivo.ttf": "https://github.com/google/fonts/raw/main/ofl/archivo/Archivo%5Bwdth%2Cwght%5D.ttf",
    "PlusJakartaSans.ttf": "https://github.com/google/fonts/raw/main/ofl/plusjakartasans/PlusJakartaSans%5Bwght%5D.ttf",
}
for name, url in FONT_URLS.items():
    target = FONT_DIR / name
    if not target.exists():
        FONT_DIR.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        target.write_bytes(urllib.request.urlopen(req, timeout=60).read())

DISPLAY = (str(FONT_DIR / "Archivo.ttf"), [900, 110])
BODY_XB = (str(FONT_DIR / "PlusJakartaSans.ttf"), [800])

COLORS = {
    "shan": (214, 246, 105),
    "green": (166, 240, 196),
    "oolong": (255, 205, 150),
    "lotus": (255, 194, 214),
}
INK = (8, 61, 38)
S = 1200

GIFTS = {
    "hop-qua-tang-ban": dict(
        title=["TẶNG", "BẠN"],
        components=["oolong", "green"],
        pill_text="ô long · trà xanh · kèm thiệp",
        sticker="2 GÓI × 40G",
    ),
    "hop-qua-tang-nguoi-thuong": dict(
        title=["TẶNG", "NGƯỜI THƯƠNG"],
        components=["oolong", "lotus", "green"],
        pill_text="ô long · trà sen · trà xanh · kèm thiệp",
        sticker="3 GÓI × 50G",
    ),
    "hop-qua-bieu-bo-me": dict(
        title=["BIẾU", "BỐ MẸ"],
        components=["shan", "lotus"],
        pill_text="shan tuyết 100g · trà sen 50g",
        sticker="HỘP CỨNG",
    ),
}


def F(spec, size):
    font = ImageFont.truetype(spec[0], int(size))
    try:
        font.set_variation_by_axes(spec[1])
    except Exception:
        pass
    return font


def load(name):
    img = Image.open(TEA / name).convert("RGBA")
    bbox = img.getchannel("A").getbbox()
    return img.crop(bbox) if bbox else img


def lotus_subject():
    tea = load("tra-xanh-3.webp")
    flower = load("tra-sen-2.webp")
    canvas = Image.new("RGBA", (1000, 680), (0, 0, 0, 0))
    tea.thumbnail((900, 560), Image.LANCZOS)
    canvas.alpha_composite(tea, ((1000 - tea.width) // 2, 680 - tea.height - 8))
    flower.thumbnail((440, 360), Image.LANCZOS)
    canvas.alpha_composite(flower, (1000 - flower.width - 16, 0))
    bbox = canvas.getchannel("A").getbbox()
    return canvas.crop(bbox) if bbox else canvas


ASSETS = {
    "shan": load("shan-tuyet-1.webp"),
    "green": load("tra-xanh-3.webp"),
    "oolong": load("o-long-1.webp"),
    "lotus": lotus_subject(),
}
DISCOVERY_ORDER = ["shan", "green", "oolong", "lotus"]


def gradient(size, top, bottom):
    small = Image.new("RGB", (1, 256))
    for i in range(256):
        t = i / 255
        small.putpixel((0, i), tuple(int(top[j] + (bottom[j] - top[j]) * t) for j in range(3)))
    return small.resize(size).convert("RGBA")


def paste(base, asset, center, width, rotate=0):
    img = asset.copy()
    img = img.resize((width, int(img.height * width / img.width)), Image.LANCZOS)
    alpha = img.getchannel("A")
    rgb = ImageEnhance.Color(
        ImageEnhance.Brightness(img.convert("RGB")).enhance(1.05)
    ).enhance(1.06)
    img = rgb.convert("RGBA")
    img.putalpha(alpha)
    if rotate:
        img = img.rotate(rotate, expand=True, resample=Image.BICUBIC)
    x = int(center[0] - img.width / 2)
    y = int(center[1] - img.height / 2)
    shadow = Image.new("RGBA", base.size, (0, 0, 0, 0))
    shadow.paste((8, 45, 32, 255), (x + 10, y + 20),
                 img.getchannel("A").point(lambda v: int(v * 0.30)))
    base.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(16)))
    base.alpha_composite(img, (x, y))


def text(base, xy, s, spec, size, fill, anchor="la", stroke=0, stroke_fill=None):
    ImageDraw.Draw(base).text(
        xy, s, font=F(spec, size), fill=fill, anchor=anchor,
        stroke_width=stroke, stroke_fill=stroke_fill,
    )


def pill(base, center, s, fill, fg, size=34, rotate=0):
    probe = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    bb = probe.textbbox((0, 0), s, font=F(BODY_XB, size))
    w, h = bb[2] - bb[0] + 64, bb[3] - bb[1] + 34
    layer = Image.new("RGBA", (w + 8, h + 8), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    draw.rounded_rectangle((4, 4, w + 4, h + 4), radius=h // 2, fill=fill)
    draw.text((36 - bb[0], 21 - bb[1]), s, font=F(BODY_XB, size), fill=fg)
    if rotate:
        layer = layer.rotate(rotate, expand=True, resample=Image.BICUBIC)
    base.alpha_composite(layer, (int(center[0] - layer.width / 2),
                                  int(center[1] - layer.height / 2)))


def header(base, ink=INK):
    text(base, (64, 52), "SIPVY", DISPLAY, 54, ink)
    text(base, (1136, 58), "TRÀ VIỆT", BODY_XB, 25, ink, anchor="ra")
    text(base, (1136, 92), "DỄ UỐNG", BODY_XB, 25, ink, anchor="ra")


def discovery_bands(base, top_y):
    draw = ImageDraw.Draw(base)
    for i, flavor in enumerate(DISCOVERY_ORDER):
        x0 = -260 + i * 360
        draw.polygon(
            [(x0, S), (x0 + 360, S), (x0 + 760, top_y), (x0 + 400, top_y)],
            fill=COLORS[flavor] + (255,),
        )


def discovery_piles(base, centers, widths):
    rotates = {"shan": -4, "green": 3, "oolong": -2, "lotus": 2}
    for flavor, center, width in zip(DISCOVERY_ORDER, centers, widths):
        paste(base, ASSETS[flavor], center, width, rotate=rotates[flavor])


def make_discovery():
    img = gradient((S, S), (240, 255, 214), (255, 248, 226))
    discovery_bands(img, 430)
    header(img)
    text(img, (60, 140), "KHÁM PHÁ", DISPLAY, 132, INK)
    text(img, (60, 282), "4 VỊ", DISPLAY, 150, (255, 255, 255),
         stroke=3, stroke_fill=INK)
    pill(img, (965, 330), "THỬ CẢ 4!", (255, 105, 55, 255), (255, 255, 255), 36, rotate=-6)
    pill(img, (190, 478), "4 GÓI × 20G", (255, 255, 255, 255), INK, 30)
    discovery_piles(
        img,
        [(205, 735), (465, 855), (745, 735), (1015, 855)],
        [370, 430, 430, 420],
    )
    pill(img, (600, 1095), "shan tuyết · trà xanh · ô long · trà sen",
         INK + (255,), (255, 255, 255), 34)
    return img


def make_discovery_wide():
    """Bản ngang 1600x1000 cho thẻ lớn ở mục "Thử trước, chọn sau" trang chủ.

    Thẻ này rộng hơn cao nên không dùng ảnh vuông bị object-cover cắt mất
    tiêu đề/cụm trà; bố cục Bốn sắc được dàn lại riêng cho khung ngang.
    """
    w, h = 1600, 1000
    img = gradient((w, h), (240, 255, 214), (255, 248, 226))
    draw = ImageDraw.Draw(img)
    for i, flavor in enumerate(DISCOVERY_ORDER):
        x0 = -320 + i * 480
        draw.polygon(
            [(x0, h), (x0 + 480, h), (x0 + 900, 500), (x0 + 420, 500)],
            fill=COLORS[flavor] + (255,),
        )
    text(img, (70, 56), "SIPVY", DISPLAY, 54, INK)
    text(img, (66, 150), "KHÁM PHÁ", DISPLAY, 124, INK)
    text(img, (66, 286), "4 VỊ", DISPLAY, 142, (255, 255, 255),
         stroke=3, stroke_fill=INK)
    pill(img, (250, 505), "4 GÓI × 20G", (255, 255, 255, 255), INK, 32)
    pill(img, (1330, 150), "THỬ CẢ 4!", (255, 105, 55, 255),
         (255, 255, 255), 38, rotate=-6)
    discovery_piles(
        img,
        [(645, 705), (895, 550), (1135, 725), (1375, 560)],
        [360, 410, 410, 400],
    )
    pill(img, (1010, 925), "shan tuyết · trà xanh · ô long · trà sen",
         INK + (255,), (255, 255, 255), 34)
    return img


def make_discovery_portrait():
    """Bản dọc 1000x1500 cho thẻ lớn ở mục "Thử trước, chọn sau" trang chủ.

    Thẻ này là cột dọc cao bằng hai hàng gói thử, nên hình phải dọc; bản
    ngang chỉ dùng khi thẻ trải full chiều ngang ở màn hình nhỏ.
    """
    w, h = 1000, 1500
    img = gradient((w, h), (240, 255, 214), (255, 248, 226))
    draw = ImageDraw.Draw(img)
    for i, flavor in enumerate(DISCOVERY_ORDER):
        x0 = -300 + i * 330
        draw.polygon(
            [(x0, h), (x0 + 330, h), (x0 + 760, 620), (x0 + 430, 620)],
            fill=COLORS[flavor] + (255,),
        )
    # Vùng an toàn: mọi chữ/cụm trà nằm trong 84% giữa khung để không bị
    # khuyết chữ khi khung hiển thị lệch tỉ lệ một chút.
    text(img, (92, 64), "SIPVY", DISPLAY, 46, INK)
    text(img, (908, 68), "TRÀ VIỆT", BODY_XB, 22, INK, anchor="ra")
    text(img, (908, 100), "DỄ UỐNG", BODY_XB, 22, INK, anchor="ra")
    text(img, (88, 165), "KHÁM PHÁ", DISPLAY, 98, INK)
    text(img, (88, 278), "4 VỊ", DISPLAY, 118, (255, 255, 255),
         stroke=3, stroke_fill=INK)
    pill(img, (745, 345), "THỬ CẢ 4!", (255, 105, 55, 255),
         (255, 255, 255), 30, rotate=-6)
    pill(img, (215, 475), "4 GÓI × 20G", (255, 255, 255, 255), INK, 27)
    discovery_piles(
        img,
        [(290, 790), (710, 720), (320, 1130), (705, 1060)],
        [350, 395, 395, 380],
    )
    pill(img, (500, 1395), "shan tuyết · trà xanh · ô long · trà sen",
         INK + (255,), (255, 255, 255), 29)
    return img


def make_discovery_thumbnail():
    img = gradient((S, S), (240, 255, 214), (255, 248, 226))
    discovery_bands(img, 120)
    discovery_piles(
        img,
        [(215, 470), (465, 760), (745, 470), (1005, 760)],
        [400, 470, 470, 460],
    )
    return img.resize((800, 800), Image.LANCZOS)


def gift_background():
    img = gradient((S, S), (18, 96, 66), (10, 66, 54))
    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    draw = ImageDraw.Draw(glow)
    draw.ellipse((-220, -260, 620, 420), fill=(150, 255, 190, 100))
    draw.ellipse((620, 520, 1420, 1260), fill=(255, 145, 200, 70))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(100)))
    return img


def fan_cards(base, components, centers, card_size=(400, 500), pile_width=385):
    count = len(components)
    rotates = [-8, 8] if count == 2 else [-8, 0, 8]
    for flavor, center, rotate in zip(components, centers, rotates):
        card = Image.new("RGBA", card_size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(card)
        draw.rounded_rectangle(
            (6, 6, card_size[0] - 6, card_size[1] - 6),
            radius=44, fill=COLORS[flavor] + (255,),
        )
        paste(card, ASSETS[flavor], (card_size[0] // 2, card_size[1] // 2), pile_width)
        card = card.rotate(rotate, expand=True, resample=Image.BICUBIC)
        x = int(center[0] - card.width / 2)
        y = int(center[1] - card.height / 2)
        shadow = Image.new("RGBA", base.size, (0, 0, 0, 0))
        shadow.paste((0, 30, 20, 255), (x + 8, y + 18),
                     card.getchannel("A").point(lambda v: int(v * 0.35)))
        base.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(18)))
        base.alpha_composite(card, (x, y))


def gift_centers(count):
    if count == 2:
        return [(390, 760), (810, 760)]
    return [(300, 780), (600, 715), (900, 780)]


def make_gift(spec):
    img = gift_background()
    header(img, ink=(255, 255, 255))
    # Tiêu đề hai dòng, dòng hai màu chanh; cỡ tự giảm nếu dòng dài.
    sizes = []
    probe = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    for line in spec["title"]:
        size = 132
        while size > 60:
            bb = probe.textbbox((0, 0), line, font=F(DISPLAY, size))
            if bb[2] - bb[0] <= 780:
                break
            size -= 4
        sizes.append(size)
    text(img, (60, 140), spec["title"][0], DISPLAY, sizes[0], (255, 255, 255))
    text(img, (60, 140 + sizes[0] + 18), spec["title"][1], DISPLAY, sizes[1],
         (214, 246, 105))
    pill(img, (1005, 345), spec["sticker"], (255, 105, 55, 255),
         (255, 255, 255), 32, rotate=-5)
    fan_cards(img, spec["components"], gift_centers(len(spec["components"])))
    pill(img, (600, 1100), spec["pill_text"], (255, 255, 255, 255), INK, 34)
    return img


def make_gift_thumbnail(spec):
    img = gift_background()
    if len(spec["components"]) == 2:
        centers = [(370, 620), (830, 620)]
        fan_cards(img, spec["components"], centers,
                  card_size=(470, 640), pile_width=430)
    else:
        centers = [(285, 650), (600, 560), (915, 650)]
        fan_cards(img, spec["components"], centers,
                  card_size=(430, 590), pile_width=390)
    return img.resize((800, 800), Image.LANCZOS)


def save(img, target):
    target.parent.mkdir(parents=True, exist_ok=True)
    img.convert("RGB").save(target, "WEBP", quality=88, method=6)
    print(f"{target.relative_to(ROOT)} ({target.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    save(make_discovery(), PRODUCTS / "hop-kham-pha-4-vi.webp")
    save(make_discovery_wide(), PRODUCTS / "hop-kham-pha-4-vi-wide.webp")
    save(make_discovery_portrait(), PRODUCTS / "hop-kham-pha-4-vi-portrait.webp")
    save(make_discovery_thumbnail(), THUMBNAILS / "hop-kham-pha-4-vi.webp")
    for slug, spec in GIFTS.items():
        save(make_gift(spec), PRODUCTS / f"{slug}.webp")
        save(make_gift_thumbnail(spec), THUMBNAILS / f"{slug}.webp")
