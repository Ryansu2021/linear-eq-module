# -*- coding: utf-8 -*-
# 把「課本 vs 補強模組對照」網頁做成電子書（沿用分享版的翻頁、縮放、工具列、另存 PDF）
# 用法：python3 build_compare_deck.py 分享版_v2.html 對照原檔.html 輸出.html
import sys, io, re, json

src_ebook, src_cmp, out = sys.argv[1:4]
s = io.open(src_ebook, encoding='utf-8').read()
c = io.open(src_cmp, encoding='utf-8').read()

def js_arr(name, nxt):
    m = re.search(r'const ' + name + r'=(\[.*?\]);\s*\n?\s*' + nxt, c, re.S)
    assert m, name
    return json.loads(m.group(1))
ROWS = js_arr('rows', 'const tag')
TBS = js_arr('tb', 'const md')
MDS = js_arr('md', 'const seq')
MIS = js_arr('mis', 'const lv')
assert len(ROWS) == 12 and len(MIS) == 6

def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:60], s.count(a))
    s = s.replace(a, b)

# ---- 1. 拿掉用不到的大圖（原始手冊 37 頁、網頁截圖）----
i = s.find('const IMG = {'); j = s.find('\n', i)
s = s[:i] + 'const IMG = {};' + s[j:]
i = s.find('const NQ = ['); j = s.find('\n', i)
s = s[:i] + 'const NQ = [];' + s[j:]

# ---- 2. 基本設定 ----
m = re.search(r'const CFG=(\{.*?\});\n', s)
cfg = json.loads(m.group(1))
cfg.update({
    "場次代號": "1151219_課本對照",
    "學員網址": "https://ryansu2021.github.io/linear-eq-module/textbook-compare.html",
    "研習名稱": "課本與補強模組對照：二元一次聯立方程式的幾何意義（以康軒版為例）",
    "主標": "課本 vs 補強模組",
    "副標": "二元一次聯立方程式的\n幾何意義\n（以康軒版為例）",
    "簡稱": "課本對照",
})
s = s[:m.start(1)] + json.dumps(cfg, ensure_ascii=False) + s[m.end(1):]

# ---- 3. 單元 ----
i = s.find('const UNITS = ['); j = s.find('];\n', i) + 3
s = s[:i] + """const UNITS = [
 ['01 總覽','同一個交點，兩條路','','一、總覽','兩份教材・同一個交點 (2, 1)','一'],
 ['02 概念','12 個概念逐項對應','','二、對照','課本做法・模組做法・關鍵差異','二'],
 ['03 順序','教學順序對照','','','課本以頁推進・模組以節推進','三'],
 ['04 迷思','六個迷思，課本處理到哪？','','','明確・部分・未直接','四'],
 ['05 搭配','搭配使用建議','','三、使用','模組補課本・課本補模組','五'],
 ['加牌','現場加牌','依現場需求','現場加牌','從備用牌加入的頁面','庫'],
 ['帶走','帶回去的東西','依今天的內容','帶走','依今天看過的內容自動列出','包'],
 ['附錄','講師備忘','課前準備','講師備忘','','附錄']
];
""" + s[j:]
rep('/*ROUTE0*/const ROUTE0={"o":["PDF","一","二","三","四","六","五","八","包"],"x":[],"c":0,"h":[],"p":{}};/*ROUTE0*/',
    '/*ROUTE0*/const ROUTE0={"o":["一","二","三","四","五"],"x":[],"c":0,"h":[],"p":{}};/*ROUTE0*/')
rep("const DEF_ORDER=['PDF','一','二','三','四','六','五','八','包'];", "const DEF_ORDER=['一','二','三','四','五'];")

# ---- 4. 頁面內容 ----
TAG = {'both': ('cb', '兩者皆有'), 'tb': ('ct', '課本較深'), 'md': ('cm', '模組較深')}
LV = {3: '✓ 明確處理', 2: '△ 部分處理', 1: '✕ 未直接處理'}
def jstr(x): return json.dumps(x, ensure_ascii=False)
cards = []
for k, (cpt, l, r, t, d) in enumerate(ROWS):
    cls, lab = TAG[t]
    rr = '<span class="cmpnone">未處理</span>' if r == '無' else r
    cards.append(f'<div class="cmpc"><div class="cmph"><span class="cmpno">{k+1}</span><b>{cpt}</b><span class="cmptag {cls}">{lab}</span></div>'
                 f'<div class="cmpg"><div><i>課本（康軒）</i><p>{l}</p></div><div><i>補強模組</i><p>{rr}</p></div></div>'
                 f'<div class="cmpd">{d}</div></div>')
