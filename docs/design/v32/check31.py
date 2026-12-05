"""Kiểm tĩnh một board V31-*.dc.html. Dùng: python -I check31.py <file.dc.html> [...]
In ra OK hoặc danh sách lỗi. Thoát mã 1 nếu có lỗi."""
import json, os, re, subprocess, sys, tempfile
from html.parser import HTMLParser

sys.stdout.reconfigure(encoding='utf-8')
PROJ = 'C:/Users/CHINHKTS/AppData/Local/Temp/claude/d45e282bb7d8989b/4e540680-191a-4e82-8ad9-bbd1eab68a34/scratchpad/v3/project'
KIT = os.path.dirname(os.path.abspath(__file__))
PLANNED = set(json.load(open(os.path.join(KIT, 'screens.json'), encoding='utf-8'))['all_v31_files'])
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
HOLE_OK = re.compile(r'^\s*[A-Za-z_$][\w$]*(\.[\w$]+)*\s*$')
EMOJI = re.compile('[\U0001F300-\U0001FAFF\U00002600-\U000027BF\U0001F000-\U0001F2FF\uFE0F]')


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.errs, self.btn = [], [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'img' and 'alt' not in a:
            self.errs.append(f'<img> thiếu alt (dòng {self.getpos()[0]})')
        if tag in ('button', 'a'):
            self.btn.append([tag, a, '', self.getpos()[0]])
        if tag not in VOID:
            self.stack.append((tag, self.getpos()[0]))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.stack.pop()
            self.errs.append(f'<{tag}/> tự đóng không hợp lệ (dòng {self.getpos()[0]})')

    def handle_data(self, d):
        for b in self.btn:
            b[2] += d

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if tag in ('button', 'a') and self.btn:
            t, a, txt, ln = self.btn.pop()
            if not txt.strip() and not a.get('aria-label') and not a.get('aria-labelledby'):
                self.errs.append(f'<{t}> không có chữ và không có aria-label (dòng {ln})')
        if not self.stack:
            self.errs.append(f'</{tag}> thừa (dòng {self.getpos()[0]})'); return
        if self.stack[-1][0] != tag:
            self.errs.append(f'</{tag}> không khớp <{self.stack[-1][0]}> mở ở dòng {self.stack[-1][1]} (dòng {self.getpos()[0]})')
            for i in range(len(self.stack) - 1, -1, -1):
                if self.stack[i][0] == tag:
                    del self.stack[i:]; break
            return
        self.stack.pop()


def check(path):
    errs = []
    src = open(path, encoding='utf-8').read()
    name = os.path.basename(path)
    if '<script src="./support.js"></script>' not in src:
        errs.append('thiếu dòng <script src="./support.js"></script>')
    if not re.search(r'<x-dc>.*<helmet>.*</helmet>.*</x-dc>', src, re.S):
        errs.append('thiếu <x-dc>/<helmet>')
    m = re.search(r'<script type="text/x-dc" data-dc-script data-props=\'(.*?)\'>(.*?)</script>', src, re.S)
    if not m:
        errs.append('thiếu <script type="text/x-dc" data-dc-script data-props=\'...\'>')
    else:
        try:
            props = json.loads(m.group(1))
            pv = props.get('$preview', {})
            if (pv.get('width'), pv.get('height')) != (390, 844) and 'ThanhPhan' not in path and 'ThanhDieuHuong' not in path:
                errs.append(f'$preview phải 390x844, đang {pv}')
        except Exception as e:
            errs.append(f'data-props không phải JSON: {e}')
        js = m.group(2)
        with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
            f.write('class DCLogic{};\n' + js + '\n;new Component().renderVals && 0;')
            tmp = f.name
        r = subprocess.run(['node', '--check', tmp], capture_output=True, text=True, encoding='utf-8')
        if r.returncode:
            errs.append('JS lỗi cú pháp: ' + (r.stderr.strip().splitlines() or [''])[-1])
        r2 = subprocess.run(['node', '-e', 'class DCLogic{constructor(){this.props={};this.state={}}setState(){}};'
                             + open(tmp, encoding='utf-8').read().replace('class DCLogic{};', '')
                             + ';const v=new Component().renderVals();console.log(JSON.stringify(Object.keys(v)))'],
                            capture_output=True, text=True, encoding='utf-8')
        os.unlink(tmp)
        if r2.returncode:
            errs.append('renderVals() lỗi khi chạy: ' + (r2.stderr.strip().splitlines() or [''])[0][:200])
    body = src.split('<script type="text/x-dc"')[0]
    for h in re.findall(r'\{\{(.*?)\}\}', body, re.S):
        if not HOLE_OK.match(h):
            errs.append(f'hole không phải tên chấm: {{{{{h.strip()[:60]}}}}}')
    for b in set(re.findall(r'/_blob/([0-9a-f]{32})', src)):
        if not os.path.exists(os.path.join(PROJ, '_blob', b)):
            errs.append(f'ảnh /_blob/{b} không có trong dự án')
    for href in set(re.findall(r'href="([^"#?:]+\.dc\.html)', src)):
        if not os.path.exists(os.path.join(PROJ, href)) and href not in PLANNED:
            errs.append(f'link tới file không tồn tại: {href}')
    for href in set(re.findall(r'href="(V3-[^"]+\.dc\.html)', src)):
        alt = href.replace('V3-', 'V31-', 1)
        if alt in PLANNED:
            errs.append(f'link {href} phải trỏ sang {alt}')
    if EMOJI.search(src):
        errs.append('có emoji: ' + ''.join(sorted(set(EMOJI.findall(src))))[:20])
    if re.search(r'font-size:\s*(9|10)px', re.sub(r'<nav .*?</nav>', '', body.split('</helmet>')[-1], flags=re.S)):
        errs.append('có chữ 9–10px (chỉ badge số đếm mới được 10–11px)')
    if re.search(r'opacity:\s*0?\.\d', body.split('</helmet>')[-1]) and 'line-through' in body:
        pass
    p = P()
    try:
        p.feed(body.split('<x-dc>', 1)[-1].split('</x-dc>')[0])
        p.close()
    except Exception as e:
        errs.append(f'HTML không phân tích được: {e}')
    errs += p.errs
    if p.stack:
        errs.append('thẻ chưa đóng: ' + ', '.join(f'<{t}> dòng {l}' for t, l in p.stack[:5]))
    for m2 in re.finditer(r'<[a-z][^>]*?\s([a-zA-Z-]+)=([^"\'\s>][^\s>]*)', body):
        errs.append(f'thuộc tính không có ngoặc kép: {m2.group(1)}={m2.group(2)[:30]}')
        break
    return name, errs


bad = 0
for f in sys.argv[1:]:
    n, e = check(f)
    if e:
        bad = 1
        print(f'LỖI {n}:')
        for x in e:
            print('  - ' + x)
    else:
        print(f'OK {n}')
sys.exit(bad)
