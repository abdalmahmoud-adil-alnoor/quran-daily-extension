#!/usr/bin/env python3
"""Generate the extension icons and preview images with Pillow.

The images in assets/ are preview renders drawn with Pillow to show the
layout. They are labelled as previews inside the image itself and are not
screenshots captured from Chrome.
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
TEAL = (20, 99, 90)
TEAL_DARK = (13, 66, 60)
GOLD = (185, 138, 47)
CREAM = (247, 243, 234)
CARD = (255, 253, 247)
INK = (34, 49, 42)
MUTED = (93, 111, 101)
BORDER = (226, 217, 198)

FONT_DIR = Path("/usr/share/fonts/truetype/dejavu")


def font(name, size):
    return ImageFont.truetype(str(FONT_DIR / name), size)


def draw_icon(size):
    scale = 4
    img = Image.new("RGBA", (size * scale, size * scale), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    s = size * scale
    d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.22), fill=TEAL)
    # Arch outline
    pad = int(s * 0.20)
    d.rounded_rectangle(
        [pad, int(s * 0.14), s - pad, int(s * 0.88)],
        radius=int(s * 0.30), outline=GOLD, width=max(2, int(s * 0.035)),
    )
    # Crescent: gold circle with a teal circle cut out of it
    cx, cy, r = s // 2, int(s * 0.40), int(s * 0.16)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(240, 214, 150))
    off = int(r * 0.45)
    d.ellipse([cx - r + off, cy - r - off // 2, cx + r + off, cy + r - off // 2], fill=TEAL)
    # Open book: two cream pages
    by = int(s * 0.62)
    d.polygon([(int(s * 0.30), by), (s // 2, int(s * 0.70)), (s // 2, int(s * 0.84)), (int(s * 0.30), int(s * 0.76))], fill=CREAM)
    d.polygon([(int(s * 0.70), by), (s // 2, int(s * 0.70)), (s // 2, int(s * 0.84)), (int(s * 0.70), int(s * 0.76))], fill=(238, 230, 212))
    return img.resize((size, size), Image.LANCZOS)


def wrap(d, text, fnt, max_width):
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if d.textlength(trial, font=fnt) <= max_width:
            line = trial
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def draw_text_block(d, x, y, text, fnt, fill, max_width, leading):
    for line in wrap(d, text, fnt, max_width):
        d.text((x, y), line, font=fnt, fill=fill)
        y += leading
    return y


def button(d, x, y, label, filled):
    fnt = font("DejaVuSans-Bold.ttf", 25)
    w = int(d.textlength(label, font=fnt)) + 44
    h = 52
    if filled:
        d.rounded_rectangle([x, y, x + w, y + h], radius=26, fill=TEAL)
        d.text((x + 22, y + 11), label, font=fnt, fill=(255, 255, 255))
    else:
        d.rounded_rectangle([x, y, x + w, y + h], radius=26, outline=TEAL, width=2)
        d.text((x + 22, y + 11), label, font=fnt, fill=TEAL)
    return x + w + 14


def popup_preview():
    W, H = 760, 1020
    img = Image.new("RGB", (W, H), CREAM)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 64], fill=TEAL_DARK)
    d.text((28, 18), "Preview render, not a Chrome screenshot", font=font("DejaVuSans-Bold.ttf", 24), fill=(255, 255, 255))
    d.rounded_rectangle([36, 96, W - 36, H - 40], radius=28, fill=CARD, outline=BORDER, width=2)
    x = 72
    y = 140
    d.text((x, y), "DAILY REFERENCE", font=font("DejaVuSans-Bold.ttf", 22), fill=TEAL)
    y += 46
    d.text((x, y), "Ibrahim 14:7", font=font("DejaVuSerif-Bold.ttf", 58), fill=INK)
    y += 82
    d.text((x, y), "Monday, 21 December 2026", font=font("DejaVuSans.ttf", 27), fill=MUTED)
    y += 56
    badge = "Sample data"
    fnt = font("DejaVuSans-Bold.ttf", 23)
    bw = int(d.textlength(badge, font=fnt)) + 36
    d.rounded_rectangle([x, y, x + bw, y + 44], radius=22, fill=(246, 234, 210), outline=(232, 213, 168), width=2)
    d.text((x + 18, y + 8), badge, font=fnt, fill=(122, 90, 22))
    y += 76
    d.text((x, y), "Gratitude", font=font("DejaVuSans-Bold.ttf", 32), fill=INK)
    y += 56
    y = draw_text_block(
        d, x, y,
        "Thank one person today for something specific they did for you.",
        font("DejaVuSans.ttf", 29), INK, W - 2 * x, 42,
    )
    y += 26
    nx = button(d, x, y, "Previous day", False)
    button(d, nx, y, "Next day", False)
    y += 76
    nx = button(d, x, y, "Copy reference", True)
    button(d, nx, y, "Options", False)
    y += 96
    d.line([x, y, W - x, y], fill=BORDER, width=2)
    y += 22
    draw_text_block(
        d, x, y,
        "Sample data. Verse text is not bundled. Open your trusted mushaf or "
        "app to read this reference, or add your own verified text in Options.",
        font("DejaVuSans.ttf", 24), MUTED, W - 2 * x, 36,
    )
    return img


def options_preview():
    W, H = 1100, 820
    img = Image.new("RGB", (W, H), CREAM)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 64], fill=TEAL_DARK)
    d.text((28, 18), "Preview render, not a Chrome screenshot", font=font("DejaVuSans-Bold.ttf", 24), fill=(255, 255, 255))
    x = 64
    y = 104
    d.text((x, y), "OPTIONS", font=font("DejaVuSans-Bold.ttf", 22), fill=TEAL)
    y += 44
    d.text((x, y), "Daily reminder and your entries", font=font("DejaVuSerif-Bold.ttf", 44), fill=INK)
    y += 76
    y = draw_text_block(
        d, x, y,
        "No verse text and no translation is bundled. Add text you have "
        "verified yourself and record where you took it from.",
        font("DejaVuSans.ttf", 27), MUTED, W - 2 * x, 40,
    )
    y += 30
    rows = [
        ("Daily notification", "Off by default, at a time you choose"),
        ("Reflection prompt", "Shown in the popup, can be hidden"),
        ("Your verified entries", "Joined into the daily rotation when enabled"),
        ("Storage", "On this device only, nothing is sent anywhere"),
    ]
    for title, sub in rows:
        d.rounded_rectangle([x, y, W - x, y + 92], radius=18, fill=CARD, outline=BORDER, width=2)
        d.ellipse([x + 24, y + 28, x + 60, y + 64], fill=(227, 239, 233), outline=TEAL, width=2)
        d.text((x + 84, y + 14), title, font=font("DejaVuSans-Bold.ttf", 29), fill=INK)
        d.text((x + 84, y + 52), sub, font=font("DejaVuSans.ttf", 24), fill=MUTED)
        y += 112
    return img


def main():
    (ROOT / "icons").mkdir(exist_ok=True)
    (ROOT / "assets").mkdir(exist_ok=True)
    for size in (16, 48, 128):
        draw_icon(size).save(ROOT / "icons" / f"icon{size}.png")
    popup_preview().save(ROOT / "assets" / "preview-popup.png")
    options_preview().save(ROOT / "assets" / "preview-options.png")
    print("icons and preview images written")


if __name__ == "__main__":
    main()