def seq(a):
    return ''.join(f'<div class="cmps-st{" k" if len(x) > 3 else ""}"><span class="n">{x[0]}</span><span class="b" style="width:{min(100, 30 + x[2]*7.5)}%">{x[1]}{"<em>★ 交點＝聯立解</em>" if len(x) > 3 else ""}</span></div>' for x in a)
mis_rows = [[m_[0], LV[m_[1]] + '：' + m_[2], m_[3]] for m_ in MIS]

PG = r"""
/* ---------- 頁面：課本 vs 補強模組（以康軒版為例） ---------- */
const CMP_CARDS = """ + jstr(cards) + r""";
const CMP_MIS = """ + jstr(mis_rows) + r""";
const CMP_SRC = '以康軒版為例：康軒 114 學年 七年級下冊 2-2〈二元一次方程式的圖形〉課本 P.67–87；補強課程模組 國中數學七年級〈二元一次聯立方程式的幾何意義〉手冊 P.117–141。';
const pgCmp = ()=>{ const u1=ui('一'),u2=ui('二'),u3=ui('三'),u4=ui('四'),u5=ui('五'); return [
 tx(u1,'同一個交點 (2, 1)，兩條不同的路',[
   RAW(`<div class="lfrac"><div class="lfg">${gsvg({r:[-1,4,-1,4],lines:[[1,3,5,'#2459b8'],[2,-1,3,'#5b8def'],[1,-1,1,'#b4532f'],[2,1,5,'#e08a3c']],pts:[[2,1,'s','(2, 1)']]})}</div><div>
   <p>${BL('課本 '+EQ('x + 3y = 5')+'、'+EQ('2x − y = 3'))}（P.79 圖 6）</p><p>${OR('模組 '+EQ('x − y = 1')+'、'+EQ('2x + y = 5'))}（主題Ⅴ–Ⅵ）</p>
   <p>四條線同交於 ${PT(2,1)}。</p></div></div>`),
   W('課本「<b>讀圖說結論</b>」，模組「<b>看見解靠近再驗證</b>」。'),
   W('兩份教材都以 A-7-6「二元一次聯立方程式的幾何意義」為核心，也都恰好用交於 (2, 1) 的兩直線說明「交點坐標＝聯立方程式的解」。差別在於：課本 21 頁走完整進度並延伸到非整數交點、面積與逆向推理；模組 6 節課把力氣放在每一個迷思的具體操作與「先觀察、後驗證」。')]),
 tx(u1,'兩份教材',[CG([
   ['康軒 114 學年 1 下 2-2　二元一次方程式的圖形','課本 P.67–87（主題 1 圖形、主題 2 畫法、聯立方程式的幾何意義、例 1–10、重點整理、自我評量、扉選素養、一題多解）'],
   ['補強課程模組 國中數學七年級　二元一次聯立方程式的幾何意義','手冊 P.117–141（設計理念 6 類迷思、主題 Ⅰ–Ⅵ 共 6 節、學習單 1–3、牌卡、圍棋）']],2),
   W('接下來依序看：<b>12 個概念逐項對應 → 教學順序 → 六個迷思 → 搭配使用建議</b>。'),
   N('標籤：<span class="cmptag cb">兩者皆有</span>（作法不同）　<span class="cmptag ct">課本較深</span>（課本獨有）　<span class="cmptag cm">模組較深</span>（模組獨有）')]),
 ...[0,2,4,6,8,10].map(k=>tx(u2,`12 個概念逐項對應（${k+1}–${k+2}）`,[RAW(CMP_CARDS[k]+CMP_CARDS[k+1])])),
 tx(u3,'教學順序：課本以頁推進，模組以節推進',[
   RAW(`<div class="cmps"><div><h4>康軒課本（P.67–87，共 21 頁）</h4>""" + seq(TBS) + r"""</div><div><h4>補強模組（6 節課）</h4>""" + seq(MDS) + r"""</div></div>`),
   W('條的長度約略代表篇幅（課本以頁、模組以節）。標「★」的是「交點＝聯立解」這個核心概念：<b>課本在倒數第三段才出場，模組用整整兩節課鋪陳。</b>'),
   N('模組明確只處理 A-7-6「相交且只有一個交點」的情況，並在學習重點中註明不處理 a-IV-4 的消去法求解與應用題；課本則在同一小節把聯立解法、作圖與應用整合起來。')]),
 tx(u4,'六個迷思，課本處理到哪？',[RAW(`<table class="tbl cmpmis"><tr><th>模組迷思（手冊 P.117–118）</th><th>課本對應段落（康軒）</th><th>模組對應活動</th></tr>${CMP_MIS.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>`),
   N('以模組「設計理念」整理的文獻迷思為列，對照課本中能偵測或處理該迷思的段落。')]),
 tx(u5,'搭配使用建議',[CG([
   ['模組補課本的「為什麼是直線」','課本 P.68–71 用描七組解＋透明片疊合歸納直線；可在這裡插入模組主題 Ⅰ–Ⅱ 的牌卡＋圍棋，特別是把「非解」換成白子，讓學生看到非解不在線上。'],
   ['用模組主題 Ⅲ 取代課本 P.72 的直接告知','課本直接說「通過相異兩點的直線只有一條」；模組的「最多能拿掉幾顆棋子」能同時對付迷思（三）「直線上只有兩點」。'],
   ['P.79 前先做模組主題 Ⅴ 的解表逼近','課本讀圖得 P(2, 1)；模組讓學生列兩張解表，看 x、y 往 (2, 1) 靠近，再用加減消去驗證（主題 Ⅵ），是課本例 9「交點 (2, 8/3) 讀不出來」的最佳前導。'],
   ['模組學生回到課本要補的','非格點交點（例 9）、交點＋截距求面積（例 10、自評 5）、由聯立解反推交點（自評 5、挑錯題小美）、圖解比大小（一題多解）。這些是模組刻意不處理、會考常見的部分。']],2),
   N(CMP_SRC)])
]; };
"""
rep("let BODY=[], APPX=[];\n", PG + "let BODY=[], APPX=[];\n")
m = re.search(r"BODY\.push\(\.\.\.pgPDF\(ui\('PDF'\)\),[^\n]*\n", s)
assert m
s = s[:m.start()] + "BODY.push(...pgCmp());\n" + s[m.end():]

