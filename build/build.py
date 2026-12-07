#!/usr/bin/env python3
"""Reads content.json, writes assets/*.svg, README.md and CERTIFICATES.md. No dependencies.

    python3 build/build.py
"""
import base64
import html
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
C = json.loads((ROOT / "content.json").read_text(encoding="utf-8"))
FONT = json.loads((ROOT / "build" / "glyphs.json").read_text(encoding="utf-8"))
OUT = ROOT / "assets"
OUT.mkdir(exist_ok=True)

INK, WHITE, SOFT = "#0d0933", "#ffffff", "#c3cbff"
# slow -> fast
BODY = [(0, "#140a3d"), (.3, "#2a0f8c"), (.62, "#4a17d6"), (.8, "#2440f0"), (.92, "#0d7bf2"), (1, "#14b4f7")]
LINE = [(0, "#4a2fe0"), (.3, "#7a3cff"), (.62, "#a46bff"), (.8, "#5c8dff"), (.92, "#35ccff"), (1, "#a8f1ff")]
BODY_LIGHT = [(0, "#8f78ff"), (.3, "#5a25e6")] + BODY[2:]
LINE_LIGHT = [(0, "#d9d0ff"), (.3, "#b79bff")] + LINE[2:]


# ---------- helpers ----------
def lerp(a, b, t):
    return a + (b - a) * t


def ramp(stops, t):
    for (p, c), (p2, c2) in zip(stops, stops[1:]):
        if t <= p2:
            k = (t - p) / (p2 - p)
            rgb = [round(lerp(int(c[i:i + 2], 16), int(c2[i:i + 2], 16), k)) for i in (1, 3, 5)]
            return "#%02x%02x%02x" % tuple(rgb)
    return stops[-1][1]


def glyph(ch):
    return FONT["glyphs"].get(ch) or FONT["glyphs"]["?"]


def width(s, size):
    return sum(glyph(c)[0] for c in s) * size / FONT["em"]


def text(s, x, y, size, fill, max_w=None, cls=""):
    """Text as outlines, so it looks the same on every device. Shrinks to max_w."""
    if max_w and width(s, size) > max_w:
        size *= max_w / width(s, size)
    k, out, pos = size / FONT["em"], [], 0
    for c in s:
        w, d = glyph(c)
        if d:
            out.append(f'<path transform="translate({pos} 0)" d="{d}"/>')
        pos += w
    c = f' class="{cls}"' if cls else ""
    return f'<g{c} fill="{fill}"><g transform="translate({x:.1f} {y:.1f}) scale({k:.4f} {-k:.4f})">{"".join(out)}</g></g>'


def pulse(per):
    return ("@media (prefers-reduced-motion:no-preference){.b{animation:p %gs linear infinite}}"
            "@keyframes p{0%%,9%%,100%%{opacity:1}3%%{opacity:.12}}" % per)


def svg(name, w, h, body, label, css="", x=0, y=0):
    label = html.escape(label, quote=True)
    (OUT / name).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" fill="none" role="img" aria-label="{label}">'
        f"<title>{label}</title><style>{css}</style>{body}</svg>", encoding="utf-8")


# ---------- hero: .arc ----------
R, W = 100, 66
B = R + W / 2


def lettering():
    rx = R + W / 2 + 46 + W / 2
    cx = rx + R + 22 + 18 + R + W / 2
    an = math.radians(43)
    c, s = R * math.cos(an), R * math.sin(an)
    d = (f"M{R} 0A{R} {R} 0 1 1 {R} -0.01M{R} {-B}V{B}"
         f"M{rx} {-B}V{B}M{rx} 0A{R} {R} 0 0 1 {rx + R} {-R}h22"
         f"M{cx + c:.1f} {-s:.1f}A{R} {R} 0 1 0 {cx + c:.1f} {s:.1f}")
    return d, cx + R


