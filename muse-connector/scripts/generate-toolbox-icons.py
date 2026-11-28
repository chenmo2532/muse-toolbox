"""Generate simple Muse Toolbox application icons with Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
icons = root / "src-tauri" / "icons"
icons.mkdir(exist_ok=True)

size = 512
image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
draw = ImageDraw.Draw(image)
draw.rounded_rectangle((20, 20, 492, 492), radius=112, fill="#172554")
draw.rounded_rectangle((54, 54, 458, 458), radius=86, fill="#2563eb")
# A canvas grid and three connected workflow cards.
for x in range(110, 440, 64):
    draw.line((x, 95, x, 420), fill="#60a5fa", width=2)
for y in range(110, 440, 64):
    draw.line((94, y, 420, y), fill="#60a5fa", width=2)
draw.line((142, 276, 254, 176, 368, 276), fill="#ffffff", width=24, joint="curve")
for x, y in ((142, 276), (254, 176), (368, 276)):
    draw.rounded_rectangle((x-39, y-39, x+39, y+39), radius=17, fill="#dbeafe", outline="#ffffff", width=7)
    draw.ellipse((x-9, y-9, x+9, y+9), fill="#1d4ed8")

for side, name in ((32, "32x32.png"), (128, "128x128.png"), (256, "128x128@2x.png")):
    image.resize((side, side), Image.Resampling.LANCZOS).save(icons / name)
image.save(icons / "icon.ico", sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
image.resize((128, 128), Image.Resampling.LANCZOS).save(root.parent / "assets" / "muse-toolbox-logo.png")
