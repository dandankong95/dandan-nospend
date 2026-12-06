#!/usr/bin/env python3
"""아이콘·OG 이미지 생성 — 무지출 저금통 (단단콩)"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = os.path.dirname(os.path.abspath(__file__))
MINT = (63, 163, 123)
MINT_L = (143, 211, 178)
MINT_D = (46, 135, 99)
GOLD = (233, 178, 63)
GOLD_L = (255, 217, 143)
GOLD_D = (201, 143, 30)
INK = (44, 59, 53)
INK2 = (87, 105, 95)
FONT_B = "/workspace/fonts/NanumGothic-ExtraBold.ttf"
FONT_R = "/workspace/fonts/NanumGothic-Regular.ttf"


def grad(size, c1, c2, c3=None):
    try:
        import numpy as np
    except Exception:
        return Image.new("RGB", size, c1)
    w, h = size
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    t = np.clip(xx / max(1, w - 1) * 0.45 + yy / max(1, h - 1) * 0.55, 0, 1)
    c1 = np.array(c1, dtype=np.float32)
    c2 = np.array(c2, dtype=np.float32)
    if c3 is None:
        arr = c1[None, None, :] + (c2 - c1)[None, None, :] * t[:, :, None]
    else:
        c3 = np.array(c3, dtype=np.float32)
        lo = np.clip(t * 2, 0, 1)[:, :, None]
        hi = np.clip((t - 0.5) * 2, 0, 1)[:, :, None]
        arr = np.where(t[:, :, None] < 0.5,
                       c1[None, None, :] + (c2 - c1)[None, None, :] * lo,
                       c2[None, None, :] + (c3 - c2)[None, None, :] * hi)
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")


def star(d, x, y, r, col):
    d.polygon([(x, y - r), (x + r * .28, y - r * .28), (x + r, y),
               (x + r * .28, y + r * .28), (x, y + r),
               (x - r * .28, y + r * .28), (x - r, y),
               (x - r * .28, y - r * .28)], fill=col)


def draw_jar(im, cx, cy, jw, jh, pct, shadow=True):
    """유리 저금통 + 동전 채우기. cx, cy = 몸통 중심, jw/jh = 몸통 크기"""
    d = ImageDraw.Draw(im, "RGBA")
    x0, x1 = cx - jw / 2, cx + jw / 2
    y0, y1 = cy - jh / 2, cy + jh / 2
    rad = jw * 0.22

    if shadow:
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).ellipse([x0 + jw * .08, y1 - jh * .01, x1 - jw * .08, y1 + jh * .06],
                                   fill=(63, 116, 94, 36))
        sh = sh.filter(ImageFilter.GaussianBlur(jw * .035))
        im.alpha_composite(sh)
        d = ImageDraw.Draw(im, "RGBA")

    # ── 유리 안쪽 ──
    Jw, Jh = int(jw) + 2, int(jh) + 2
    jar = Image.new("RGBA", (Jw, Jh), (0, 0, 0, 0))
    jd = ImageDraw.Draw(jar, "RGBA")
    jd.rounded_rectangle([0, 0, Jw, Jh], radius=rad, fill=(251, 255, 252, 236))

    fh = jh * max(0.0, min(1.0, pct))
    surf = jh - fh

    # 동전 더미 (아래 → 위 그라데이션)
    if fh > 3:
        steps = 60
        for i in range(steps):
            t = i / (steps - 1)
            col = tuple(int(GOLD_L[k] + (GOLD[k] - GOLD_L[k]) * t) for k in range(3))
            yy = surf + fh * t
            jd.rectangle([0, yy, Jw, yy + fh / steps + 1], fill=col + (255,))

        # 동전 동그라미
        r = jw * 0.082
        sx, sy = r * 2.02, r * 1.22
        row = 0
        y = jh - r * 1.05
        while y > surf + r * 0.15:
            x = -r + (sx * 0.5 if row % 2 else 0)
            while x < Jw + r:
                i = int((x + y) / r)
                tone = (255, 226, 160) if i % 3 == 0 else ((240, 186, 74) if i % 3 == 1 else (250, 206, 112))
                jd.ellipse([x - r, y - r * .74, x + r, y + r * .74], fill=tone + (255,),
                           outline=(198, 141, 30, 120), width=max(1, int(r * .13)))
                jd.arc([x - r * .7, y - r * .55, x + r * .55, y + r * .3], 190, 330,
                       fill=(255, 255, 255, 150), width=max(1, int(r * .14)))
                x += sx
            y -= sy
            row += 1

        # 표면에 굴러다니는 동전 한 닢
        cr = jw * 0.095
        jd.ellipse([jw * .58 - cr, surf - cr * .82, jw * .58 + cr, surf + cr * .7],
                   fill=(255, 228, 166, 255), outline=(198, 141, 30, 150), width=max(1, int(cr * .14)))

    # 유리 광
    jd.rounded_rectangle([jw * .12, jh * .07, jw * .19, jh * .64], radius=jw * .035,
                         fill=(255, 255, 255, 210))
    jd.rounded_rectangle([jw * .70, jh * .50, jw * .735, jh * .86], radius=jw * .018,
                         fill=(255, 255, 255, 110))

    mask = Image.new("L", (Jw, Jh), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, Jw, Jh], radius=rad, fill=255)
    jar.putalpha(mask)
    im.alpha_composite(jar, (int(x0), int(y0)))

    d = ImageDraw.Draw(im, "RGBA")
    d.rounded_rectangle([x0, y0, x1, y1], radius=rad, outline=(44, 59, 53, 78),
                        width=max(2, int(jw * .013)))

    # ── 뚜껑 ──
    lw, lh = jw * 1.08, jh * 0.135
    lx0, ly0 = cx - lw / 2, y0 - lh * 0.88
    d.rounded_rectangle([lx0, ly0, lx0 + lw, ly0 + lh], radius=lh * .5,
                        fill=MINT_L + (255,), outline=MINT_D + (255,),
                        width=max(2, int(jw * .012)))
    d.rounded_rectangle([cx - lw * .17, ly0 + lh * .35, cx + lw * .17, ly0 + lh * .62],
                        radius=lh * .13, fill=(38, 110, 85, 200))

    # ── 위에서 떨어지는 동전 ──
    cr = jw * 0.115
    ccy = ly0 - cr * 2.2
    d.ellipse([cx - cr, ccy - cr, cx + cr, ccy + cr], fill=GOLD + (255,),
              outline=GOLD_D + (255,), width=max(2, int(cr * .15)))
    d.ellipse([cx - cr * .62, ccy - cr * .62, cx + cr * .08, ccy + cr * .04],
              fill=(255, 240, 190, 210))
    if cr > 9:
        fw = ImageFont.truetype(FONT_B, int(cr * 1.25))
        bb = d.textbbox((0, 0), "₩", font=fw)
        d.text((cx - (bb[2] - bb[0]) / 2 - bb[0], ccy - (bb[3] - bb[1]) / 2 - bb[1]),
               "₩", font=fw, fill=(150, 100, 12, 235))
    return im


def make_icon(size, maskable=False):
    S = size * 4
    base = grad((S, S), (255, 252, 244), (233, 249, 240), (255, 236, 190)).convert("RGBA")

    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([-S * .24, -S * .3, S * .62, S * .5], fill=(255, 255, 255, 150))
    glow = glow.filter(ImageFilter.GaussianBlur(S * .06))
    base = Image.alpha_composite(base, glow)

    scale = 0.72 if maskable else 0.86
    jw = S * 0.40 * (scale / 0.86)
    jh = jw * 1.18
    cx, cy = S * 0.5, S * 0.57

    base = draw_jar(base, cx, cy, jw, jh, 0.66)

    d = ImageDraw.Draw(base, "RGBA")
    star(d, cx + jw * .82, cy - jh * .52, S * .034 * (scale / .86), (233, 178, 63, 230))
    star(d, cx + jw * 1.0, cy - jh * .28, S * .020 * (scale / .86), (233, 178, 63, 170))
    d.ellipse([cx - jw * .92, cy + jh * .40, cx - jw * .92 + S * .020, cy + jh * .40 + S * .020],
              fill=(63, 163, 123, 130))

    if maskable:
        return base.convert("RGB").resize((size, size), Image.LANCZOS)

    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * .225), fill=255)
    base.putalpha(mask)
    return base.resize((size, size), Image.LANCZOS)


def make_og():
    W, H = 1200, 630
    im = grad((W, H), (255, 252, 244), (240, 251, 245), (255, 240, 202)).convert("RGBA")

    lyr = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lyr)
    ld.ellipse([W * .56, -H * .3, W * 1.1, H * .8], fill=(255, 255, 255, 90))
    ld.ellipse([-W * .1, H * .55, W * .45, H * 1.3], fill=(200, 240, 220, 90))
    lyr = lyr.filter(ImageFilter.GaussianBlur(40))
    im = Image.alpha_composite(im, lyr)

    im = draw_jar(im, W * 0.79, H * 0.56, 236, 278, 0.66)
    d = ImageDraw.Draw(im, "RGBA")
    star(d, W * .905, H * .17, 16, (233, 178, 63, 225))
    star(d, W * .955, H * .31, 9, (233, 178, 63, 170))
    d.ellipse([W * .955, H * .62, W * .975, H * .645], fill=(63, 163, 123, 90))

    fb = ImageFont.truetype(FONT_B, 30)
    ft = ImageFont.truetype(FONT_B, 70)
    fs = ImageFont.truetype(FONT_R, 26)
    fd = ImageFont.truetype(FONT_B, 23)

    d.text((72, 80), "단단콩 · 무지출 저금통", font=fb, fill=(150, 126, 74, 255))
    d.text((70, 136), "오늘 참은 돈이", font=ft, fill=INK)
    d.text((70, 216), "저금통에 쌓여요", font=ft, fill=MINT_D)
    d.text((74, 326), "커피·배달·택시값 원터치 저축 · 30일 무지출 챌린지", font=fs, fill=INK2)
    d.text((74, 366), "도장 달력 · 레벨·뱃지 · '이 돈이면?' 환산 · 인스타 인증 카드", font=fs, fill=INK2)

    d.rounded_rectangle([74, 438, 470, 504], radius=33, fill=(255, 255, 255, 228),
                        outline=(233, 178, 63, 90), width=2)
    d.text((102, 456), "광고 없음 · 기록은 내 폰에만", font=fd, fill=(46, 135, 99))

    d.text((74, 550), "dandankong95.github.io/dandan-nospend", font=ImageFont.truetype(FONT_R, 22),
           fill=(150, 165, 156, 255))

    im.convert("RGB").save(os.path.join(OUT, "og.png"), quality=93)


if __name__ == "__main__":
    os.makedirs(os.path.join(OUT, "icons"), exist_ok=True)
    make_icon(192).save(os.path.join(OUT, "icons", "icon-192.png"))
    make_icon(512).save(os.path.join(OUT, "icons", "icon-512.png"))
    make_icon(512, maskable=True).save(os.path.join(OUT, "icons", "icon-maskable-512.png"))
    make_icon(180).save(os.path.join(OUT, "apple-touch-icon.png"))
    make_og()
    print("done")
