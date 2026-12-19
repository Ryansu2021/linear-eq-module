import base64, io, json, re, sys
from PIL import Image
import qrcode

REF = '/mnt/user-data/uploads/2026_臺南市會考分析研習/1151127_臺南市_講師版.html'
EB = '/home/claude/ebook/'
OUT = '/home/claude/deck/'
SITE = 'https://ryansu2021.github.io/linear-eq-module/'
STU = 'https://ryansu2021.github.io/linear-eq-module/ebook.html'

src = open(REF, encoding='utf8').read()

def rep(s, a, b, cnt=1):
    n = s.count(a)
    assert n >= 1, ('missing', a[:80])
    if cnt == 1: assert n == 1, ('multi', n, a[:80])
    return s.replace(a, b)

def resub(s, pat, b, flags=0):
    s2, n = re.subn(pat, lambda m: b, s, count=1, flags=flags)
    assert n == 1, ('re miss', pat[:80])
    return s2

def jpg(path, crop=None, w=1280, q=80):
    im = Image.open(path).convert('RGB')
    if crop: im = im.crop(crop)
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()

IMG = {k: jpg(EB + 'img/' + k + '.png') for k in ['map', 't2', 't4', 't6', 'ext_frac']}
IMG['teacher'] = jpg(EB + 'img/teacher.png', crop=(20, 275, 1260, 900))
for _k in ['V1','V2','V3','VI4','VI7','LS1','LS2']: IMG['x'+_k] = jpg(OUT + 'exam/' + _k + '.png', w=1200, q=85)
IMG['pdf_p0'] = jpg(EB + 'img/pdf_p0.png', w=1000)
IMG['pdf_p11'] = jpg(EB + 'img/pdf_p11.png', w=1000)
def spread(a, b):
    A = Image.open(OUT + f'pdfp/p{a:02d}.jpg').convert('RGB')
    if b is None:
        im = Image.new('RGB', (A.width * 2, A.height), 'white'); im.paste(A, (A.width // 2, 0))
    else:
        B = Image.open(OUT + f'pdfp/p{b:02d}.jpg').convert('RGB')
        im = Image.new('RGB', (A.width + B.width, max(A.height, B.height)), 'white'); im.paste(A, (0, 0)); im.paste(B, (A.width, 0))
    im = im.resize((2000, round(im.height * 2000 / im.width)), Image.LANCZOS)
    bb = io.BytesIO(); im.save(bb, 'JPEG', quality=74, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(bb.getvalue()).decode()
PAIRS = [(a, a + 1 if a + 1 <= 37 else None) for a in range(1, 38, 2)]
NQ = [spread(a, b) for a, b in PAIRS]
def sec(n):
    p = 115 + n
    if n <= 2: s = '迷思概念'
    elif n <= 7: s = '教材分析'
    elif n == 8: s = '教學計畫'
    elif n <= 12: s = '主題Ⅰ（第 1–2 節）'
    elif n <= 27: s = '教學活動流程'
    elif n <= 29: s = '評量工具'
    elif n <= 32: s = '前測・後測'
    elif n <= 35: s = '教學情形'
    elif n == 36: s = '教學建議'
    else: s = '參考文獻'
    return f'{s}・手冊 p.{p}'
PDF_T = [sec(a).replace('・手冊 p.%d' % (115 + a), '・手冊 p.%d' % (115 + a) + ('–%d' % (115 + b) if b else '')) for a, b in PAIRS]

def qr_svg(url):
    q = qrcode.QRCode(border=1, error_correction=qrcode.constants.ERROR_CORRECT_M)
    q.add_data(url); q.make(fit=True)
    m = q.get_matrix(); n = len(m)
    path = ''.join(f'M{x},{y}h1v1h-1z' for y, row in enumerate(m) for x, v in enumerate(row) if v)
    return f'<svg viewBox="0 0 {n} {n}" role="img" aria-label="QR Code" shape-rendering="crispEdges"><rect width="{n}" height="{n}" fill="#fff"/><path d="{path}" fill="#1c2130"/></svg>'

content = open(OUT + 'content.js', encoding='utf8').read()
content = (content.replace('__IMG_JSON__', json.dumps(IMG))
                  .replace('__NQ_JSON__', json.dumps(NQ))
                  .replace('__QR_SVG__', json.dumps(qr_svg(SITE)))
                  .replace('__PDF_TITLES__', json.dumps(PDF_T, ensure_ascii=False)))

A = '/* ================= 內容（臺南市全市版・會考分析研習） ================= */'
B = '/* ---------- 頁面代號與分享版隱藏 ---------- */'
i, j = src.index(A), src.index(B)
src = src[:i] + content + '\n' + src[j:]

# ---- CFG ----
cfg = {"場次代號": "1151219_補強模組分析", "學員網址": STU, "課後網址": "",
       "研習名稱": "「AI」上幾何「視」界：二元一次聯立方程式的視覺化教學新解方",
       "主標": "「AI」上幾何「視」界", "副標": "二元一次聯立方程式的\n視覺化教學新解方", "簡稱": "補強模組分析",
       "對象": "國中數學教師", "日期": "115 年 12 月 19 日", "地點": "補強課程模組・七年級 A-7-6",
       "講師": "蘇恭弘・數學王子", "主辦": "臺南市新課綱創思與教學研發中心",
       "互動網址": None, "講師密碼": None, "_母版版本": None}
m = re.search(r'const CFG=(\{.*?\});\n', src)
old = json.loads(m.group(1))
for k in ('互動網址', '講師密碼', '_母版版本'): cfg[k] = old.get(k, '')
src = src[:m.start(1)] + json.dumps(cfg, ensure_ascii=False) + src[m.end(1):]

# ---- 標題、品牌 ----
src = resub(src, r'<title>[^<]*</title>', '<title>「AI」上幾何「視」界：二元一次聯立方程式的視覺化教學新解方（講師版）</title>')
src = rep(src, '<div class="brand">會考分析研習<b>講師版</b></div>', '<div class="brand">補強模組分析<b>講師版</b></div>')

# ---- 路線相關 ----
src = resub(src, r"const EXT_TITLES=new Set\(\[.*?\]\);", "const EXT_TITLES=new Set([]);")
src = rep(src, "const LAYERS=['精','基','待'];", "const LAYERS=[];")
src = resub(src, r"const UMIN = \{.*?\};", "const UMIN = {'PDF':[5,3],'一':[5,3],'二':[5,3],'三':[15,10],'四':[10,6],'六':[5,3],'五':[5,3],'八':[2,2],'包':[2,1]};")
src = resub(src, r"const UCOL = \{.*?\};", "const UCOL = {'PDF':'#475569','一':'#0f766e','二':'#0f766e','三':'#a5520b','四':'#1d4ed8','六':'#7c3aed','五':'#1d4ed8','八':'#475569','包':'#475569','庫':'#475569','附錄':'#475569'};")
src = resub(src, r"const UICO = \{.*?\};", "const UICO = {'PDF':'📖','一':'','二':'','三':'','四':'🖥','六':'📝','五':'','八':'','包':'✅'};")
src = rep(src, "const DEF_ORDER=['序','一','三','四','六','七','八','包'];", "const DEF_ORDER=['PDF','一','二','三','四','六','五','八','包'];")
a = src.index('/*@@XBANK@@*/const XBANK='); b = src.index('\nconst XIDX', a)
src = src[:a] + '/*@@XBANK@@*/const XBANK=[];\n' + src[b:]

# ---- 開始之前（intro）----
src = rep(src, "const QN={'序':[22],'三':[14,17],'四':[22,16,20,7],'精':[22,20],'基':[18,24],'待':[19,24]};", "const QN={};")
a = src.index("  const nq=on('六')"); b = src.index("  if(typeof document!=='undefined' && !document.getElementById('ipdyn'))")
src = src[:a] + """  const st=[];
  if(on('PDF')) st.push(['book','原始手冊','先翻原本']);
  if(on('一')||on('二')) st.push(['paper','模組分析','定位・亮點']);
  if(on('三')) st.push(['think','8 個缺口','學生困惑']);
  if(on('四')||on('五')) st.push(['phone','課程網頁','上課怎麼用']);
  else if(on('包')) st.push(['card','帶走','回班上用']);
""" + src[b:]
src = rep(src, "${introSteps(step,ar,'全市共讀')}", "${introSteps(step,ar,'')}")
src = rep(src, '<span class="ip-tag">共讀與分析</span><span class="ip-say">試題變了，<b>每一段帶走一個教學調整</b></span>',
          '<span class="ip-tag">今天的路線</span><span class="ip-say">先看原本的手冊，<b>再看缺口與新的課程網頁</b></span>')
src = rep(src, '<span>一條線</span><i>命題趨勢</i><em>›</em><i>迷思概念</i><em>›</em><i>非選作答</i>',
          '<span>一條線</span><i>原始手冊</i><em>›</em><i>模組分析</i><em>›</em><i>課程網頁</i>')
src = resub(src, r"const META = \{k:CFG\.對象\+'研習', p:'.*?',\n  facts:\[.*?\]\};",
            "const META = {k:CFG.對象+'研習', p:'七年級補強課程模組「二元一次聯立方程式的幾何意義」：先看<b>原始手冊</b>，再看<b>處理得好的地方</b>、<b>還沒處理到的缺口</b>，最後打開<b>新的課程網頁</b>。',\n  facts:[['手冊','37 頁','原始 PDF'],['缺口','8 個','學生困惑與結論'],['網頁','35 關','前後測回傳']]};", re.S)

# ---- 封面、流程、書末、封底 ----
src = rep(src, '<div class="k">115 會考數學・臺南市分析研習${ED()}<br>從命題趨勢、迷思概念到非選作答</div>',
          '<div class="k">補強課程模組・七年級 A-7-6${ED()}<br>教材分析與互動課程網頁</div>')
src = rep(src, '<div class="why"><b>一條線：會考試題變了 → 學生卡在哪 → 我們怎麼調整。</b>每一段都帶走一個教學調整。</div>',
          '<div class="why"><b>一條線：原始手冊 → 處理得好的地方 → 還沒處理到的缺口 → 新的課程網頁。</b></div>')
a = src.index("    case 'colophon': body = `<div class=\"h3\">關於這本書</div>")
b = src.index("    case 'back': return")
src = src[:a] + """    case 'colophon': body = `<div class="h3">關於這本書</div>
        <div class="why">這本電子書整理「國民中學補強課程模組教學資源手冊・國中數學七年級」中〈二元一次聯立方程式的幾何意義〉的教材分析，並連結到整合後的課程網頁。</div>
        <div class="why">最前面的「原始手冊」是模組原本的 37 頁（未加 QR Code）；加上互動連結與 QR Code 的版本在「05 上課」。</div>
        <div class="note">資料來源：國民中學補強課程模組教學資源手冊・國中數學七年級（ISBN 9786263451384）。課程網頁：${esc(SITE)}</div>
        <div class="note">操作：← → 鍵翻一頁；工具列 ⏪ ⏩ 連續快速翻頁；點書頁左右邊緣、手指左右滑動都可以翻頁。下方工具列可切換單頁／雙頁（D 鍵）、滿版閱讀（F 鍵）、開白板。點圖片可放大。</div>
        <div class="note"><b>作者</b>：蘇恭弘（臺南市忠孝國中 數學教師・臺南市新課綱創思教學研發中心 專任研究教師）。<b>共同分享者</b>：林柏寬（臺南市永康國中・國民教育中央輔導團）、張廷吉（臺中市溪南國中・臺中市國中數學輔導員）。AI 協助整理排版。</div>
        <div class="note">母版 ${esc(CFG._母版版本||'')}・場次 ${esc(CFG.場次代號||'')}</div>`; break;
""" + src[b:]
# ---- 封面：加入共同分享者 ----
src = rep(src, '<small>臺南市忠孝國中 數學教師<br>臺南市新課綱創思教學研發中心\u3000專任研究教師</small>',
          '<small>臺南市忠孝國中 數學教師<br>臺南市新課綱創思教學研發中心\u3000專任研究教師<br><span class="coau" style="display:block;margin-top:.5em;color:var(--ink,#1F2937);white-space:normal">共同分享者<span style="display:block;white-space:normal">林柏寬（臺南市永康國中・國民教育中央輔導團）</span><span style="display:block;white-space:normal">張廷吉（臺中市溪南國中・臺中市國中數學輔導員）</span></span></small>')
src = rep(src, '<div class="backc"><div class="t">試題變了，<br>教學跟著調整；</div><p>看見學生卡在哪，<br>就知道下一步怎麼教。</p>',
          '<div class="backc"><div class="t">先看到，<br>再命名；</div><p>交點就是解，<br>讓學生自己看見。</p>')

for s in ['會考', '臺南市分析']:
    pass
a = src.index('const PRESETS = ['); b = src.index('const NEED_MAP', a)
src = src[:a] + """const PRESETS = [
 ['預設版（約 52 分）',{o:DEF_ORDER.slice(),x:[],c:0}],
 ['不看原始手冊',{o:DEF_ORDER.slice(),x:['PDF'],c:0}],
 ['只看原始手冊',{o:DEF_ORDER.slice(),x:DEF_ORDER.filter(k=>k!=='PDF'&&k!=='包'),c:0}],
 ['只講缺口與網頁',{o:DEF_ORDER.slice(),x:['PDF','一','二','五'],c:0}],
 ['不看對應考題',{o:DEF_ORDER.slice(),x:['六'],c:0}],
 ['精簡（只講核心頁）',{o:DEF_ORDER.slice(),x:[],c:1}]];
""" + src[b:]
src = rep(src, "const SKIP_ORDER = ['七','三','一','四','六','序'];", "const SKIP_ORDER = ['PDF','二','五','一','四'];")
src = resub(src, r"const UTH = \{.*?\};", "const UTH = {'PDF':()=>NQ[0],'一':()=>NQ[7],'二':()=>IMG.t2,'三':()=>IMG.t6,'四':()=>IMG.map,'六':()=>IMG.xLS1,'五':()=>IMG.pdf_p0};")
src = resub(src, r"const UGL = \{.*?\};", "const UGL = {'包':'🧳','八':'🏁'};")
src = resub(src, r"const FIXQ = \{.*?\};", "const FIXQ = {};")
src = rep(src, "{o:DEF_ORDER.slice(),x:['七'],c:0});", "{o:DEF_ORDER.slice(),x:[],c:0});")
src = rep(src, '<section class="dk-z" data-zone="bank">', '${BANK.length?`<section class="dk-z" data-zone="bank">')
src = rep(src, '非選兩題在「非選」單元裡。</div></section>${xBankHTML()}', '非選兩題在「非選」單元裡。</div></section>`:\'\'}${xBankHTML()}')
src = rep(src, '<div class="dk-end">把題庫的題目<br>拖到這裡加入</div>', '<div class="dk-end">把收起的牌<br>拖回這裡</div>')
a = src.index('const NQV_SEC = ['); b = src.index('const NQ_CSS', a)
rng = lambda a, b: list(range(a, b + 1))
secs = [['原始手冊', n, rng(x, y)] for n, x, y in [('迷思概念・教材分析', 1, 4), ('教學計畫・主題Ⅰ', 5, 6), ('教學活動流程', 7, 14), ('評量・前後測', 15, 16), ('教學情形・建議・參考文獻', 17, 19)]]
src = src[:a] + 'const NQV_SEC = ' + json.dumps(secs, ensure_ascii=False) + ';\n' + src[b:]
src = rep(src, '<b>📝 非選圖卡・115 會考非選擇題</b>', '<b>📖 原始手冊・補強課程模組（未加 QR Code）</b>')
src = rep(src, '#nqv .nq-grid img{width:100%;aspect-ratio:16/9;object-fit:cover;', '#nqv .nq-grid img{width:100%;aspect-ratio:1.414/1;object-fit:contain;')
src = rep(src, "#nqv .nq-grid{flex:1;overflow:auto;padding:6px 16px 20px;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))", "#nqv .nq-grid{flex:1;overflow:auto;padding:6px 16px 20px;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr))")
a = src.index('const SECRET_HTML = `'); b = src.index('/*SECRET_END*/', a)
src = src[:a] + """const SECRET_HTML = `<div class="fx-sec">
<h4>1. 原始手冊放在最前面</h4>
<p>「原始手冊」是模組原本的 37 頁（手冊 p.116–152，未加 QR Code）。按 Q 鍵可以隨時叫出手冊縮圖；不需要時在牌組把它收起來。</p>
<h4>2. 八個缺口的依據</h4>
<p>以手冊第 117 頁列的六個迷思為尺，逐節對照教學活動流程與注意事項；試行後測 1／9 出自手冊「後測成績表現」。</p>
<h4>3. 互動連結版</h4>
<p>互動連結版 PDF 是原始手冊加上第 1 頁課程地圖與各活動旁的「互動」QR Code，放在課程網頁的 module-links.pdf。</p>
<h4>4. 被問到「網頁會不會取代手冊？」</h4>
<p>不會。棋盤、牌卡的實體操作照常上；網頁負責個別練習、即時回饋與前後測回傳。</p>
</div>`;
""" + src[b:]
src = rep(src, "'會考分析研習<b>講'+'師版</b>','會考分析研習<b>'+ed+'</b>'", "'補強模組分析<b>講'+'師版</b>','補強模組分析<b>'+ed+'</b>'")
src = rep(src, "'排課牌組：拖曳換順序、收起、從題庫加題（R）'", "'排課牌組：拖曳換順序、收起、加入備用牌（R）'")
src = rep(src, "case 'slide': body = `<div class=\"nqslide\">", "case 'slide': if(p.full) return `<div class=\"xfull nqfull\"><img src=\"${NQ[p.src-1]}\" alt=\"${esc(p.title)}\" data-nqzoom=\"${p.src}\"></div>`; body = `<div class=\"nqslide\">")
src = rep(src, "const stuHide = p=> VIS_OV[p.id]!=null ? !!VIS_OV[p.id] : !!p.rev;", "const stuHide = p=> VIS_OV[p.id]!=null ? !!VIS_OV[p.id] : false;   /* 線上課：揭曉頁預設不遮（講師仍可在 👁 分享版逐頁設定） */")
src = rep(src, "${step(2,'think','先猜','先想一想','var(--chalk)')}", "${step(2,'think','學生困惑','先想一想','var(--chalk)')}")
src = rep(src, "${step(3,'phone','手機作答','同一個連結','var(--chalk)')}", "${step(3,'bulb','想一想','再翻下一頁','var(--chalk)')}")
src = rep(src, "p.ask?'<span class=\"mk ask\">🤔 先猜</span>'", "p.ask?''")
src = rep(src, '<span>📱 手機互動</span>', '')
src = src.replace('🤔 先猜　📱 手機作答　💡 看揭曉', '🤔 學生困惑　💡 看揭曉')
src = rep(src, 'alt="${esc(b.cap||\'\')}" style="max-height:calc(var(--ph) * ${b.h})"></div>`;', 'alt="${esc(b.cap||\'\')}" style="max-height:min(100%, calc(var(--ph) * ${b.h}))"></div>`;')
src = rep(src, '<div class="lg"><span>👥 鄰座交換</span><span>✍ 動手做</span>', '<div class="lg">')
art = open(OUT + 'cover_art.svg').read()
src = resub(src, r'function coverArt\(\)\{ return `<svg class="cov0-art".*?</svg>`; \}',
  'function coverArt(){ return `<svg class="cov0-art" viewBox="0 290 600 470" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' + art + '</svg>`; }')
# ---- 封面新題目：主標一行、副標兩行 ----
_c = '.cov0 h1 span{display:block;font-size:.62em;color:var(--accent);margin-top:.12em}'
if _c in src and 'html body .cov0 h1{font-size:2.95em' not in src:
    src = src.replace(_c, _c + '\nhtml body .cov0 h1{font-size:2.95em;white-space:nowrap}html body .cov0 h1 span{white-space:pre-line;font-size:.88em;line-height:1.18;margin-top:.25em}', 1)
open(OUT + '講師版.html', 'w', encoding='utf8').write(src)
print('size', len(src) // 1024, 'KB')
