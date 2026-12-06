"""Rebuild the small, antialiased Spectrum aperture icons."""
from pathlib import Path
from math import cos, sin, pi
from PIL import Image, ImageDraw

dest = Path(__file__).resolve().parents[1] / "public" / "icons"
dest.mkdir(parents=True, exist_ok=True)
size = 512
icon = Image.new("RGBA", (size, size))
draw = ImageDraw.Draw(icon)
colors = ["#d2baff", "#b39aff", "#9683f1", "#7778de", "#8ba9ed", "#adbbff"]
for i, color in enumerate(colors):
    angle = i * pi / 3 - pi / 2
    points = [(r * cos(angle + a) + 256, r * sin(angle + a) + 256)
              for r, a in [(235, 0), (235, pi / 3 - .055), (126, pi / 3 + .40), (96, .58)]]
    draw.polygon(points, fill=color)
for dimension in (16, 32, 48, 128):
    icon.resize((dimension, dimension), Image.Resampling.LANCZOS).save(dest / f"{dimension}.png")
