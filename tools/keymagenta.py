#!/usr/bin/env python3
"""Chroma-key pure magenta (#FF00FF) -> transparent PNG, with despill + 1px alpha erosion.

Usage: keymagenta.py <input.webp|png|jpg> <output.png>

Why not ffmpeg colorkey: plain colorkey leaves a magenta fringe on the edges.
This script uses a distance-based alpha ramp, despills the fringe, then
erodes alpha by 1px to kill the last fringe ring.

- Distance from pure magenta (255,0,255), normalized 0..1 (max ~441):
  dist < 0.08 -> transparent, dist > 0.30 -> opaque, smooth ramp between.
- Despill: magenta contaminates the R and B channels; G is clean. For
  semi-transparent edge pixels, clamp R and B to at most G+40.
- Then erode alpha by 1px (MinFilter) to remove the last fringe ring.

Requires: Pillow, numpy.  pip install Pillow numpy
"""
import sys

import numpy as np
from PIL import Image, ImageFilter

inp, outp = sys.argv[1], sys.argv[2]
img = Image.open(inp).convert("RGB")
arr = np.asarray(img).astype(np.float32)
r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]

# distance from pure magenta (255,0,255), normalized 0..1 (max dist ~441)
dist = np.sqrt((r - 255) ** 2 + g ** 2 + (b - 255) ** 2) / 441.0
alpha = np.clip((dist - 0.08) / (0.30 - 0.08), 0.0, 1.0)

# despill: magenta adds R and B; clamp them near G for semi-transparent edge pixels
edge = alpha < 0.98
r2 = np.where(edge, np.minimum(r, g + 40), r)
b2 = np.where(edge, np.minimum(b, g + 40), b)

rgba = np.dstack([r2, g, b2, alpha * 255]).astype(np.uint8)
out = Image.fromarray(rgba, "RGBA")

# erode alpha 1px to remove the last fringe ring
a = out.split()[3].filter(ImageFilter.MinFilter(3))
out.putalpha(a)
out.save(outp)
print(f"wrote {outp} size={out.size}")