def hero(mode):
    dark = mode == "dark"
    line, body, top = (LINE, BODY, WHITE) if dark else (LINE_LIGHT, BODY_LIGHT, INK)
    d, xr = lettering()
    dr, n, t_in, per = 41, 72, .95, 6.5
    dx, dy = -R - W / 2 - 24 - dr, B - dr
    mid = (dx - dr + xr) / 2
    x0, x1 = 600 + 1.36 * (dx - dr - mid), 600 + 1.36 * (xr - mid) - 10
    css = ("@media (prefers-reduced-motion:no-preference){.e{animation:a .01s backwards}.b{animation:p %gs linear infinite}"
           ".f{animation:a .01s %gs backwards}.s{animation:a .7s %gs backwards}}"
           "@keyframes a{from{opacity:0}}@keyframes p{0%%,9%%,100%%{opacity:1}3%%{opacity:.12}}" % (per, t_in, t_in + .1))
    o = [f'<defs><path id="w" d="{d}"/><circle id="d" cx="{dx}" cy="{dy}" r="{dr}"/></defs>']
    for i in range(n + 1):
        t = i / n
        s = t ** 2.5  # equal time between copies, growing distance
        x = lerp(1150, 600, s) - 235 * math.sin(math.pi * s)
        y = lerp(118, 420, s) - 84 * math.sin(math.pi * s)
        k, rot = lerp(.06, 1.36, s), lerp(64, 0, s)
        tr = f"translate({x:.1f} {y:.1f}) rotate({rot:.1f}) scale({k:.3f}) translate({-mid:.0f} 0)"
        if i == n:
            o.append(f'<g transform="{tr}" class="f"><use href="#w" stroke="{top}" stroke-width="{W}"/><use href="#d" fill="{top}"/></g>')
            break
        a, f, sw = ramp(line, t), ramp(body, t), 2.6 / k
        o.append(f'<g transform="{tr}" class="e" style="animation-delay:{i * t_in / n:.3f}s">'
                 f'<use href="#w" stroke="{a}" stroke-width="{W}"/><use href="#d" fill="{a}"/>'
                 f'<g class="b" style="animation-delay:{2.6 + i * t_in / n:.3f}s"><use href="#w" stroke="{f}" stroke-width="{W - 2 * sw:.1f}"/>'
                 f'<circle cx="{dx}" cy="{dy}" r="{max(0, dr - sw):.1f}" fill="{f}"/></g></g>')
    size = 56 * (x1 - x0) / width(C["tagline"], 56)
    size = min(size, 86)
    o.append(text(C["tagline"], x0, 698, size, top, cls="s"))
    svg(f"hero-{mode}.svg", 1128, 718, "".join(o), ".arc. " + C["tagline"], css, 39, 12)


# ---------- button ----------
def button(mode):
    dark = mode == "dark"
    top, ink = (WHITE, INK) if dark else (INK, WHITE)
    line, body = (LINE, BODY) if dark else (LINE_LIGHT, BODY_LIGHT)
    w, h, n = 1128, 132, 30
    size = 50
    pw = width(C["button"], size) + 130
    o = []
    for i in range(n):
        t = i / n
        x = 2 + (w - pw - 4) * t ** 2.2
        o.append(f'<rect x="{x:.1f}" y="2" width="{pw:.1f}" height="{h - 4}" rx="{h / 2 - 2}" fill="{ramp(line, t)}"/>'
                 f'<rect class="b" style="animation-delay:{i * .03:.2f}s" x="{x + 2:.1f}" y="4" width="{pw - 4:.1f}" height="{h - 8}" rx="{h / 2 - 4}" fill="{ramp(body, t)}"/>')
    o.append(f'<rect x="{w - pw - 2:.1f}" y="1" width="{pw:.1f}" height="{h - 2}" rx="{h / 2 - 1}" fill="{top}"/>')
    o.append(text(C["button"], w - pw - 2 + 65, h / 2 + 17, size, ink))
    svg(f"button-{mode}.svg", w, h, "".join(o), C["button"], pulse(4))


# ---------- stack: one trail that winds down and gets longer with every new skill ----------
NAMES = [i if isinstance(i, str) else i["name"] for i in C["stack"]]