# ---- 5. 封面、流程頁、關於這本書 ----
rep('<div class="k">補強課程模組・七年級 A-7-6${ED()}<br>教材分析與互動課程網頁</div>',
    '<div class="k">康軒 1 下 2-2 × 補強課程模組 A-7-6${ED()}<br>教材對照</div>')
rep('<div class="why"><b>一條線：原始手冊 → 處理得好的地方 → 還沒處理到的缺口 → 新的課程網頁。</b></div>',
    '<div class="why"><b>一條線：同一個交點 → 12 個概念 → 教學順序 → 六個迷思 → 搭配使用。</b></div>')
rep("""<div class="why">這本電子書整理「國民中學補強課程模組教學資源手冊・國中數學七年級」中〈二元一次聯立方程式的幾何意義〉的教材分析，並連結到整合後的課程網頁。</div>
        <div class="why">最前面的「原始手冊」是模組原本的 37 頁（未加 QR Code）；加上互動連結與 QR Code 的版本在「05 上課」。</div>
        <div class="note">資料來源：國民中學補強課程模組教學資源手冊・國中數學七年級（ISBN 9786263451384）。課程網頁：${esc(SITE)}</div>""",
    """<div class="why">這本電子書對照康軒版課本 1 下 2-2〈二元一次方程式的圖形〉與補強課程模組〈二元一次聯立方程式的幾何意義〉：同一個交點 (2, 1)，兩條不同的路。</div>
        <div class="why">完整的教材分析與互動課程網頁，請看電子書〈「AI」上幾何「視」界：二元一次聯立方程式的視覺化教學新解方〉。</div>
        <div class="note">${esc(CMP_SRC)}　分析電子書：${esc(CFG.學員網址.replace('textbook-compare.html','ebook.html'))}　課程網頁：${esc(SITE)}</div>""")
