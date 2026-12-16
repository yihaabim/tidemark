"""Turns captured PNGs into the entry's JPEG screenshots (each under 256 KiB) and builds a replica of the
judge's contact sheet from the RULES text: the cover fitted inside 768 x 480 on top, the other shots in
one row of smaller cells beneath, never enlarged; plus the same sheet at 40% for the glance test.
Usage: python3 tools/finish-shots.py <raw_png_dir> <screenshots_dir> <sheet_out_dir>"""
import sys, os, io
from PIL import Image

raw, shots, out = sys.argv[1:4]
os.makedirs(shots, exist_ok=True)
os.makedirs(out, exist_ok=True)
names = sorted(n for n in os.listdir(raw) if n.endswith('.png'))
images = []
for n in names:
    im = Image.open(os.path.join(raw, n)).convert('RGB')
    for q in (92, 90, 88, 85, 82, 78, 74, 70):
        buf = io.BytesIO()
        im.save(buf, 'JPEG', quality=q, optimize=True, subsampling=0 if q >= 88 else 2)
        if buf.tell() <= 250 * 1024:
            break
    path = os.path.join(shots, n[:-4] + '.jpg')
    with open(path, 'wb') as f:
        f.write(buf.getvalue())
    print(f'{path}: {buf.tell()} bytes, quality {q}, {im.size[0]}x{im.size[1]}')
    images.append(Image.open(path).convert('RGB'))

def fit(im, w, h):
    s = min(w / im.width, h / im.height, 1.0)
    return im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)

cover = fit(images[0], 768, 480)
rest = images[1:]
cell_w = 768 // max(1, len(rest))
cells = [fit(im, cell_w - 4, 480) for im in rest]
row_h = max((c.height for c in cells), default=0)
sheet = Image.new('RGB', (768, cover.height + (row_h + 4 if cells else 0)), 'white')
sheet.paste(cover, ((768 - cover.width) // 2, 0))
for i, c in enumerate(cells):
    sheet.paste(c, (i * cell_w + 2, cover.height + 4))
sheet.save(os.path.join(out, 'contact-sheet.jpg'), quality=85)
small = sheet.resize((round(sheet.width * 0.4), round(sheet.height * 0.4)), Image.LANCZOS)
small.save(os.path.join(out, 'contact-sheet-40.png'))
print('sheet', sheet.size, 'small', small.size)
