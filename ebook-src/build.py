import base64, io, re
from PIL import Image
import qrcode, qrcode.image.svg

D = '/home/claude/ebook/'
SITE = 'https://ryansu2021.github.io/linear-eq-module/'

def jpg(name, crop=None, w=1280, q=80):
    im = Image.open(D + 'img/' + name + '.png').convert('RGB')
    if crop: im = im.crop(crop)
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()

imgs = {
    'map': jpg('map'), 't2': jpg('t2'), 't4': jpg('t4'), 't6': jpg('t6'), 'ext_frac': jpg('ext_frac'),
    'teacher': jpg('teacher', crop=(20, 275, 1260, 900)),
    'pdf_p0': jpg('pdf_p0', w=1000), 'pdf_p11': jpg('pdf_p11', w=1000),
}
def qr_svg(url):
    q = qrcode.QRCode(border=1, error_correction=qrcode.constants.ERROR_CORRECT_M)
    q.add_data(url); q.make(fit=True)
    m = q.get_matrix(); n = len(m)
    path = ''.join(f'M{x},{y}h1v1h-1z' for y, row in enumerate(m) for x, v in enumerate(row) if v)
    return f'<svg viewBox="0 0 {n} {n}" role="img" aria-label="QR Code：{url}" shape-rendering="crispEdges"><rect width="{n}" height="{n}" fill="#fff"/><path d="{path}" fill="#1c2130"/></svg>'

pages = open(D + 'pages.html', encoding='utf8').read()
for k, v in imgs.items(): pages = pages.replace('{{' + k + '}}', v)
pages = pages.replace('{{qr_site}}', qr_svg(SITE))
left = re.findall(r'\{\{\w+\}\}', pages)
assert not left, left

pdf = base64.b64encode(open(D + 'module-links.pdf', 'rb').read()).decode()
shell = open(D + 'shell.html', encoding='utf8').read()
html = shell.replace('{{PAGES}}', pages).replace('{{PDF_B64}}', pdf)
open(D + 'ebook.html', 'w', encoding='utf8').write(html)
print('size', len(html) // 1024, 'KB')
