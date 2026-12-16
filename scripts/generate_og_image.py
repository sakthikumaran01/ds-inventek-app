"""Build public/og-image.jpg: the 1200x630 preview shown when a link to the
site is shared on WhatsApp, LinkedIn, Facebook or X.

Run from the app folder:  python scripts/generate_og_image.py
Needs Pillow. Uses Windows fonts (Bahnschrift, Consolas); change FONT_* below
on other systems.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
PHOTO = PUBLIC / "images" / "real" / "kazan-2024-trophy.jpg"
LOGO = PUBLIC / "logo.png"
OUT = PUBLIC / "og-image.jpg"

FONT_DISPLAY = "C:/Windows/Fonts/bahnschrift.ttf"   # techy DIN-style face
FONT_MONO = "C:/Windows/Fonts/consola.ttf"

W, H = 1200, 630
BG = (5, 10, 24)
INK = (234, 240, 255)
MUTED = (163, 179, 214)
CYAN = (34, 211, 238)
ORANGE = (255, 138, 76)


def display(size, style="Bold"):
    f = ImageFont.truetype(FONT_DISPLAY, size)
    f.set_variation_by_name(style)
    return f


def main():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)

    # Faint engineering grid
    for x in range(0, W, 40):
        d.line([(x, 0), (x, H)], fill=(12, 22, 44))
    for y in range(0, H, 40):
        d.line([(0, y), (W, y)], fill=(12, 22, 44))

    # Soft cyan glow behind the photo
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse([700, 40, 1180, 520], fill=120)
    glow = glow.filter(ImageFilter.GaussianBlur(90))
    img.paste(Image.new("RGB", (W, H), (20, 90, 120)), (0, 0), glow)

    # Round champion photo with a ring (matches the home page hero)
    D = 430
    cx, cy = 935, 300
    photo = ImageOps.fit(Image.open(PHOTO).convert("RGB"), (D, D), centering=(0.5, 0.3))
    mask = Image.new("L", (D, D), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, D - 1, D - 1], fill=255)
    img.paste(photo, (cx - D // 2, cy - D // 2), mask)
    d = ImageDraw.Draw(img)
    r = D // 2 + 14
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=CYAN, width=3)
    r2 = r + 16
    d.arc([cx - r2, cy - r2, cx + r2, cy + r2], 200, 320, fill=ORANGE, width=3)

    # "World Champions" tag on the photo
    tag_font = display(26, "Bold")
    sub_font = ImageFont.truetype(FONT_MONO, 18)
    tx, ty = 820, 470
    d.rounded_rectangle([tx, ty, tx + 300, ty + 78], radius=14, fill=(10, 18, 40), outline=ORANGE, width=2)
    d.text((tx + 20, ty + 12), "World Champions", font=tag_font, fill=INK)
    d.text((tx + 20, ty + 46), "Kazan, Russia · 2024", font=sub_font, fill=MUTED)

    # Logo + name
    logo = Image.open(LOGO).convert("RGBA").resize((72, 72), Image.LANCZOS)
    plate = Image.new("RGBA", (84, 84), (0, 0, 0, 0))
    ImageDraw.Draw(plate).rounded_rectangle([0, 0, 83, 83], radius=18, fill=(255, 255, 255, 255))
    plate.alpha_composite(logo, (6, 6))
    img.paste(plate, (64, 56), plate)
    d.text((166, 68), "DS", font=display(40, "Bold"), fill=INK)
    d.text((222, 68), "INVENTEK", font=display(40, "Bold"), fill=CYAN)

    # Headline
    h = display(66, "Bold")
    d.text((64, 196), "Learn Robotics", font=h, fill=INK)
    d.text((64, 270), "From World", font=h, fill=CYAN)
    d.text((64, 344), "Champions.", font=h, fill=CYAN)

    # Sub line
    d.text((64, 440), "Hands-on robotics courses with a hardware kit,", font=display(28, "Regular"), fill=MUTED)
    d.text((64, 476), "plus robotics labs and curriculum for schools.", font=display(28, "Regular"), fill=MUTED)

    # Footer strip
    d.line([(64, 552), (700, 552)], fill=(40, 60, 100), width=1)
    d.text((64, 568), "dsinventek.com  ·  Puducherry  ·  Online across India", font=ImageFont.truetype(FONT_MONO, 22), fill=CYAN)

    # JPEG keeps it well under WhatsApp's ~300 KB preview limit.
    img.save(OUT, "JPEG", quality=86, optimize=True, progressive=True)
    print(f"wrote {OUT} ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
