"""Turn one logo PNG into every favicon and logo size the site uses."""
import sys
from pathlib import Path
from PIL import Image

src = Path(sys.argv[1] if len(sys.argv) > 1 else "~/Downloads/ii-logo.png").expanduser()
out = Path(__file__).resolve().parents[1] / "frontend" / "public"
CREAM = (255, 246, 232, 255)

if not src.is_file():
    sys.exit(f"Can't find {src}. Save your logo there as ii-logo.png.")
logo = Image.open(src).convert("RGBA")
w, h = logo.size
if w != h:
    sys.exit(f"Your logo is {w}x{h}. It needs to be square.")
if w < 512:
    sys.exit(f"Your logo is only {w}px. Use 512x512 or larger.")


def sized(n):
    return logo.resize((n, n), Image.LANCZOS)


def on_cream(width, height, n):
    canvas = Image.new("RGBA", (width, height), CREAM)
    canvas.alpha_composite(sized(n), ((width - n) // 2, (height - n) // 2))
    return canvas.convert("RGB")


files = {
    "favicon-32x32.png": sized(32),
    "icon-192.png": sized(192),
    "icon-512.png": sized(512),
    "apple-touch-icon.png": on_cream(180, 180, 144),
    "og-image.png": on_cream(1200, 630, 450),
}
for name, img in files.items():
    img.save(out / name, "PNG", optimize=True)
    print("Made", name)
logo.save(out / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("Made favicon.ico")
