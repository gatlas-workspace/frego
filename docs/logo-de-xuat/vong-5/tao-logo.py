"""Logo Frego vòng 4: quạt vé màu hãng (K1 bản đầu) + chữ chuyển màu (K2) + răng cưa 5 nét 5 màu theo thứ tự quạt."""
import base64, os

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = base64.b64encode(open(os.path.join(HERE, 'BeVietnamPro-ExtraBold.ttf'), 'rb').read()).decode()

INDIGO = '#3D3BD4'
# Màu gần đúng của các hãng (chưa đối chiếu bộ nhận diện chính thức)
GRAB, GSM, BLUE, PINK, ORANGE, BE = '#00B14F', '#00B8D9', '#0068FF', '#D82D8B', '#F26522', '#FFD21F'
FAN = [GRAB, GSM, BLUE, ORANGE, BE]  # bỏ hồng (MoMo)  # trái → phải trên quạt = trên → dưới ở răng cưa
# Chữ dùng sắc đậm hơn một chút để đọc được trên nền trắng
TEXT_STOPS = ['#00A04A', '#0099C2', '#0068FF', '#D82D8B', '#F26522', '#E0A100']

TEXT = 'x="466" y="448" text-anchor="middle" font-family="FregoLogo" font-weight="800" font-size="90"'
TICKET = ('M265 216 H759 A48 48 0 0 1 807 264 V356 A57 57 0 0 0 807 470 V562 A48 48 0 0 1 759 610 '
          'H265 A48 48 0 0 1 217 562 V470 A57 57 0 0 0 217 356 V264 A48 48 0 0 1 265 216 Z')
TAIL = 'M404 600 C424 600 432 612 438 626 L485 740 C498 772 526 772 539 740 L586 626 C592 612 600 600 620 600 Z'


def perforation(dash=30):
    top, bottom = 268, 560  # tâm đầu nét trên cùng → tâm cuối nét dưới cùng, như răng cưa gốc
    step = (bottom - top - dash) / (len(FAN) - 1)
    return ''.join(f'<line x1="676" y1="{top + i * step:.1f}" x2="676" y2="{top + i * step + dash:.1f}" stroke="{c}" '
                   'stroke-width="22" stroke-linecap="round"/>' for i, c in enumerate(FAN))


def logo(uid):
    st = ''.join(f'<stop offset="{i / (len(TEXT_STOPS) - 1):.2f}" stop-color="{c}"/>' for i, c in enumerate(TEXT_STOPS))
    fan = zip([-24, -12, 0, 12, 24], FAN)
    backs = ''.join(f'<path d="{TICKET}" fill="{c}" transform="rotate({a} 512 980) translate(0 -26)"/>' for a, c in fan)
    return (f'<defs><linearGradient id="g{uid}" gradientUnits="userSpaceOnUse" x1="308" y1="0" x2="626" y2="0">{st}</linearGradient></defs>'
            f'<rect width="1024" height="1024" fill="{INDIGO}"/>'
            f'<g transform="translate(512 560) scale(.86) translate(-512 -520)">{backs}'
            f'<path d="{TICKET}" fill="#fff"/><path d="{TAIL}" fill="#fff"/>{perforation()}'
            f'<text {TEXT} fill="url(#g{uid})">FREGO</text></g>')


def svg(size=1024):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="{size}" height="{size}">'
            f'<style>@font-face{{font-family:FregoLogo;src:url(data:font/ttf;base64,{FONT}) format("truetype");font-weight:800}}</style>'
            + logo(size) + '</svg>')


out = os.path.join(HERE, 'out5')
os.makedirs(out, exist_ok=True)
open(os.path.join(out, 'logo-ket-hop.svg'), 'w', encoding='utf-8').write(svg())
open(os.path.join(out, 'logo-ket-hop.html'), 'w', encoding='utf-8').write('<!doctype html><html><body style="margin:0">' + svg() + '</body></html>')
open(os.path.join(out, 'so-sanh.html'), 'w', encoding='utf-8').write(
    '<!doctype html><html><head><meta charset="utf-8"><style>'
    'body{margin:0;padding:28px;background:#F5F6FA;font:600 15px/1.4 Segoe UI,sans-serif;color:#14152B}'
    '.row{display:flex;gap:24px;align-items:flex-end}.r,.r svg,.r img{border-radius:22%;overflow:hidden;display:block}'
    'p{margin:12px 0 0}</style></head><body><div class="row">'
    f'<span class="r">{svg(420)}</span><span class="r">{svg(180)}</span><span class="r">{svg(96)}</span><span class="r">{svg(48)}</span>'
    '<span class="r"><img src="../goc.png" width="96"></span></div>'
    '<p>Kết hợp: quạt vé màu hãng + chữ chuyển màu + răng cưa 5 nét 5 màu (420 · 180 · 96 · 48 px, cuối cùng là logo hiện tại)</p></body></html>')
print('ok')
