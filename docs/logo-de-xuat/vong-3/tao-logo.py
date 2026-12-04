"""Logo Frego vòng 3: 4 kiểu đưa nhiều màu hãng vào logo, mỗi kiểu một mẫu."""
import base64, os

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = base64.b64encode(open(os.path.join(HERE, 'BeVietnamPro-ExtraBold.ttf'), 'rb').read()).decode()

INDIGO = '#3D3BD4'
# Màu gần đúng của các hãng (chưa đối chiếu bộ nhận diện chính thức)
GRAB, BE, GSM = '#00B14F', '#FFD21F', '#00B8D9'
ORANGE, PINK, BLUE = '#F26522', '#D82D8B', '#0068FF'  # cam: ShopeeFood/Lalamove/Ahamove · hồng: MoMo · xanh dương: ZaloPay
ALL = [GRAB, GSM, BLUE, PINK, ORANGE, BE]

TEXT = 'x="466" y="448" text-anchor="middle" font-family="FregoLogo" font-weight="800" font-size="90"'
# Thân vé có hai khuyết tròn thật (trong suốt), góc bo 48
TICKET = ('M265 216 H759 A48 48 0 0 1 807 264 V356 A57 57 0 0 0 807 470 V562 A48 48 0 0 1 759 610 '
          'H265 A48 48 0 0 1 217 562 V470 A57 57 0 0 0 217 356 V264 A48 48 0 0 1 265 216 Z')
TAIL = 'M404 600 C424 600 432 612 438 626 L485 740 C498 772 526 772 539 740 L586 626 C592 612 600 600 620 600 Z'


def perforation(color=INDIGO):
    return ''.join(f'<line x1="676" y1="{268 + i * 46.5:.1f}" x2="676" y2="{292 + i * 46.5:.1f}" stroke="{color}" '
                   'stroke-width="22" stroke-linecap="round"/>' for i in range(7))


def front(text_fill=INDIGO, tail_fill='#fff'):
    return (f'<path d="{TICKET}" fill="#fff"/><path d="{TAIL}" fill="{tail_fill}"/>'
            + perforation() + f'<text {TEXT} fill="{text_fill}">FREGO</text>')


def k1():
    """Vé xếp chồng: chồng vé màu hãng lộ cạnh chéo lên trên phải, vé trắng ở trước."""
    cols = [GRAB, GSM, BLUE, PINK, ORANGE, BE]  # gần vé trắng nhất → xa nhất
    backs = ''.join(f'<path d="{TICKET}" fill="{c}" transform="translate({(i + 1) * 15} {-(i + 1) * 17})"/>'
                    for i, c in reversed(list(enumerate(cols))))
    return f'<rect width="1024" height="1024" fill="{INDIGO}"/><g transform="translate(470 560) scale(.82) translate(-512 -490)">{backs}{front()}</g>'


def k2():
    """Chữ chuyển màu mượt qua các màu hãng (dùng sắc đậm hơn một chút để chữ đọc được trên nền trắng)."""
    stops = ['#00A04A', '#0099C2', '#0068FF', '#D82D8B', '#F26522', '#E0A100']
    st = ''.join(f'<stop offset="{i / (len(stops) - 1):.2f}" stop-color="{c}"/>' for i, c in enumerate(stops))
    return (f'<defs><linearGradient id="g2" gradientUnits="userSpaceOnUse" x1="308" y1="0" x2="626" y2="0">{st}</linearGradient></defs>'
            f'<rect width="1024" height="1024" fill="{INDIGO}"/>' + front(text_fill='url(#g2)'))


def k3():
    """Nền tím có dải ruy băng màu hãng chạy chéo phía sau vé trắng."""
    cols = [GRAB, GSM, BLUE, PINK, ORANGE, BE]
    w = 30
    bands = ''.join(f'<rect x="-400" y="{512 - 3 * w + i * w}" width="1900" height="{w}" fill="{c}"/>' for i, c in enumerate(cols))
    return (f'<defs><clipPath id="sq"><rect width="1024" height="1024"/></clipPath></defs>'
            f'<rect width="1024" height="1024" fill="{INDIGO}"/>'
            f'<g clip-path="url(#sq)"><g transform="rotate(-32 512 512)">{bands}</g></g>' + front())


