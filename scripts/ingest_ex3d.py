#!/usr/bin/env python3
"""Split a 16:9 side-by-side Nano Banana 3D exercise render into compact 2-frame WebP sprites.

Usage:
  python scripts/ingest_ex3d.py <key> <source_image_path>
Example:
  python scripts/ingest_ex3d.py ohp C:\\path\\to\\ohp_render.jpg
"""
import os
import sys
from PIL import Image

OUT_DIR = os.path.join("www", "ex3d", "mv")
TARGET_W = 480
QUALITY = 82


def ingest(key: str, src_path: str) -> None:
    if not os.path.exists(src_path):
        raise SystemExit(f"Source file not found: {src_path}")
    os.makedirs(OUT_DIR, exist_ok=True)
    im = Image.open(src_path).convert("RGB")
    w, h = im.size
    half = w // 2
    for idx, box in enumerate([(0, 0, half, h), (half, 0, w, h)]):
        crop = im.crop(box)
        nh = round(crop.height * TARGET_W / crop.width)
        crop = crop.resize((TARGET_W, nh), Image.Resampling.LANCZOS)
        out = os.path.join(OUT_DIR, f"{key}-{idx}.webp")
        crop.save(out, "WEBP", quality=QUALITY, method=6)
        kb = os.path.getsize(out) / 1024.0
        print(f"OK {out} ({TARGET_W}x{nh}, {kb:.1f} KB)")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage: python scripts/ingest_ex3d.py <key> <source_image_path>")
    ingest(sys.argv[1].strip(), sys.argv[2].strip())