rep("const META = {k:CFG.對象+'研習', p:'七年級補強課程模組「二元一次聯立方程式的幾何意義」：先看<b>原始手冊</b>，再看<b>處理得好的地方</b>、<b>還沒處理到的缺口</b>，最後打開<b>新的課程網頁</b>。',\n  facts:[['手冊','37 頁','原始 PDF'],['缺口','8 個','學生困惑與結論'],['網頁','35 關','前後測回傳']]};",
    "const META = {k:CFG.對象+'研習', p:'康軒版課本與補強課程模組「二元一次聯立方程式的幾何意義」對照：<b>同一個交點</b>、<b>12 個概念</b>、<b>教學順序</b>、<b>六個迷思</b>、<b>搭配使用</b>。',\n  facts:[['課本','21 頁','康軒 P.67–87'],['模組','6 節','手冊 P.117–141'],['概念','12 個','逐項對應']]};")
rep('<title>「AI」上幾何「視」界：二元一次聯立方程式的視覺化教學新解方（分享版）</title>',
    '<title>課本與補強模組對照：二元一次聯立方程式的幾何意義（以康軒版為例）</title>')


rep('<div class="brand">補強模組分析<b>分享版</b></div>', '<div class="brand">課本 vs 補強模組<b>（以康軒版為例）</b></div>')
m = re.search(r"const UICO = \{[^\n]*\};", s); assert m
s = s[:m.start()] + "const UICO = {'一':'','二':'','三':'','四':'','五':'','包':'✅'};" + s[m.end():]

# ---- 6. 版面樣式 ----
CSS = """<style id="cmpcss">
.cmpc{border:1.5px solid #d7dbe4;border-radius:12px;padding:.55em .8em .6em;margin:0 0 .6em;background:#fff;width:100%}
.cmph{display:flex;align-items:center;gap:.5em;margin-bottom:.35em}
.cmph b{font-size:1.06em;color:var(--ink)}
.cmpno{flex:none;width:1.6em;height:1.6em;border-radius:50%;background:#1c2130;color:#fff;font-weight:800;font-size:.85em;display:grid;place-items:center}
.cmptag{display:inline-block;font-size:.72em;font-weight:800;padding:.1em .6em;border-radius:99px;border:1.5px solid;white-space:nowrap}
.cmph .cmptag{margin-left:auto}
.cmptag.cb{color:#0f766e;border-color:#0f766e;background:#e7f5f2}
.cmptag.ct{color:#1d4ed8;border-color:#1d4ed8;background:#eaf0ff}
.cmptag.cm{color:#a5520b;border-color:#a5520b;background:#fdf1e6}
.cmpg{display:grid;grid-template-columns:1fr 1fr;gap:.7em}
.cmpg i{font-style:normal;font-weight:800;font-size:.78em;color:var(--ink3);display:block;margin-bottom:.1em}
.cmpg p{margin:0;font-size:.82em;line-height:1.5;color:var(--ink2)}
.cmpnone{color:#b42318;font-weight:800}
.cmpd{margin-top:.45em;padding-top:.4em;border-top:1px dashed #d7dbe4;font-size:.84em;color:var(--ink)}
.cmps{display:grid;grid-template-columns:1fr 1fr;gap:1.2em;width:100%}
.cmpmis{table-layout:fixed;width:100%}.cmpmis td,.cmpmis th{white-space:normal}.cmpmis td:first-child{font-weight:900;width:30%}.cmpmis th:first-child{width:30%}.cmpmis th:nth-child(2){width:42%}
.cmps h4{margin:0 0 .4em;font-size:.95em}
.cmps-st{display:flex;align-items:center;gap:.5em;margin:0 0 .32em}
.cmps-st .n{flex:none;width:5.2em;font-size:.72em;color:var(--ink3);font-weight:700;text-align:right}
.cmps-st .b{display:block;background:#eef1f6;border:1.5px solid #d7dbe4;border-radius:8px;padding:.25em .5em;font-size:.78em;line-height:1.35}
.cmps-st.k .b{border:2.5px solid #0f766e;background:#e7f5f2;font-weight:700}
.cmps-st .b em{display:block;font-style:normal;color:#0f766e;font-size:.9em}
</style>
"""
rep('</head>', CSS + '</head>')
io.open(out, 'w', encoding='utf-8').write(s)
print('ok', out, len(s))
