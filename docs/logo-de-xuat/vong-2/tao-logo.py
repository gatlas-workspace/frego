"""Logo Frego vòng 2: chữ một màu tím, màu hãng xe đưa vào hình khối (liền mạch, không tô từng chữ)."""
import base64, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = base64.b64encode(open(os.path.join(HERE, 'BeVietnamPro-ExtraBold.ttf'), 'rb').read()).decode()

INDIGO = '#3D3BD4'
BRANDS = ['#00B14F', '#FFD21F', '#00B8D9']  # Grab, Be, Green SM

# Đo trong trình duyệt: cỡ 90, chữ O bắt đầu ở x=554.6, mực chữ O 556.6–626.6, đỉnh 380, đáy 449, nét 16.
O_CX, O_CY, O_R, STROKE = 591.6, 414.5, 26.5, 16
TEXT = 'x="466" y="448" text-anchor="middle" font-family="FregoLogo" font-weight="800" font-size="90"'

BODY = (
    '<rect x="217" y="216" width="590" height="394" rx="48" fill="#fff"/>'
    '<path d="M404 600 C424 600 432 612 438 626 L485 740 C498 772 526 772 539 740 L586 626 '
    'C592 612 600 600 620 600 Z" fill="#fff"/>'
    f'<circle cx="217" cy="413" r="57" fill="{INDIGO}"/><circle cx="807" cy="413" r="57" fill="{INDIGO}"/>'
)


def word(wheel):
    if not wheel:
        return f'<text {TEXT} fill="{INDIGO}">FREGO</text>'
    # Giữ chỗ chữ O (trong suốt) để FREG đứng đúng vị trí, rồi vẽ bánh xe 3 màu thay O.
    s = f'<text {TEXT} fill="{INDIGO}">FREG<tspan fill="none">O</tspan></text>'
    gap = 7  # độ, khe nhỏ giữa ba cung; Grab → Be → Green SM theo chiều kim đồng hồ từ đỉnh
    pt = lambda a: (O_CX + O_R * math.cos(math.radians(a)), O_CY + O_R * math.sin(math.radians(a)))
    for i, c in enumerate(BRANDS):
        a0 = -90 + i * 120 + gap / 2
        (x0, y0), (x1, y1) = pt(a0), pt(a0 + 120 - gap)
        s += (f'<path d="M{x0:.2f} {y0:.2f} A{O_R} {O_R} 0 0 1 {x1:.2f} {y1:.2f}" fill="none" stroke="{c}" '
              f'stroke-width="{STROKE}"/>')
    return s


def lane():
    x0, x1, y, h, g = 308, 626, 470, 12, 8
    w = (x1 - x0 - 2 * g) / 3
    return ''.join(f'<rect x="{x0 + i * (w + g):.1f}" y="{y}" width="{w:.1f}" height="{h}" rx="{h / 2}" fill="{c}"/>'
                   for i, c in enumerate(BRANDS))


def perforation(colored):
    if not colored:
        return ''.join(f'<line x1="676" y1="{268 + i * 46.5:.1f}" x2="676" y2="{292 + i * 46.5:.1f}" stroke="{INDIGO}" '
                       'stroke-width="22" stroke-linecap="round"/>' for i in range(7))
    top, bottom, g = 268, 560, 26
    L = (bottom - top - 2 * g) / 3
    return ''.join(f'<line x1="676" y1="{top + i * (L + g):.1f}" x2="676" y2="{top + i * (L + g) + L:.1f}" stroke="{c}" '
                   'stroke-width="22" stroke-linecap="round"/>' for i, c in enumerate(BRANDS))


VARIANTS = {
    'pb1-banh-xe': ('PB1 · Chữ O thành bánh xe 3 màu', dict(wheel=True, lane=False, perf=False)),
    'pb2-lan-duong': ('PB2 · Vạch 3 màu dưới chữ', dict(wheel=False, lane=True, perf=False)),
    'pb3-rang-cua': ('PB3 · Răng cưa 3 đoạn màu hãng', dict(wheel=False, lane=False, perf=True)),
    'pb4-banh-xe-rang-cua': ('PB4 · Bánh xe + răng cưa màu', dict(wheel=True, lane=False, perf=True)),
}


def svg(name, size=1024):
    o = VARIANTS[name][1]
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="{size}" height="{size}">'
            f'<defs><style>@font-face{{font-family:FregoLogo;src:url(data:font/ttf;base64,{FONT}) format("truetype");font-weight:800}}</style></defs>'
            f'<rect width="1024" height="1024" fill="{INDIGO}"/>' + BODY + perforation(o['perf'])
            + (lane() if o['lane'] else '') + word(o['wheel']) + '</svg>')


out = os.path.join(HERE, 'out2')
os.makedirs(out, exist_ok=True)
for n in VARIANTS:
    open(os.path.join(out, f'{n}.svg'), 'w', encoding='utf-8').write(svg(n))
    open(os.path.join(out, f'{n}.html'), 'w', encoding='utf-8').write(
        f'<!doctype html><html><body style="margin:0;background:{INDIGO}">' + svg(n) + '</body></html>')

cards = ('<div class="c"><img src="../goc.png" width="300"><div class="row"><img src="../goc.png" width="96" class="r">'
         '<img src="../goc.png" width="48" class="r"></div><p>Logo hiện tại</p></div>')
for n, (label, _) in VARIANTS.items():
    cards += f'<div class="c">{svg(n, 300)}<div class="row"><span class="r">{svg(n, 96)}</span><span class="r">{svg(n, 48)}</span></div><p>{label}</p></div>'
open(os.path.join(out, 'so-sanh.html'), 'w', encoding='utf-8').write(
    '<!doctype html><html><head><meta charset="utf-8"><style>'
    'body{margin:0;padding:28px;background:#F5F6FA;font:600 15px/1.4 Segoe UI,sans-serif;color:#14152B}'
    '.g{display:grid;grid-template-columns:repeat(5,300px);gap:24px}.c svg,.c>img{border-radius:24px;display:block}'
    '.row{display:flex;gap:14px;align-items:flex-end;margin-top:12px}.r,.r svg{border-radius:22%;overflow:hidden;display:block}'
    'p{margin:10px 0 0}</style></head><body><div class="g">' + cards + '</div></body></html>')
print('ok')