def stack(mode):
    dark = mode == "dark"
    top, ink = (WHITE, INK) if dark else (INK, WHITE)
    line, body = (LINE, BODY) if dark else (LINE_LIGHT, BODY_LIGHT)
    w, band, pitch, size, gap = 1128, 84, 112, 46, 74
    turn = pitch / 2
    left, right = turn + band / 2, w - turn - band / 2   # ends of the straight parts
    title = C.get("stack_title", "Stack")
    ts = min(104, 104 * 420 / width(title, 104))
    first = width(title, ts) + 46 + band / 2             # the trail starts after the title

    # 1. split skills into rows
    rows, x = [[]], first
    for name in NAMES:
        pw = min(width(name, size) + 72, right - left - 2 * gap)
        if rows[-1] and x + gap + pw + 20 > right or x + gap + pw > right:
            rows.append([])
            x = left - gap + 20
        rows[-1].append((name, pw))
        x += gap + pw

    # 2. place them: full rows are spread evenly, the last one ends with its last skill
    pills, path = [], []                                  # path: (length, function of distance)
    for j, row in enumerate(rows):
        a, last, back = (first if j == 0 else left), j == len(rows) - 1, j % 2
        y = 4 + band / 2 + j * pitch
        free = (right - a - sum(q for _, q in row)) / (len(row) + (0 if last and len(row) > 1 else 1))
        free = min(free, 150) if last else free
        x = a
        for name, pw in row:
            x += free
            pills.append((name, left + right - x - pw if back else x, y, pw))
            x += pw
        end = x - band / 2 if last else right
        path.append((end - a, lambda d, a=a, y=y, k=back: (left + right - a - d if k else a + d, y)))
        if not last:
            cx, sg = (left, -1) if back else (right, 1)
            path.append((math.pi * turn, lambda d, cx=cx, sg=sg, y=y: (
                cx + sg * turn * math.sin(d / turn), y + turn - turn * math.cos(d / turn))))

    total, o, ds, d = sum(q for q, _ in path), [], [], 0
    while d < total:                                      # spacing grows along the whole way
        ds.append(d)
        d += lerp(7, 34, d / total)
    for i, d in enumerate(ds):
        t, q = d / total, 0
        while d > path[q][0]:
            d -= path[q][0]
            q += 1
        x, y = path[q][1](d)
        o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{band / 2}" fill="{ramp(line, t)}"/>'
                 f'<circle class="b" style="animation-delay:{i * .02:.2f}s" cx="{x:.1f}" cy="{y:.1f}" r="{band / 2 - 2}" fill="{ramp(body, t)}"/>')
    for name, x, y, pw in pills:
        z = min(size, size * (pw - 72) / width(name, size))
        o.append(f'<rect x="{x:.1f}" y="{y - band / 2:.1f}" width="{pw:.1f}" height="{band}" rx="{band / 2}" fill="{top}"/>'
                 + text(name, x + (pw - width(name, z)) / 2, y + z * .34, z, ink))
    o.append(text(title, 0, 4 + band / 2 + ts * .35, ts, top))
    svg(f"stack-{mode}.svg", w, (len(rows) - 1) * pitch + band + 88, "".join(o), title + ": " + ", ".join(NAMES), pulse(6), 0, -40)


