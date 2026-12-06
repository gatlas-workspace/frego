"""Sinh logo Frego chữ nhiều màu hãng xe (SVG + HTML để chụp PNG bằng Edge chạy ẩn)."""
import base64, os

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = base64.b64encode(open(os.path.join(HERE, 'BeVietnamPro-ExtraBold.ttf'), 'rb').read()).decode()

INDIGO, DEEP = '#3D3BD4', '#2E2CB0'
GRAB, BE, GSM = '#00B14F', '#FFD21F', '#00B8D9'

# Phương án: (tên, màu từng chữ F R E G O, có bóng chữ, màu gạch răng cưa)
VARIANTS = {
    'pa1-phang': ([INDIGO, GRAB, BE, GSM, INDIGO], False, None),
    'pa2-bong': ([INDIGO, GRAB, BE, GSM, INDIGO], True, None),
    'pa3-rangcua': ([INDIGO] * 5, False, [GRAB, BE, GSM]),
    'pa4-bong-rangcua': ([INDIGO, GRAB, BE, GSM, INDIGO], True, [GRAB, BE, GSM]),
}

BODY = (
    # Thân vé: chữ nhật bo góc + đuôi ghim
    '<rect x="217" y="216" width="590" height="394" rx="48" fill="#fff"/>'
    '<path d="M404 600 C424 600 432 612 438 626 L485 740 C498 772 526 772 539 740 L586 626 '
    'C592 612 600 600 620 600 Z" fill="#fff"/>'
    # Hai khuyết tròn
    '<circle cx="217" cy="413" r="57" fill="{bg}"/><circle cx="807" cy="413" r="57" fill="{bg}"/>'
)


def dashes(colors):
    ys = [268 + i * 46.5 for i in range(7)]
    out = []
    for i, y in enumerate(ys):
        c = colors[i % len(colors)] if colors else INDIGO
        out.append(f'<line x1="676" y1="{y:.1f}" x2="676" y2="{y + 24:.1f}" stroke="{c}" stroke-width="22" stroke-linecap="round"/>')
    return ''.join(out)


def word(colors, shadow):
    letters = 'FREGO'
    spans = ''.join(f'<tspan fill="{c}">{ch}</tspan>' for ch, c in zip(letters, colors))
    common = 'x="466" y="448" text-anchor="middle" font-family="FregoLogo" font-weight="800" font-size="90" letter-spacing="0"'
    s = ''
    if shadow:
        s += f'<text {common} fill="{DEEP}" transform="translate(3 4)">FREGO</text>'
    return s + f'<text {common}>{spans}</text>'


def svg(name, size=1024, bg=INDIGO):
    colors, shadow, dash = VARIANTS[name]
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="{size}" height="{size}">'
        f'<defs><style>@font-face{{font-family:FregoLogo;src:url(data:font/ttf;base64,{FONT}) format("truetype");font-weight:800}}</style></defs>'
        f'<rect width="1024" height="1024" fill="{bg}"/>'
        + BODY.format(bg=bg) + dashes(dash) + word(colors, shadow) + '</svg>'
    )


os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
for n in VARIANTS:
    open(os.path.join(HERE, 'out', f'{n}.svg'), 'w', encoding='utf-8').write(svg(n))
    open(os.path.join(HERE, 'out', f'{n}.html'), 'w', encoding='utf-8').write(
        '<!doctype html><html><body style="margin:0;background:#3D3BD4">' + svg(n) + '</body></html>')

# Bảng so sánh: logo gốc + 4 phương án, mỗi cái ở 3 cỡ (lớn, biểu tượng app, nhỏ).
labels = {
    'pa1-phang': 'PA1 · Chữ màu hãng, phẳng',
    'pa2-bong': 'PA2 · Chữ màu hãng + bóng tím',
    'pa3-rangcua': 'PA3 · Chữ tím, răng cưa màu hãng',
    'pa4-bong-rangcua': 'PA4 · PA2 + răng cưa màu hãng',
}
cards = '<div class="c"><img src="../goc.png" width="300"><div class="row"><img src="../goc.png" width="96" class="r"><img src="../goc.png" width="48" class="r"></div><p>Logo hiện tại</p></div>'
for n, l in labels.items():
    cards += (f'<div class="c">{svg(n, 300)}<div class="row"><span class="r">{svg(n, 96)}</span><span class="r">{svg(n, 48)}</span></div><p>{l}</p></div>')
sheet = ('<!doctype html><html><head><meta charset="utf-8"><style>'
         'body{margin:0;padding:28px;background:#F5F6FA;font:600 15px/1.4 Segoe UI,sans-serif;color:#14152B}'
         '.g{display:grid;grid-template-columns:repeat(5,300px);gap:24px}.c svg,.c>img{border-radius:24px;display:block}'
         '.row{display:flex;gap:14px;align-items:flex-end;margin-top:12px}.r,.r svg{border-radius:22%;overflow:hidden;display:block}'
         'p{margin:10px 0 0}</style></head><body><div class="g">' + cards + '</div></body></html>')
open(os.path.join(HERE, 'out', 'so-sanh.html'), 'w', encoding='utf-8').write(sheet)
print('ok')
