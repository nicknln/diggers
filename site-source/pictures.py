"""Gives every picture its size, and lets phones load a smaller copy from site/img/sizes/ when there is one.
A copy is named after its picture and width, such as r06-side-320.webp. A picture without copies still works, it is just slower on phones."""
import re
from functools import lru_cache
from pathlib import Path

IMG = Path(__file__).resolve().parent.parent / "site/img"
WIDTHS = (320, 720, 960, 1200)
# How wide each kind of picture is shown, so the browser can choose a copy. The first rule that fits is used.
# Phones have very sharp screens, so 60vw there is plenty for the big scenes and saves a lot of loading
SHOWN = (
    (r'class="env"', "(max-width: 40rem) 60vw, (max-width: 64rem) 125vw, 64rem"),
    (r'class="scene"', "max(100vw, 54rem)"),
    (r'class="model-pic"|class="album"', "(max-width: 40rem) 8rem, (max-width: 64rem) 45vw, 24rem"),
    (r'id="shot"', "(max-width: 64rem) 90vw, 40rem"),
    (r'class="turn"', "(max-width: 40rem) 60vw, (max-width: 64rem) 90vw, 40rem"),
    (r'class="dig', "(max-width: 40rem) 60vw, (max-width: 64rem) 90vw, 46rem"),
    (r'class="face"', "9rem"),
    (r'class="follow"', "4rem"),
    (r'aria-pressed="(true|false)"', "10rem"),  # the small photos under the main one
    (r'class="name"', "(max-width: 40rem) 10rem, (max-width: 64rem) 45vw, 18rem"),  # the boxes on the home page
    (r'<a href="[^"]*"><img', "(max-width: 40rem) 8rem, 24rem"),  # the jobs on the home page
)


@lru_cache(None)
def size(name):
    """Width and height of a .webp picture."""
    b = (IMG / name).read_bytes()[:30]
    if b[12:16] == b"VP8X":
        return int.from_bytes(b[24:27], "little") + 1, int.from_bytes(b[27:30], "little") + 1
    if b[12:16] == b"VP8L":
        n = int.from_bytes(b[21:25], "little")
        return (n & 0x3FFF) + 1, (n >> 14 & 0x3FFF) + 1
    return int.from_bytes(b[26:28], "little") & 0x3FFF, int.from_bytes(b[28:30], "little") & 0x3FFF


@lru_cache(None)
def copies(name):
    full = (IMG / name).stat().st_size
    found = [(w, IMG / f"sizes/{name[:-5]}-{w}.webp") for w in WIDTHS]
    return [(w, p.name) for w, p in found if p.exists() and p.stat().st_size < full * 0.9]


def fit(page):
    def better(m):
        tag, root, name = m[0], m[1], m[2]
        if not (IMG / name).exists():
            return tag
        w, h = size(name)
        if " width=" not in tag:
            tag = tag[:-1] + f' width="{w}" height="{h}">'
        if copies(name):
            near = re.sub(r"<img[^>]*>", "", page[max(0, m.start() - 600):m.start()])[-110:] + tag
            shown = next((s for rule, s in SHOWN if re.search(rule, near)), "(max-width: 64rem) 90vw, 50rem")
            files = ", ".join(f"{root}img/sizes/{f} {n}w" for n, f in copies(name))
            tag = tag[:-1] + f' srcset="{files}, {root}img/{name} {w}w" sizes="{shown}">'
        return tag
    return re.sub(r'<img[^>]*? src="(/?)img/([\w-]+\.webp)"[^>]*>', better, page)