# ---------- quiet button: "all projects", "all certificates" ----------
def more(name, label, back=False):
    w, h, n = 1128, 108, 15
    o = [f'<rect width="{w}" height="{h}" rx="{h / 2}" fill="{INK}"/>']
    tw = width(label, 42)
    x0, x1 = (w - tw - 110, 70) if back else (tw + 110, w - 70)
    for i in range(n):                                    # arrows picking up speed
        t = i / (n - 1)
        x, k = lerp(x0, x1, t ** 1.8), (-1 if back else 1) * lerp(11, 22, t)
        o.append(f'<path class="b" style="animation-delay:{i * .05:.2f}s" d="M{x - k / 2:.1f} {h / 2 - abs(k):.1f}l{k:.1f} {abs(k):.1f}l{-k:.1f} {abs(k):.1f}" '
                 f'stroke="{ramp(LINE, t) if i < n - 1 else WHITE}" stroke-width="{lerp(3, 7, t):.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
    o.append(text(label, w - tw - 54 if back else 54, h / 2 + 15, 42, WHITE))
    svg(f"{name}.svg", w, h, "".join(o), label, pulse(4))


# ---------- project banners ----------
def poly(n, r, rnd=0):
    return "M" + "L".join(f"{r * math.cos(2 * math.pi * i / n - math.pi / 2):.1f} {r * math.sin(2 * math.pi * i / n - math.pi / 2):.1f}" for i in range(n)) + "Z"


SHAPES = [
    '<rect x="-100" y="-100" width="200" height="200" rx="46"/>',
    '<circle r="100"/>',
    f'<path d="{poly(6, 108)}" stroke-linejoin="round"/>',
]
# start x,y -> end x,y, bend x,y, scale from-to, turn, copies
PATHS = [
    (70, 70, 900, 210, 60, -50, .05, 1.5, -190, 64),
    (70, 60, 410, 146, 60, 60, .05, 1.1, 0, 36),
    (490, 50, 400, 148, -270, 26, .05, 1.1, 170, 48),
]
IDS = 'id="s"'
PAD = 8  # half of the gap between banners standing in one row


def picture(path, k):
    """Optional project image, shown inside the last shape."""
    f = ROOT / path
    mime = {"jpg": "jpeg", "svg": "svg+xml"}.get(f.suffix[1:].lower(), f.suffix[1:].lower())
    data = base64.b64encode(f.read_bytes()).decode()
    return (f'<clipPath id="i"><use href="#s"/></clipPath><image clip-path="url(#i)" x="-110" y="-110" width="220" height="220" '
            f'preserveAspectRatio="xMidYMid slice" href="data:image/{mime};base64,{data}"/>')


def project(i, p):
    w, h = (1128, 420) if i == 0 else (556, 420)
    ax, ay, bx, by, kx, ky, s0, s1, turn, n = PATHS[i]
    o = [f'<clipPath id="c"><rect width="{w}" height="{h}" rx="36"/></clipPath><defs>{SHAPES[i].replace(" ", chr(32) + IDS + chr(32), 1)}</defs>'
         f'<g clip-path="url(#c)"><rect width="{w}" height="{h}" fill="{INK}"/>']
    for q in range(n + 1):
        t = q / n
        s = t ** 2.2
        x = lerp(ax, bx, s) + kx * math.sin(math.pi * s)
        y = lerp(ay, by, s) + ky * math.sin(math.pi * s)
        k = lerp(s0, s1, s)
        tr = f'transform="translate({x:.1f} {y:.1f}) rotate({lerp(turn, 0, s):.1f}) scale({k:.3f})"'
        if q < n:
            o.append(f'<g {tr}><use href="#s" fill="{ramp(LINE, t)}"/><use class="b" style="animation-delay:{i * .5 + q * .022:.2f}s" href="#s" '
                     f'fill="{ramp(BODY, t)}" stroke="{ramp(LINE, t)}" stroke-width="{2.4 / k:.2f}"/></g>')
        elif p.get("image"):
            o.append(f'<g {tr}><use href="#s" fill="{WHITE}"/>{picture(p["image"], k)}</g>')
        else:
            z, ch = 120, p["title"][:1].upper()
            o.append(f'<g {tr}><use href="#s" fill="{WHITE}"/>{text(ch, -width(ch, z) / 2, z * .35, z, INK)}</g>')
    ts, ss, m = (76, 38, 48) if i == 0 else (56, 34, 36)
    mw = 620 if i == 0 else w - 2 * m
    o.append("</g>" + text(p["title"], m, h - m - ss - 14, ts, WHITE, mw) + text(p["text"], m, h - m, ss, SOFT, mw))
    label = f'{p["title"]}. {p["text"]}'
    if i == 0:
        svg("project-1.svg", w, h, "".join(o), label, pulse(6))
    else:
        svg(f"project-{i + 1}.svg", w + PAD, h, "".join(o), label, pulse(6), 0 if i == 1 else -PAD)


# ---------- education: semesters, further apart as the speed grows ----------
def education():
    e = C["education"]
    w, h, n, now = 1128, 470, e["total"], e["semester"]
    o = [f'<rect width="{w}" height="{h}" rx="36" fill="{INK}"/>']

    def at(s):
        return lerp(100, 1018, s), lerp(370, 110, s ** 2.3), lerp(46, 62, s)
    steps = [(i / (n - 1)) ** 1.12 for i in range(n)]
    done = steps[now - 1]
    road = "L".join("%.1f %.1f" % at(lerp(done, 1, i / 40))[:2] for i in range(41))
    o.append(f'<path d="M{road}" stroke="#4a3aa8" stroke-width="3" stroke-dasharray="1 13" stroke-linecap="round"/>')
    m = 12 * now
    for i in range(m):
        t = i / m
        x, y, r = at(done * t ** 1.5)
        o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{ramp(LINE, t)}"/>'
                 f'<circle class="b" style="animation-delay:{i * .03:.2f}s" cx="{x:.1f}" cy="{y:.1f}" r="{r - 2:.1f}" fill="{ramp(BODY, t)}"/>')
    for i, s in enumerate(steps):
        (x, y, r), num = at(s), str(i + 1)
        col = WHITE
        if i + 1 == now:
            r, col = r + 8, INK
            o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{WHITE}"/>')
        elif i + 1 > now:
            col = ramp(LINE, lerp(.6, 1, s))
            o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{INK}" stroke="{col}" stroke-width="3"/>')
        z = r * .9
        o.append(text(num, x - width(num, z) / 2, y + z * .35, z, col))
    status = e.get("status", "Year {year}, semester {semester}").format(year=(now + 1) // 2, semester=now, total=n)
    z = min(42, 42 * 430 / width(status, 42))
    o.append(text(e["title"], 48, 112, 76, WHITE, 640) + text(e["text"], 48, 168, 36, SOFT, 700)
             + text(status, w - 48 - width(status, z), h - 48, z, WHITE))
    svg("education.svg", w, h, "".join(o), f'{e["title"]}. {e["text"]}. {status}', pulse(5))


# ---------- certificates: each seal is a guilloche, like on banknotes ----------
def certificate(i, c):
    w, h = 364, 460
    o = [f'<rect width="{w}" height="{h}" rx="28" fill="{INK}"/>']
    n, rx, ry, off = [(36, 92, 50, 44), (40, 70, 70, 62), (30, 128, 34, 0)][i % 3]
    if i > 2:  # further sheets get their own pattern
        n, rx, ry, off = 28 + i * 5 % 17, 60 + i * 23 % 37, 40 + i * 17 % 41, 24 + i * 11 % 30
    for q in range(n):
        t = q / n
        o.append(f'<ellipse transform="translate({w / 2} 168) rotate({(360 if off else 180) * t:.1f}) translate({off} 0)" rx="{rx}" ry="{ry}" '
                 f'stroke="{ramp(LINE, .3 + .7 * abs(1 - 2 * t))}" stroke-width="1.8"/>')
    o.append(f'<circle cx="{w / 2}" cy="168" r="20" fill="{WHITE}"/>')
    for s, y, z, col in ((c["title"], 376, 46, WHITE), (c["text"], 424, 36, SOFT)):
        z = min(z, z * (w - 48) / width(s, z))
        o.append(text(s, w / 2 - width(s, z) / 2, y, z, col))
    # three sheets share a 1128 row: 376 each, the gaps live inside the files
    svg(f"certificate-{i + 1}.svg", 376, h, "".join(o), f'{c["title"]}. {c["text"]}', "", (0, -6, -12)[i % 3])


# ---------- README ----------
def themed(name, alt):
    return (f'<picture><source media="(prefers-color-scheme: dark)" srcset="assets/{name}-dark.svg">'
            f'<img src="assets/{name}-light.svg" width="100%" alt="{html.escape(alt, quote=True)}"></picture>')


def single(name, alt, w="100%"):
    return f'<img src="assets/{name}.svg" width="{w}" alt="{html.escape(alt, quote=True)}">'


def link(url, inner):
    # an image without a link would open its own file on GitHub
    return f'<a href="{html.escape(url or C["site"], quote=True)}">{inner}</a>'


def sheets(items, start):
    return "".join(link(c["link"], single(f"certificate-{i}", c["title"], "33.3%")) for i, c in enumerate(items, start))


def page(name, blocks, align="center"):
    (ROOT / name).write_text("<!-- made by build/build.py from content.json -->\n\n" +
                             "\n\n".join(f'<p align="{align}">\n{b}\n</p>' for b in blocks) + "\n", encoding="utf-8")


def readme():
    pr, ce, ed = C["projects"][:3], C["certificates"], C["education"]
    go = link(C["site"], themed("button", C["button"]))
    blocks = [link(C["site"], themed("hero", ".arc. " + C["tagline"])), go,
              link(C["site"], themed("stack", "Stack: " + ", ".join(NAMES)))]
    if pr:
        blocks.append(link(pr[0]["link"], single("project-1", pr[0]["title"])))
    if pr[1:]:
        blocks.append("".join(link(p["link"], single(f"project-{i}", p["title"], "50%")) for i, p in enumerate(pr[1:], 2)))
    if pr:
        blocks.append(link(C.get("all_projects_link", "https://github.com/arcash3nka?tab=repositories"),
                           single("all-projects", C.get("all_projects", "All projects"))))
    blocks.append(link(ed["link"], single("education", f'{ed["title"]}, {ed["text"]}')))
    if ce:
        blocks.append(sheets(ce[:3], 1))
        blocks.append(link("CERTIFICATES.md", single("all-certificates", C.get("all_certificates", "All certificates"))))
        page("CERTIFICATES.md", [sheets(ce[i:i + 3], i + 1) for i in range(0, len(ce), 3)]
             + [link("https://github.com/arcash3nka", single("back", C.get("back", "Back to profile")))], "left")
    blocks.append(go)
    page("README.md", blocks)


for old in OUT.glob("*.svg"):
    old.unlink()
for m in ("dark", "light"):
    hero(m), button(m), stack(m)
for i, p in enumerate(C["projects"][:3]):
    project(i, p)
education()
for i, c in enumerate(C["certificates"]):
    certificate(i, c)
more("all-projects", C.get("all_projects", "All projects"))
more("all-certificates", C.get("all_certificates", "All certificates"))
more("back", C.get("back", "Back to profile"), back=True)
readme()
print("ok:", len(list(OUT.glob("*.svg"))), "svg")