def k4():
    """Ghim nhiều màu: đuôi ghim là các dải màu hãng xếp ngang."""
    cols = [GRAB, GSM, BLUE, PINK, ORANGE, BE]
    h = (772 - 606) / len(cols)
    bands = ''.join(f'<rect x="380" y="{606 + i * h:.1f}" width="264" height="{h + 0.6:.1f}" fill="{c}"/>' for i, c in enumerate(cols))
    return (f'<defs><clipPath id="tail"><path d="{TAIL}"/></clipPath></defs>'
            f'<rect width="1024" height="1024" fill="{INDIGO}"/>'
            f'<g clip-path="url(#tail)">{bands}</g>'
            f'<path d="{TICKET}" fill="#fff"/>' + perforation() + f'<text {TEXT} fill="{INDIGO}">FREGO</text>')


VARIANTS = {
    'k1-ve-xep-chong': ('K1 · Chồng vé nhiều màu', k1),
    'k2-chu-chuyen-mau': ('K2 · Chữ chuyển màu mượt', k2),
    'k3-nen-nhieu-mau': ('K3 · Nền dải màu chéo', k3),
    'k4-ghim-nhieu-mau': ('K4 · Đuôi ghim nhiều màu', k4),
}


def svg(name, size=1024):
    body = VARIANTS[name][1]()
    # Mỗi bản SVG cần id riêng khi nhiều bản nằm chung một trang
    body = body.replace('id="g2"', f'id="g2-{size}"').replace('url(#g2)', f'url(#g2-{size})') \
               .replace('id="sq"', f'id="sq-{size}"').replace('url(#sq)', f'url(#sq-{size})') \
               .replace('id="tail"', f'id="tail-{size}"').replace('url(#tail)', f'url(#tail-{size})')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="{size}" height="{size}">'
            f'<style>@font-face{{font-family:FregoLogo;src:url(data:font/ttf;base64,{FONT}) format("truetype");font-weight:800}}</style>'
            + body + '</svg>')


out = os.path.join(HERE, 'out3')
os.makedirs(out, exist_ok=True)
for n in VARIANTS:
    open(os.path.join(out, f'{n}.svg'), 'w', encoding='utf-8').write(svg(n))
    open(os.path.join(out, f'{n}.html'), 'w', encoding='utf-8').write('<!doctype html><html><body style="margin:0">' + svg(n) + '</body></html>')

swatch = ''.join(f'<span style="display:inline-flex;align-items:center;gap:6px;margin-right:18px"><i style="width:16px;height:16px;border-radius:4px;background:{c}"></i>{t}</span>'
                 for c, t in [(GRAB, 'Grab'), (BE, 'Be'), (GSM, 'Green SM'), (ORANGE, 'Cam · ShopeeFood/Lalamove/Ahamove'), (PINK, 'Hồng · MoMo'), (BLUE, 'Xanh dương · ZaloPay'), (INDIGO, 'Frego')])
cards = ('<div class="c"><img src="../goc.png" width="300"><div class="row"><img src="../goc.png" width="96" class="r">'
         '<img src="../goc.png" width="48" class="r"></div><p>Logo hiện tại</p></div>')
for n, (label, _) in VARIANTS.items():
    cards += f'<div class="c">{svg(n, 300)}<div class="row"><span class="r">{svg(n, 96)}</span><span class="r">{svg(n, 48)}</span></div><p>{label}</p></div>'
open(os.path.join(out, 'so-sanh.html'), 'w', encoding='utf-8').write(
    '<!doctype html><html><head><meta charset="utf-8"><style>'
    'body{margin:0;padding:28px;background:#F5F6FA;font:600 15px/1.4 Segoe UI,sans-serif;color:#14152B}'
    '.g{display:grid;grid-template-columns:repeat(5,300px);gap:24px}.c svg,.c>img{border-radius:24px;display:block}'
    '.row{display:flex;gap:14px;align-items:flex-end;margin-top:12px}.r,.r svg{border-radius:22%;overflow:hidden;display:block}'
    'p{margin:10px 0 0}.sw{margin:0 0 20px;font-weight:500}i{display:inline-block}</style></head><body>'
    f'<div class="sw">{swatch}</div><div class="g">' + cards + '</div></body></html>')
print('ok')
