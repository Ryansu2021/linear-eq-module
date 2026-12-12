/* ================= 內容（二元一次聯立方程式的幾何意義・教材分析與互動網頁） ================= */
const IMG = __IMG_JSON__;
const C = {indigo:'#1d4ed8', red:'#b42318', orange:'#a5520b', green:'#0f766e'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const strip=s=>String(s||'').replace(/<[^>]+>/g,'');
/* ---------- 場次設定（依 CFG） ---------- */
const LINK=(u,t)=>`<a href="${esc(u)}" target="_blank" rel="noopener" style="color:var(--chalk);word-break:break-all">${esc(t||String(u).replace(/^https?:\/\//,''))}</a>`;
const VIEWT = ()=>false;
const INTON = !!CFG.互動網址;
const JOIN = INTON ? CFG.互動網址+(CFG.互動網址.includes('?')?'&':'?')+'s='+encodeURIComponent(CFG.場次代號||'') : '';
const WALL = INTON ? '研習互動頁' : 'Padlet';
const SLIDO = INTON ? '用手機打開研習互動頁作答（整場同一個連結）。' : (TEACH?'Slido 作答：[活動代碼]':'到 Slido 作答，代碼看投影畫面。');
const PADLET = INTON ? '用手機在研習互動頁送出，答案會即時出現在投影畫面。' : (TEACH?'Padlet：[短網址]':'Padlet 連結看投影畫面。');
const MISSING = [];
const MEMO_KEY = 'memo_'+(CFG.場次代號||'')+'_';
const memoGet = id=>{ try{ return localStorage.getItem(MEMO_KEY+id)||''; }catch(e){ return ''; } };
if(typeof document!=='undefined') document.addEventListener('input',e=>{ const t=e.target; if(t && t.dataset && t.dataset.memo!=null){ try{ localStorage.setItem(MEMO_KEY+t.dataset.memo,t.value); }catch(err){} } });

/* ---------- 區塊建構 ---------- */
const A = (label,html)=>({b:'msg',who:'a',body:html,html:1,label});
const W = html=>({b:'why',html});
const N = html=>({b:'note',html});
const TB = (head,rows)=>({b:'tbl',head,rows});
const ST = items=>({b:'stats',items});
const STEPS = items=>({b:'steps',items});
const FLOW = rows=>({b:'flow',rows});
const IM = (k,cap,h)=>({b:'img',k,cap,h:h||.5});
const FIG = (ks,caps,cap,h)=>({b:'figp',ks,caps,cap,h:h||.6});
const IMS = (ks,caps,h)=>({b:'imgs',ks,caps,h:h||.62});
const RAW = html=>({b:'raw',html});
const op = (u,sub,items,pill)=>({k:'open',u,sub,items,pill});
const tx = (u,title,items,pill)=>({k:'text',u,title,items,pill});
const SRC = '資料來源：國民中學補強課程模組教學資源手冊・國中數學七年級（A-7-6 二元一次聯立方程式的幾何意義）';
const SITE = 'https://ryansu2021.github.io/linear-eq-module/';
const PDF_URL = SITE+'module-links.pdf';

/* ---------- 單元：[標籤, 名稱, 時間, 目錄分段, 副標, 代號] ---------- */
const UNITS = [
 ['原始手冊','補強課程模組（原始 PDF）','手冊 37 頁','原始手冊','國民中學補強課程模組教學資源手冊・七年級','PDF'],
 ['01 定位','模組在做什麼','約 5 分','一、模組分析','定位・六節課・六個迷思','一'],
 ['02 亮點','處理得好的地方','約 5 分','','黑白子・拿掉棋子・先看到再命名','二'],
 ['03 缺口','還沒處理到的地方','約 15 分','','八個缺口：學生困惑與結論','三'],
 ['04 網頁','兩個網頁合成一個課程網頁','約 10 分','二、互動網頁','賽道地圖・缺口對照・前後測回傳','四'],
 ['05 考題','對應會考・篩選・學力檢測','約 5 分','三、考題對應','考題Ⅴ・考題Ⅵ・類篩選試題','六'],
 ['06 上課','上課怎麼用','約 5 分','四、上課','六節課對照・互動連結版 PDF','五'],
 ['出發','打開新版網頁','約 2 分','收尾','網址・QR Code・PDF 下載','八'],
 ['加牌','現場加牌','依現場需求','現場加牌','從備用牌加入的頁面','庫'],
 ['帶走','帶回去的東西','依今天的內容','帶走','依今天看過的內容自動列出','包'],
 ['附錄','講師備忘','課前準備','講師備忘','','附錄']
];
if(!TEACH){ const k=UNITS.findIndex(u=>u[5]==='附錄'); if(k>=0) UNITS.splice(k,1); }
const usub = U=>(U[4]!=null ? U[4] : '');
const ui = name=>UNITS.findIndex(u=>(u[5]||u[0])===name);
let SCHED_T = null;
const SCH = (h,rows)=>{ SCHED_T = TB(h,rows); return TB(['段落','活動'],rows.map(r=>[r[1],r[2]])); };
const SCHED = SCH(['時間','段落','活動','操作'],[
 ['課前','原始手冊','翻閱補強課程模組原本的樣子','—'],
 ['00–05','一、模組在做什麼','定位・六節課・六個迷思','—'],
 ['05–10','二、處理得好的地方','黑白子・拿掉棋子・先看到再命名','—'],
 ['10–25','三、還沒處理到的地方','八個缺口・學生困惑與結論','1′'],
 ['25–35','四、課程網頁','賽道地圖・缺口對照・前後測回傳','—'],
 ['35–40','五、對應考題','會考・學力檢測・類篩選試題','—'],
 ['40–45','六、上課怎麼用','六節課對照・互動連結版 PDF','—'],
 ['45–47','出發','打開新版網頁','—']]);

/* ---------- 先猜後揭曉 ---------- */
const ASK = (p,o)=>Object.assign(p,{ask:1},o||{});
const REV = (p,hint,echo,o)=>Object.assign(p,{rev:1,hint,echo,titleS:`<span class="ltag">解方</span>${p.title}`},o||{});
const ABCD = ['A','B','C','D'];
const ACT = {
 coef: {id:'coef', type:'vote',q:'猜測：2x + 3y = 6 的圖形，會經過 (2, 3) 嗎？',opts:['會經過','不會經過']},
 two:  {id:'two',  type:'vote',q:'猜測：一條直線上，有幾個點？',opts:['2 個','很多個','無限多個']},
 read: {id:'read', type:'text',q:'用眼睛讀：藍線 x + y = 3 和橘線 2x − y = 1 的交點大約是？'},
 take: {id:'take', type:'text',q:'回到班上：我會先用網頁的哪一關？為什麼？'}};
const ACTS = [];   /* 線上課：不用手機作答 */
const ACTN = AFTER ? N('先想一想，再翻下一頁看揭曉。') : N('💬 線上課：先在心裡猜，或把猜測打在會議聊天室；講師翻到下一頁揭曉。');

/* ---------- 引擎需要、這本書用不到的資料 ---------- */
const BANK = [];
const OPT = {};
const OB = n=>({b:'optbars',n});
const NQ = __NQ_JSON__;           /* 原始手冊 37 頁的圖（slide 頁用） */
const NQ_SEC = [];
const NQK = [];
const NQSRC = SRC;
const CG = (items,cols)=>({b:'cg',items,cols:cols||2});
const KEY = (no,yes)=>RAW(`<div class="key kz"><div class="kn">差別不是 ${no}</div><div class="ky">而是 ${yes}</div></div>`);
const KEYG = (no,yes)=>RAW(`<div class="key g kz"><span class="kb">推測・用追問確認</span><div class="kn">差別不是 ${no}</div><div class="ky">而是 ${yes}</div></div>`);
const QIMG = (k,h,c)=>`<div class="shot qbig" style="flex:none" data-z="${k}" data-c="${c||''}"><img src="${IMG[k]}" alt="${c||''}" style="height:calc(var(--ph) * ${h});width:auto;max-width:100%;object-fit:contain;background:#fff"></div>`;
const QSHOT = (k,h,c)=>RAW(QIMG(k,h,c));

/* ---------- 數學式小工具 ---------- */
const MI = s=>`<i class="lm">${s}</i>`;                 /* 斜體字母 */
const FR = (n,d)=>`<span class="lfr"><span>${n}</span><span>${d}</span></span>`;
const PT = (a,b)=>`<span class="lnw">(${a}, ${b})</span>`;
const EQ = s=>`<span class="lnw">${s.replace(/([xyabc])(?![^<]*>)/g,'<i class="lm">$1</i>')}</span>`;
function gsvg(g){
  const[x0,x1,y0,y1]=g.r,W=240,P=14,u=(W-2*P)/(x1-x0),X=x=>P+(x-x0)*u,Y=y=>P+(y1-y)*u,HH=Y(y0)+P;let h='';
  for(let x=Math.ceil(x0);x<=x1;x++)h+=`<line x1="${X(x)}" y1="${Y(y0)}" x2="${X(x)}" y2="${Y(y1)}" stroke="#e8e9ef"/>`;
  for(let y=Math.ceil(y0);y<=y1;y++)h+=`<line x1="${X(x0)}" y1="${Y(y)}" x2="${X(x1)}" y2="${Y(y)}" stroke="#e8e9ef"/>`;
  if(x0<=0&&x1>=0)h+=`<line x1="${X(0)}" y1="${Y(y0)}" x2="${X(0)}" y2="${Y(y1)}" stroke="#1c2130" stroke-width="1.6"/>`;
  if(y0<=0&&y1>=0)h+=`<line x1="${X(x0)}" y1="${Y(0)}" x2="${X(x1)}" y2="${Y(0)}" stroke="#1c2130" stroke-width="1.6"/>`;
  for(let x=Math.ceil(x0);x<=x1;x++)if(x&&y0<=0&&y1>=0)h+=`<text x="${X(x)}" y="${Y(0)+11}" font-size="8" text-anchor="middle" fill="#838899">${x<0?'−'+(-x):x}</text>`;
  for(let y=Math.ceil(y0);y<=y1;y++)if(y&&x0<=0&&x1>=0)h+=`<text x="${X(0)-4}" y="${Y(y)+3}" font-size="8" text-anchor="end" fill="#838899">${y<0?'−'+(-y):y}</text>`;
  const id='gc'+(gsvg.n=(gsvg.n||0)+1);
  h+=`<clipPath id="${id}"><rect x="${X(x0)}" y="${Y(y1)}" width="${X(x1)-X(x0)}" height="${Y(y0)-Y(y1)}"/></clipPath><g clip-path="url(#${id})">`;
  (g.lines||[]).forEach(([a,b,c,col])=>{let p,q;if(Math.abs(b)>1e-9){p=[x0,(c-a*x0)/b];q=[x1,(c-a*x1)/b];}else{p=[c/a,y0];q=[c/a,y1];}
    h+=`<line x1="${X(p[0])}" y1="${Y(p[1])}" x2="${X(q[0])}" y2="${Y(q[1])}" stroke="${col}" stroke-width="2.6"/>`;});
  (g.seg||[]).forEach(([a,b,c,d,col,w])=>{h+=`<line x1="${X(a)}" y1="${Y(b)}" x2="${X(c)}" y2="${Y(d)}" stroke="${col}" stroke-width="${w||2}" ${w===1?'stroke-dasharray="3 3"':''} stroke-linecap="round"/>`;});
  h+='</g>';
  (g.pts||[]).forEach(([x,y,t,lab])=>{const cx=X(x),cy=Y(y);
    if(t==='s')h+=`<circle cx="${cx}" cy="${cy}" r="4.5" fill="#1c2130"/>`;
    else if(t==='w')h+=`<circle cx="${cx}" cy="${cy}" r="4.5" fill="#fff" stroke="#1c2130" stroke-width="1.8"/>`;
    else if(t==='g')h+=`<circle cx="${cx}" cy="${cy}" r="3.5" fill="#9a6a00"/>`;
    else if(t==='x')h+=`<path d="M${cx-5},${cy-5}L${cx+5},${cy+5}M${cx+5},${cy-5}L${cx-5},${cy+5}" stroke="#b42318" stroke-width="2.6"/>`;
    else if(t==='f')h+=`<circle cx="${cx}" cy="${cy}" r="5" fill="#FFD60A" stroke="#1c2130" stroke-width="2"/><path d="M${cx},${cy-5}V${cy-22}" stroke="#1c2130" stroke-width="1.6"/><path d="M${cx},${cy-22}h12v8h-12z" fill="#b4532f"/>`;
    if(lab){const right=cx<W*0.62;h+=`<text x="${cx+(right?7:-7)}" y="${cy-7}" font-size="9.5" font-weight="700" text-anchor="${right?'start':'end'}" fill="#1c2130" paint-order="stroke" stroke="#fff" stroke-width="3">${lab}</text>`;}});
  return `<div class="lgw"><svg class="lg" viewBox="0 0 ${W} ${HH}" role="img" aria-label="坐標平面示意圖">${h}</svg></div>`;
}
const ND=v=>{v=Math.round(v*100)/100;return(v<0?'−':'')+Math.abs(v);};
const NEAR=x=>{let r='';for(let k=0;k<3;k++){const xx=x+k*.5;if(xx>4)break;const y1=xx-1,y2=5-2*xx,d=y1-y2;r+=`<tr class="${k?'':'cur'}"><td>${ND(xx)}</td><td>${ND(y1)}</td><td>${ND(y2)}</td><td class="${Math.abs(d)<1e-9?'z':''}">${ND(d)}</td></tr>`;}
  const d=x-1-(5-2*x);return [r,Math.abs(d)<1e-9?'相差 0：兩點重合在 (2, 1)，這就是交點。':(d<0?'藍線比橘線低 '+ND(-d)+'，往右拖，差距會縮小。':'藍線已經比橘線高 '+ND(d)+'：相差變號了，交點在左邊。'),Math.abs(d)<1e-9];};
const BL = s=>`<span style="color:#2459b8;font-weight:700">${s}</span>`, OR = s=>`<span style="color:#b4532f;font-weight:700">${s}</span>`;
const SITEBTN = (route,label)=>`<a class="lbtn" href="${SITE}#/${route}" target="_blank" rel="noopener">${label}</a>`;
const QRS = __QR_SVG__;

/* ---------- 頁面：原始手冊 ---------- */
const PDF_T = __PDF_TITLES__;
const pgPDF = u=>NQ.map((_,i)=>({k:'slide',full:1,u,title:'原始手冊 '+(i+1)+'／'+NQ.length+(PDF_T[i]?'　'+PDF_T[i]:''),src:i+1}));

/* ---------- 頁面：01 模組在做什麼 ---------- */
const pg一 = u=>[
 op(u,'代數表徵轉到幾何表徵的關鍵單元',[ST([
   ['A-7-6','','七年級補強模組','',C.indigo],
   ['a-IV-4','','只取前半段：解的意義','',C.orange],
   ['六節課','','不碰消去法熟練與應用題','',C.green]]),
   W('主軸：<b>先動手觀察，再用代數驗證。</b>用圍棋棋盤當作「離散的坐標平面」，讓學生先看到圖形，再回頭用算式確認。')]),
 tx(u,'一條路：從「解」走到「交點」',[TB(['節','主題','核心活動'],[
   ['1–2','Ⅰ 圖形就是「所有解」',`翻牌判斷是不是 ${EQ('x + 2y = 6')} 的解`],
   ['1–2','Ⅱ 解排成一直線',`方程式的「解」放黑子、非「解」放白子；${PT('−8','7')} 在延長線上也是解`],
   ['3','Ⅲ 兩點決定直線','一顆顆拿掉棋子：「最少要留幾顆？」'],
   ['4',`Ⅳ ${EQ('y = c')}、${EQ('x = c')}`,`棋子排成水平線／鉛垂線，再用 ${EQ('0x + y = 3')} 驗證`],
   ['5','Ⅴ 兩條線',`列兩張表，看兩組解「往 ${PT(2,1)} 靠近」`],
   ['6','Ⅵ 交點就是解',`用加減消去法算出 ${PT(2,1)}，和交點對照`]]),
   N('取截距（讓 x = 0 或 y = 0）是第 3 節「最好算的兩點」。'+SRC)]),
 tx(u,'學生卡在哪：六個迷思',[CG([
   ['①','(3, −2) 拆成兩點描'],['②','不知道線上的點就是解'],['③','以為直線只有兩個點'],
   ['④','把係數當成坐標'],['⑤',`畫不出 ${EQ('x = c')}、${EQ('y = c')}`],['⑥','不知道聯立的解就是交點']],3),
   W('接下來兩段，用這六個迷思當尺：<b>哪些模組處理得很好、哪些還沒有對應的活動。</b>')])
];

/* ---------- 頁面：02 處理得好的地方 ---------- */
const pg二 = u=>[
 op(u,'讓學生自己看到，不是被告知',[STEPS([
   '<b>迷思②③</b>　黑白子對比，加上「(−8, 7) 沒擺棋子，也在線上」',
   '<b>迷思③</b>　用「最多能拿掉幾顆」反過來問兩點決定直線',
   '<b>迷思⑤⑥</b>　先排出水平線、先看到交點，再命名、再計算'])]),
 ASK(tx(u,'學生困惑：一條直線上，有幾個點？',[W('學生畫直線時，常常只描兩個點就連起來。'),W(`<b>猜測</b>：在 ${EQ('x + 2y = 6')} 的圖形上，有幾個點？`)])),
 REV(tx(u,'解會排成一直線而且有很多個',[IM('t2','網頁主題Ⅱ：黑子是解、白子不是',.42),
   W(`方程式的「解」放黑子、不是「解」放白子。只看黑子，學生自己說出「排成一直線」。再問：${PT('−8','7')} 沒有擺棋子，它是不是解？`),
   KEY('直接教「兩點連一線」','反過來問「最多能拿掉幾顆」，學生自己發現兩點就夠')]),
   '揭曉：直線上有無限多個點','學生困惑：一條直線上，有幾個點？'),
 tx(u,'順序和課本相反：先看到，再命名',[IM('t4','網頁主題Ⅳ：照卡片擺棋子，再命名',.38),
   TB(['','順序'],[['課本',`先給 ${EQ('y = 3')} → 再畫`],['模組','先排棋子 → 看到水平線 → 再命名、驗證']]),
   W(`學生是<b>自己看到</b> ${EQ('y = 3')} 的。交點也一樣：先看到兩條線交在 ${PT(2,1)}，再用消去法算出來比對。`)])
];

/* ---------- 頁面：03 還沒處理到的地方 ---------- */
const GAPS = [
 ['迷思④（係數當坐標）列了，卻沒有活動','係數當坐標',`${EQ('2x + 3y = 6')} 的圖形，會經過 ${PT(2,3)} 嗎？`,
  {r:[-1,4,-1,4],lines:[[2,3,6,'#2459b8']],pts:[[3,0,'s','(3, 0)'],[0,2,'s','(0, 2)'],[2,3,'x','(2, 3)?']]},'學生把係數 (2, 3) 當成點；代入 2×2 + 3×3 = 13 ≠ 6。'],
 ['迷思①只是隱含處理，沒有前置診斷','描點沒有先診斷',`描出 ${PT(3,'−2')}。`,
  {r:[-4,4,-4,4],pts:[[3,0,'w','3'],[0,-2,'w','−2'],[3,-2,'s','(3, −2)']],seg:[[3,0,3,-2,'#9aa0b0',1],[0,-2,3,-2,'#9aa0b0',1]]},'常見錯誤：拆成軸上兩個點（空心）。正確是一個點（實心）。'],
 ['主題Ⅴ「往某個數對靠近」說不清楚','「靠近」要看相差',`${BL(EQ('x − y = 1'))}、${OR(EQ('2x + y = 5'))}`,
  {r:[-1,4,-3,5],lines:[[1,-1,1,'#2459b8'],[2,1,5,'#b4532f']],seg:[[0,-1,0,5,'#9a6a00',3],[1,0,1,3,'#9a6a00',3]],pts:[[2,1,'s','(2, 1)']]},'同一個 x，兩個 y 的相差（金色）縮小、歸零。'],
 ['交點都是整數，沒有「看圖不準」的衝突','看圖讀不出精確值',`${BL(EQ('x + y = 3'))}、${OR(EQ('2x − y = 1'))} 的交點？`,
  {r:[0,3,0,3],lines:[[1,1,3,'#2459b8'],[2,-1,1,'#b4532f']],pts:[[1.3333,1.6667,'s',''],[1.3,1.7,'g','讀圖 (1.3, 1.7)']]},`讀圖約 ${PT(1.3,1.7)}，算出來是 ${PT(FR(4,3),FR(5,3))}。`],
 ['主題Ⅵ只驗證單一方向','只講了一個方向','交點是解 ✔　→　解一定是交點？',
  {r:[-1,4,-2,5],lines:[[1,-1,1,'#2459b8'],[2,1,5,'#b4532f']],pts:[[2,1,'s','(2, 1)']]},'同時讓兩式成立 → 在兩條線上 → 就是交點。這一步沒有回頭問。'],
 ['棋盤只能放整數點','棋盤只能放整數點',`${EQ('x + 2y = 6')} 上的 ${PT(1,2.5)} 放得上棋盤嗎？`,
  {r:[-1,7,-1,4],lines:[[1,2,6,'#2459b8']],pts:[[0,3,'s',''],[2,2,'s',''],[4,1,'s',''],[6,0,'s',''],[1,2.5,'w','(1, 2.5)'],[3,1.5,'w',''],[5,0.5,'w','']]},'半格的點（空心）放不上去，看不到直線是連續的。'],
 ['文字情境沒有回收到聯立','情境沒有回收','兩條攻擊路線，在哪裡會合？',
  {r:[-1,4,-2,5],lines:[[1,-1,1,'#2459b8'],[2,1,5,'#b4532f']],pts:[[2,1,'f','會合點']]},'PUBG 只用在單一直線，聯立時沒有再出現。'],
 ['幾個小地方：錯字、定義的回應','幾個小地方',null,null,
  `<ul class="lul"><li>前測「${EQ('x −+ 5y = b')}」→ ${EQ('x + 5y = b')}</li><li>第 141 頁「${EQ('3x + 2y = 1')}」→ ${EQ('3 + 2y = 1')}</li><li>${EQ('0x + y = 3')} 算不算二元一次方程式？</li></ul>`]];
const GAPNAV = ()=>RAW(`<div class="lgap"><ol class="lgl">${GAPS.map((g,i)=>`<li><button type="button" data-lgap="${i}" class="${i?'':'on'}"><i>${i+1}</i>${g[0]}</button></li>`).join('')}</ol>
 <div class="lgd">${GAPS.map((g,i)=>`<div class="lgdi${i?'':' on'}" data-lgap="${i}"><h4>缺口 ${i+1}・${g[1]}</h4>${g[2]?`<p class="lq">${g[2]}</p>`:''}${g[3]?gsvg(g[3]):''}<p class="lsm">${g[4]}</p></div>`).join('')}</div></div>`);
const pg三 = u=>[
 op(u,'用六個迷思當尺，量出八個缺口',[ST([
   ['8','','還沒處理到的地方','迷思④、①、⑥ 最明顯',C.orange],
   ['1 / 9','','試行後測：水平線、鉛垂線題答對人數','',C.red]]),
   W('每個缺口都用<b>一題、一張圖</b>說明；能在網頁補的，第四段會對照。')]),
 tx(u,'八個缺口：點一項看看',[RAW('<p class="lhint">點選任何一項，右邊就會出現題目、例子和圖形的簡要說明；詳細內容在後面各頁。</p>'),GAPNAV()]),
 ASK(tx(u,'缺口 1・學生困惑：係數是不是點？',[W(`${EQ('2x + 3y = 6')} 的圖形，會經過 ${PT(2,3)} 嗎？`),
   RAW(`<div class="lrow">${gsvg({r:[-1,4,-1,4],lines:[[2,3,6,'#2459b8']]})}<div class="lnote">模組把「係數當坐標」列為迷思④，六節課裡卻沒有一個環節去製造這個衝突。</div></div>`)])),
 REV(tx(u,'缺口 1・係數當坐標：列了，卻沒有活動',[RAW(`<div class="lrow">${gsvg(GAPS[0][3])}<div class="lnote">把 x = 2、y = 3 代入：2×2 + 3×3 = 13，不等於 6。<br>這條線真正經過的是 ${PT(3,0)}、${PT(0,2)}。</div></div>`),
   KEY('係數 (2, 3) 就是點','能讓式子成立的 (x, y) 才是點：先讓學生點，再代入回饋')]),
   '揭曉：2x + 3y = 6 不經過 (2, 3)','學生困惑：2x + 3y = 6 的圖形，會經過 (2, 3) 嗎？'),
 tx(u,'缺口 2・描點本身，可能就是卡點',[ST([['1 / 9','','試行後測：畫水平線、鉛垂線的題目，9 人只有 1 人答對','',C.red]]),
   W('棋盤活動需要學生<b>本來就會描點</b>，但模組沒有前置診斷，迷思①只是隱含處理。'),
   KEYG('不懂「水平、鉛垂」','連 (−4, 2) 都描不準：基本描點能力要先確認')]),
 tx(u,'缺口 3・「往 (2, 1) 靠近」到底在看什麼？',[W(`${BL('藍線 '+EQ('x − y = 1'))}、${OR('橘線 '+EQ('2x + y = 5'))}：兩條線各自的 y 都在變。真正該看的是<b>同一個 x，兩個 y 差多少</b>。拖動看看：`),
   RAW(`<div class="lnear">
   <label class="lsl"><span>${MI('x')} = <b class="lxv">−1</b></span><input type="range" min="-2" max="4" step="0.5" value="-1" data-lnear></label>
   <table class="tbl lnt"><thead><tr><th>${MI('x')}</th><th>藍線的 ${MI('y')}</th><th>橘線的 ${MI('y')}</th><th>相差（藍 − 橘）</th></tr></thead><tbody>${NEAR(-1)[0]}</tbody></table><div class="lfb">${NEAR(-1)[1]}</div></div>`),
   KEY('兩個表都有 (2, 1)','相差歸零的那一個 x，就是交點')]),
 tx(u,'缺口 4・交點都是整數，代數就沒有必要',[W('交點刻意設計成 (2, 1)，學生體會不到為什麼還要用代數算。注意事項提到「畫圖誤差」，卻沒有拿來當教學素材。'),
   RAW(`<div class="lfrac"><div class="lfg">${gsvg({r:[0,4,0,4],lines:[[1,1,3,'#2459b8'],[2,-1,1,'#b4532f']]})}</div><div><p>${BL('藍線 '+EQ('x + y = 3'))}、${OR('橘線 '+EQ('2x − y = 1'))}。用眼睛讀，交點大約是？</p>
   <div class="lrow2">( <input class="lgx" inputmode="decimal" placeholder="x"> , <input class="lgy" inputmode="decimal" placeholder="y"> ) <button type="button" class="lbtn" data-lfrac>對照</button></div><div class="lfb"></div></div></div>`),
   KEY('交點刻意是整數',`放一題交點是 ${PT(FR(4,3),FR(5,3))} 的：先讀圖，再算精確值，衝突本身就是學代數的理由`)]),
 tx(u,'缺口 5・6・還差兩步：雙向，和連續',[CG([
   ['缺口 5　只驗證單一方向','主題Ⅵ證的是「這個交點是解」。<br>反過來：一組 (x, y) 同時讓兩式成立 → 它在第一條線上，<b>也</b>在第二條線上 → 就是交點。兩個方向都講，連結才收尾。'],
   ['缺口 6　棋盤只能放整數點',`學生問到分數點，只能口頭說「格子可以再細分」。<br>${PT(1.5,2.25)} 在 ${EQ('x + 2y = 6')} 上，棋盤卻放不上去：沒有東西讓學生<b>看到直線是連續的</b>。`]],2)]),
 tx(u,'缺口 7・8・情境沒回收，還有幾個小地方',[CG([
   ['缺口 7　文字情境沒有回收',`PUBG 開場只用在單一直線（${EQ('3x − 4y = −5')} 會不會經過學校）。到了聯立，情境沒有再出現，例如<b>「兩條攻擊路線在哪裡會合？」</b>`],
   ['缺口 8　小地方',GAPS[7][4]]],2)])
];

/* ---------- 頁面：04 課程網頁 ---------- */
const pg四 = u=>[
 op(u,'兩個網頁，合成一個課程網頁',[FLOW([['原本',['coordinate-plane 描點／猜坐標','LinearEquationsApp 兩線交點']],['新版',['二元一次聯立方程式的幾何意義','前測 → 六節課 → 後測']]]),
   W('學習路徑：<b>描點暖身（診斷）→ 方程式棋盤（主題Ⅰ–Ⅳ）→ 兩線交點（主題Ⅴ–Ⅵ）</b>，最後把開場情境放回延伸關。')]),
 tx(u,'35 關，一條賽道開到終點',[IM('map','首頁：小汽車停在學生最後進入的關卡',.5),
   W('<b>前後測</b>：前測在起點，後測 A–D 分散在第 2、3、4、6 節後。<b>一頁</b>：每一關都縮成一個畫面，不用捲動。'),
   W('<b>進度</b>：存在學生的裝置上，重新整理也接得上。<b>過關</b>：小汽車往前開，跳出「開往下一關」。')]),
 tx(u,'八個缺口，網頁補到哪裡？',[TB(['缺口','網頁裡的哪一關','狀態'],[
   ['1 係數當坐標',`主題Ⅰ牌卡放了 ${PT(1,2)}（剛好是 ${EQ('x + 2y = 6')} 的係數），可當討論點；<b>還沒有專屬陷阱題</b>`,'△ 部分'],
   ['2 描點診斷',`${SITEBTN('warmup','暖身')}描點、讀坐標；點錯時回饋「x、y 放反了」`,'✓'],
   ['3 「靠近」',`${SITEBTN('t5','主題Ⅴ')}「拖動觀察」表格有「相差」欄`,'✓'],
   ['4 看圖不準',`${SITEBTN('t6','主題Ⅵ')}換一題 ${PT(FR(4,3),FR(4,3))}；${SITEBTN('ext/frac','延伸')}目測 → 拖動 → 代數`,'✓'],
   ['5 雙向',`${SITEBTN('t6','主題Ⅵ')}「為什麼」「反過來」兩步`,'✓'],
   ['6 整數點','練習與主題Ⅱ都能切換「半格」','✓'],
   ['7 情境回收',`${SITEBTN('ext/story','延伸「會合點」')}：兩支小隊在哪裡會合`,'✓'],
   ['8 錯字',`前測改為 ${EQ('x + 5y = b')}`,'✓']]),
   N(`另外：學生在主題Ⅴ<b>自己點兩個解</b>，系統才連線；鉛垂線 ${EQ('3x = 6')}、水平線 ${EQ('y = −1')} 的聯立題也做得了。`)]),
 tx(u,'先看到交點，再讓代數說話',[IMS(['t6','ext_frac'],['主題Ⅵ：求解 → 比較 → 換一題 → 為什麼 → 反過來','延伸：畫線 → 目測 → 拖動 → 代數 → 對照'],.36),
   KEY('目測或拖動夾出來的','代數算出來的才是交點的「精確」坐標')]),
 tx(u,'學生交卷，老師的看板就更新',[IM('teacher','教師看板（範例資料）：全班 KPI、各題前後測答對率、每位學生一張卡片',.5),
   W('<b>前後測</b>：前測 8 題；後測 A–D 各對應前測題目，作答時不顯示對錯。<b>回傳</b>：結果自動回傳到老師的 Google 試算表。'),
   W('<b>看板</b>：需關注的學生用粗框標出，後測未完成用虛線框。<b>登入</b>：老師用自己的 Google 帳號直接進入；其他老師輸入訪客密碼，只能查看。')])
];

/* ---------- 頁面：05 考題（對應會考・篩選・學力檢測） ---------- */
const XQS = [
 {k:'xV1',sec:'V',id:'V-1',src:'學力檢測',cls:'x',where:'110 年七年級第 25 題',focus:'已知 L₁：x − y + 1 = 0、L₂：y = −2，選出兩直線的圖形',ans:'②',rate:''},
 {k:'xV2',sec:'V',id:'V-2',src:'會考',cls:'k',where:'105 年第 11 題',focus:'過 (−3, 0)、(0, −5) 的直線，和哪一條線的交點在第三象限',ans:'(D)',rate:''},
 {k:'xV3',sec:'V',id:'V-3',src:'學力檢測',cls:'x',where:'110 年七年級第 22 題',focus:'3x + 2y = −9、x − y = 2 圖形的交點 P 在第幾象限',ans:'③ 第三象限',rate:''},
 {k:'xLS1',sec:'VI',id:'類篩選 1',src:'類篩選',cls:'s',where:'仿 115 年篩選七年級第 25 題',focus:'看圖選 L₁、L₂ 的交點，交點不是整數',ans:'(2) (−1.5, 0.5)',rate:'原題通過率 41%'},
 {k:'xLS2',sec:'VI',id:'類篩選 2',src:'類篩選',cls:'s',where:'仿 113 年篩選七年級第 3 題',focus:'看兩條線的圖形，選出可能是解的數對',ans:'(4) (4, −1)',rate:'原題通過率 59%'},
 {k:'xVI4',sec:'VI',id:'VI-4',src:'學力檢測',cls:'x',where:'112 年七年級第 20 題',focus:'L 過 O、P(1, 2)，M 過 P、Q(5, 0)，選出聯立方程式',ans:'(B)',rate:''},
 {k:'xVI7',sec:'VI',id:'VI-7',src:'學力檢測',cls:'x',where:'113 年八年級第 16 題',focus:'y = 3x + 1、y = −x + k、y = 4 交於一點 P，求 k',ans:'(B) 5',rate:''}];
const XCARD = q=>`<div class="xq" data-z="${q.k}" data-c="${esc(q.id+'　'+(q.src==='類篩選'?'類篩選試題（'+q.where+'）':q.src+' '+q.where))}"><div class="xi"><img src="${IMG[q.k]}" alt="${esc(q.id)}"></div><div class="xc"><div><b>${esc(q.id)}</b> <span class="xt x${q.cls}">${esc(q.src==='類篩選'?'類篩選試題':q.src)}</span></div><div class="xw">${esc(q.where)}</div><div class="xf">${esc(q.focus)}</div>${q.rate?`<div class="xr">${esc(q.rate)}</div>`:''}</div></div>`;
const XGRID = sec=>RAW(`<div class="xqg n${XQS.filter(q=>q.sec===sec).length}">${XQS.filter(q=>q.sec===sec).map(XCARD).join('')}</div>`);
const XANS = (sec,note)=>RAW(`<div class="key kz"><div class="kn">答案</div><div class="ky">${XQS.filter(q=>q.sec===sec).map(q=>`${esc(q.id)}：${esc(q.ans)}`).join('　・　')}${note?`<br><span style="font-size:.8em">${note}</span>`:''}</div></div>`);
const pg六 = u=>[
 op(u,'這堂課對應得到哪些考題？',[TB(['','出處','考點','對應'],[
   ['V-1','學力檢測 110 七年級 25','由方程式選出兩條直線的圖形','主題Ⅴ'],
   ['V-2','會考 105 第 11 題','判斷兩直線交點所在象限','主題Ⅴ'],
   ['V-3','學力檢測 110 七年級 22','聯立方程式圖形交點的象限','主題Ⅴ → Ⅵ'],
   ['類篩選 1','仿篩選 115 七年級 25（原題通過率 41%）','看圖讀交點，交點不是整數','主題Ⅵ＋分數交點'],
   ['類篩選 2','仿篩選 113 七年級 3（原題通過率 59%）','看圖判斷可能的解','主題Ⅵ'],
   ['VI-4','學力檢測 112 七年級 20','從圖反推兩直線的聯立方程式','主題Ⅵ「反過來」'],
   ['VI-7','學力檢測 113 八年級 16','三線共點，交點同時滿足每一條','主題Ⅵ']]),
   N('會考 103–115 年直接考「圖形交點」的只有 105 年一題，其餘多為代數求解；篩選與學力檢測則常考看圖找交點。篩選題依題型改編為「類篩選試題」，數據重新設計。')]),
 tx(u,'考題Ⅴ　畫聯立圖形',[RAW('<p class="lhint">點題目可放大。</p>'),XGRID('V'),XANS('V','V-2：過 (−3, 0)、(0, −5) 的直線為 5x + 3y = −15，與 y = −4 交於 (−0.6, −4)。')]),
 tx(u,'考題Ⅵ　交點就是解',[RAW('<p class="lhint">點題目可放大。類篩選試題依篩選測驗題型改編，數據重新設計。</p>'),XGRID('VI'),XANS('VI','類篩選 1：x − y = −2 與 3x + y = −4 相加得 4x = −6；VI-7：P(1, 4) 代入 L₂ 得 k = 5。')])
];

/* ---------- 頁面：05 上課怎麼用 ---------- */
const pg五 = u=>[
 op(u,'手冊照常上，網頁接在每一段後面',[W('圍棋棋盤、牌卡的實體操作保留；網頁負責<b>個別練習、即時回饋、前後測回傳</b>。'),
   W('手冊旁的「互動」連結，一點就進到對應的那一關。')]),
 tx(u,'每一節，接哪幾關？',[TB(['節','手冊活動','網頁（點了直接開）'],[
   ['課前','前測',SITEBTN('pre','前測')],
   ['1–2','翻牌、黑白子、PUBG 開場',[['warmup','暖身'],['intro','開場'],['t1','主題Ⅰ'],['t2','主題Ⅱ'],['post/a','後測 A']].map(x=>SITEBTN(...x)).join(' ')],
   ['3','拿掉棋子',[['t3','主題Ⅲ'],['t3/p1','練習'],['post/b','後測 B']].map(x=>SITEBTN(...x)).join(' ')],
   ['4','水平線、鉛垂線',[['t4','主題Ⅳ'],['t4/p1','練習'],['post/c','後測 C']].map(x=>SITEBTN(...x)).join(' ')],
   ['5','兩張表',SITEBTN('t5','主題Ⅴ')],
   ['6','消去法與交點',[['t6','主題Ⅵ'],['t6/ex','範例與練習'],['post/d','後測 D']].map(x=>SITEBTN(...x)).join(' ')],
   ['延伸','差異化',[['ext/frac','分數交點'],['ext/story','會合點']].map(x=>SITEBTN(...x)).join(' ')],
   ['總結','回饋',[['report','我的前後測對照'],['teacher','教師看板']].map(x=>SITEBTN(...x)).join(' ')]])]),
 tx(u,'手冊加上 QR Code，掃了就上線',[IMS(['pdf_p0','pdf_p11'],['互動連結版第 1 頁：課程地圖，22 個入口','內頁：活動旁的「互動」連結'],.44),
   W('原本的手冊 37 頁（本書最前面的「原始手冊」），加上第 1 頁課程地圖，各活動、練習、前後測旁加上「互動」連結。電子檔直接點；紙本用平板掃 QR Code。'),
   RAW(`<div class="lrow2"><a class="lbtn" href="${PDF_URL}" target="_blank" rel="noopener">📄 開啟互動連結版 PDF</a><a class="lbtn ghost" href="${PDF_URL}" download>⬇ 下載 PDF</a></div>`)])
];

/* ---------- 頁面：出發 ---------- */
const pg八 = u=>[
 ASK(tx(u,'出發：打開新版網頁',[RAW(`<div class="lend"><div class="lqr">${QRS}<b>課程網頁</b><span>學生用平板掃描</span></div>
   <div class="lendr"><a class="lbtn big" href="${SITE}" target="_blank" rel="noopener">🏁 打開賽道地圖 →</a><p class="lurl">ryansu2021.github.io/linear-eq-module</p>
   <a class="lbtn ghost" href="${PDF_URL}" target="_blank" rel="noopener">📄 互動連結版 PDF（手冊 38 頁＋QR Code）</a>
   <p class="lnote">教師看板：網頁 → 「教師看板」。其他老師試用請向課程擁有者索取訪客密碼。</p></div></div>`)]),{talk:1})
];

/* ---------- 帶回去的東西（依路線自動列出） ---------- */
function packItems(){
  const on=k=>ROUTE.o.includes(k)&&!ROUTE.x.includes(k), U=k=>(UNITS[UKEYS.indexOf(k)]||[k])[0];
  const it=[];
  if(on('PDF')) it.push(['原始手冊 37 頁（19 個跨頁）','補強課程模組原本的樣子',U('PDF')]);
  if(on('一')) it.push(['六節課主軸與六個迷思','從「解」走到「交點」',U('一')]);
  if(on('三')) it.push(['八個缺口與對應建議','係數當坐標、描點診斷、相差、看圖不準⋯',U('三')]);
  if(on('四')) it.push(['課程網頁','賽道地圖・35 關・前後測回傳',U('四')]);
  if(on('六')) it.push(['對應考題 7 題','會考・學力檢測・類篩選試題',U('六')]);
  if(on('五')) it.push(['互動連結版 PDF','手冊 38 頁＋QR Code',U('五')]);
  return it;
}
function packPage(){
  const it=packItems(), n=it.length, zh='零一二三四五六七八九十'.split('');
  return {title:`帶回去的${n<=10?zh[n]:n}樣東西`,items:[
    n?TB(['','帶回去','用途','來自'],it.map((x,i)=>[String(i+1),x[0],x[1],x[2]])):W('今天的路線還沒有可帶走的材料。')]};
}
const pgPack = u=>[{k:'pack',u,title:'帶回去的東西'}];
const pgAppendix = u=>[
 tx(u,'課前準備',[STEPS([
   '確認課程網頁能開：'+SITE,
   '學生用平板：先掃第 1 頁課程地圖的 QR Code，確認能進到前測',
   '教師看板：用自己的 Google 帳號開「教師專用網址」；要給其他老師看，先在看板上設定訪客密碼',
   '研習互動頁：用本場次代號開一次題目，確認手機能作答',
   '想先讓學員看原始手冊：在「🃏 牌組」把「原始手冊」留在最前面；不需要就收起來'])])
].map(p=>Object.assign(p,{priv:1}));

let BODY=[], APPX=[];
BODY.push(...pgPDF(ui('PDF')),...pg一(ui('一')),...pg二(ui('二')),...pg三(ui('三')),...pg四(ui('四')),...pg六(ui('六')),...pg五(ui('五')),...pg八(ui('八')));
BODY.push(...pgPack(ui('包')));
APPX = TEACH ? pgAppendix(ui('附錄')) : [];

const TN = {
 '代數表徵轉到幾何表徵的關鍵單元':'先請老師翻一下最前面的原始手冊，再進入分析。',
 '學生困惑：一條直線上，有幾個點？':'請老師想一想：直線上有幾個點？再翻下一頁揭曉。',
 '缺口 1・學生困惑：係數是不是點？':'先不解釋，請老師想一想；揭曉頁再代入。',
 '缺口 3・「往 (2, 1) 靠近」到底在看什麼？':'現場拖動拉桿，從 x = −1 拖到 x = 3，請老師注意「相差」那一欄。',
 '缺口 4・交點都是整數，代數就沒有必要':'請一位老師說出讀圖的答案，填進去按「對照」。',
 '八個缺口，網頁補到哪裡？':'點表格裡的連結，直接打開網頁的那一關示範。',
 '出發：打開新版網頁':'請老師想一想：回班上先用哪一關。'
};

/* ---------- 本書互動元件（事件委派：頁面重畫也有效） ---------- */
if(typeof document!=='undefined'){
  document.head.insertAdjacentHTML('beforeend',`<style id="lemx">
html body .sl-open>.sl-r:has(.op-no[data-sec="一"]),html body .sl-head:has(>.op-no[data-sec="一"]){--uc:#0f766e}html body .sl-open>.sl-r:has(.op-no[data-sec="一"])::before,html body .sl-head:has(>.op-no[data-sec="一"])::before{content:"01";font-weight:900;font-size:2.8em;line-height:1;opacity:.4}html body .sl-open>.sl-r:has(.op-no[data-sec="二"]),html body .sl-head:has(>.op-no[data-sec="二"]){--uc:#0f766e}html body .sl-open>.sl-r:has(.op-no[data-sec="二"])::before,html body .sl-head:has(>.op-no[data-sec="二"])::before{content:"02";font-weight:900;font-size:2.8em;line-height:1;opacity:.4}html body .sl-open>.sl-r:has(.op-no[data-sec="三"]),html body .sl-head:has(>.op-no[data-sec="三"]){--uc:#a5520b}html body .sl-open>.sl-r:has(.op-no[data-sec="三"])::before,html body .sl-head:has(>.op-no[data-sec="三"])::before{content:"03";font-weight:900;font-size:2.8em;line-height:1;opacity:.4}html body .sl-open>.sl-r:has(.op-no[data-sec="四"]),html body .sl-head:has(>.op-no[data-sec="四"]){--uc:#1d4ed8}html body .sl-open>.sl-r:has(.op-no[data-sec="四"])::before,html body .sl-head:has(>.op-no[data-sec="四"])::before{content:"04";font-weight:900;font-size:2.8em;line-height:1;opacity:.4}html body .sl-open>.sl-r:has(.op-no[data-sec="五"]),html body .sl-head:has(>.op-no[data-sec="五"]){--uc:#1d4ed8}html body .sl-open>.sl-r:has(.op-no[data-sec="五"])::before,html body .sl-head:has(>.op-no[data-sec="五"])::before{content:"06";font-weight:900;font-size:2.8em;line-height:1;opacity:.4}html body .sl-open>.sl-r:has(.op-no[data-sec="八"]),html body .sl-head:has(>.op-no[data-sec="八"]){--uc:#475569}html body .sl-open>.sl-r:has(.op-no[data-sec="八"])::before,html body .sl-head:has(>.op-no[data-sec="八"])::before{content:"GO";font-weight:900;font-size:2.8em;line-height:1;opacity:.4}
html body .pg.glk :is(.lnote,.lsm,.lq,.lnear,.lfrac){filter:blur(.42em);user-select:none;pointer-events:none}
.lgw{min-width:0}
.xqg{display:grid;gap:.6em;width:100%}.xqg.n3{grid-template-columns:repeat(3,minmax(0,1fr))}.xqg.n4{grid-template-columns:repeat(4,minmax(0,1fr))}
.xq{border:1.5px solid var(--line);border-radius:12px;background:#fff;overflow:hidden;cursor:zoom-in;display:flex;flex-direction:column}
.xq:hover{border-color:var(--chalk)}.xq .xi{height:calc(var(--ph) * .3);display:flex;align-items:center;justify-content:center;padding:.3em;border-bottom:1px solid #eef1f6}
.xq .xi img{max-width:100%;max-height:100%;object-fit:contain}.xq .xc{padding:.35em .5em .45em;font-size:.72em;line-height:1.4;display:flex;flex-direction:column;gap:.15em}
.xt{font-size:.85em;font-weight:800;border-radius:999px;padding:0 .5em;border:1px solid}.xk{color:#9a3412;border-color:#fdba74;background:#fff7ed}.xs{color:#166534;border-color:#86efac;background:#f0fdf4}.xx{color:#1e40af;border-color:#93c5fd;background:#eff6ff}
.xw{color:var(--ink2)}.xf{font-weight:700}.xr{color:#c2410c;font-weight:800}
@media (max-width:700px){.xqg.n3,.xqg.n4{grid-template-columns:repeat(2,minmax(0,1fr))}}
.body .shot{min-height:calc(var(--ph) * .16)}
.h3 .ltag{display:block;width:fit-content;font-size:.5em;line-height:1;letter-spacing:.08em;color:#fff;background:#0f766e;border-radius:999px;padding:.35em .9em;margin:0 0 .45em}
.xfull.nqfull{padding:.6%}.xfull.nqfull img{cursor:zoom-in;box-shadow:none;border:0}
.pg:not(.wide) .body>.shot,.pg:not(.wide) .body>div>.shot{flex:0 1 auto;min-height:3em}.pg:not(.wide) .shot>img{max-height:100%!important;min-height:0}html body .sl-open>.sl-r:has(.op-no[data-sec="六"]),html body .sl-head:has(>.op-no[data-sec="六"]){--uc:#7c3aed}html body .sl-open>.sl-r:has(.op-no[data-sec="六"])::before,html body .sl-head:has(>.op-no[data-sec="六"])::before{content:"05";font-weight:900;font-size:2.8em;line-height:1;opacity:.4}
.lm{font-family:"Times New Roman",Times,serif;font-style:italic}
.lnw{white-space:nowrap}
.lfr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;font-size:.8em;margin:0 .08em}
.lfr>span:first-child{border-bottom:1.5px solid currentColor;padding:0 .12em}.lfr>span:last-child{padding:0 .12em}
svg.lg{width:100%;height:auto;background:#fcfcfd;border:1px solid var(--line);border-radius:8px;max-height:calc(var(--ph) * .34)}
.lhint{margin:0;font-size:.8em;color:var(--ink2)}
.lgap{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.2fr);gap:.8em;align-items:start;width:100%}
.lgl{list-style:none;margin:0;padding:0;display:grid;gap:.28em}
.lgl button{width:100%;text-align:left;display:flex;gap:.5em;align-items:flex-start;border:1px solid var(--line);background:var(--paper);border-radius:10px;padding:.32em .55em;font:inherit;font-size:.8em;font-weight:700;line-height:1.35;color:var(--ink);cursor:pointer}
.lgl button i{flex:none;font-style:normal;width:1.5em;height:1.5em;border-radius:50%;background:var(--ink);color:var(--paper);display:flex;align-items:center;justify-content:center;font-size:.85em}
.lgl button.on{border:2px solid var(--accent);background:var(--accent-soft,#f6e3da)}.lgl button.on i{background:var(--accent)}
.lgd{display:grid;border:2px solid var(--accent);border-radius:14px;padding:.5em .7em;background:var(--paper)}
.lgdi{grid-area:1/1;visibility:hidden;display:flex;flex-direction:column;gap:.35em}.lgdi.on{visibility:visible}
.lgdi h4{margin:0;font-size:.95em;color:var(--accent)}.lgdi .lq{margin:0;font-size:.85em}.lgdi .lsm{margin:0;font-size:.76em;color:var(--ink2)}
.lgdi svg.lg{max-height:calc(var(--ph) * .3)}
.lul{margin:0;padding-left:1.2em;font-size:.86em}
.lrow{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1fr);gap:.8em;align-items:center;width:100%}
.lnote{font-size:.85em;color:var(--ink2)}
.lnear{width:100%;display:flex;flex-direction:column;gap:.4em}
.lsl{display:flex;align-items:center;gap:.6em;font-size:.95em}.lsl input{flex:1;accent-color:var(--accent);height:28px}
.lnt td,.lnt th{text-align:center}.lnt tr.cur td{background:#fff6df;font-weight:900}.lnt td.z{color:#1f7a4d;font-weight:900}
.lfb{border-radius:10px;font-size:.88em;font-weight:700}.lfb:not(:empty){padding:.45em .7em;background:#fbf1d6;color:#5c3d00}.lfb.ok{background:#e3f3ea;color:#14532d}
.lfrac{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1fr);gap:.8em;align-items:center;width:100%}
.lfrac p{margin:0 0 .4em;font-size:.92em}
.lrow2{display:flex;gap:.5em;align-items:center;flex-wrap:wrap}
.lrow2 input{width:3.6em;font:inherit;font-size:.95em;padding:.15em .3em;border:2px solid var(--line);border-radius:8px;text-align:center}
.lbtn{display:inline-flex;align-items:center;gap:.3em;border:2px solid var(--chalk);background:var(--chalk);color:#fff!important;font-weight:900;border-radius:10px;padding:.2em .7em;font-size:.88em;text-decoration:none;cursor:pointer;font-family:inherit;margin:.08em 0}
.lbtn.ghost{background:transparent;color:var(--chalk)!important}.lbtn.big{font-size:1.1em;padding:.45em 1.1em;border-radius:14px}
.tbl .lbtn{font-size:.8em;padding:.08em .5em}
.lend{display:grid;grid-template-columns:auto 1fr;gap:1.2em;align-items:center;width:100%}
.lqr{display:flex;flex-direction:column;align-items:center;gap:.2em;background:#fff;border:1px solid var(--line);border-radius:14px;padding:.6em}
.lqr svg{width:9em;height:9em}.lqr b{font-size:.9em;color:#1c2130}.lqr span{font-size:.72em;color:#838899}
.lendr{display:flex;flex-direction:column;align-items:flex-start;gap:.5em}.lurl{margin:0;font-family:var(--f-mono,monospace);font-size:.8em;color:var(--ink2)}
</style>`);
  const D=v=>{v=Math.round(v*100)/100;return(v<0?'−':'')+Math.abs(v);};
  const FRh=(n,d)=>`<span class="lfr"><span>${n}</span><span>${d}</span></span>`;
  const near=sl=>{const box=sl.closest('.lnear');if(!box)return;const x=+sl.value,R=NEAR(x),fb=box.querySelector('.lfb');box.querySelector('.lxv').textContent=ND(x);
    box.querySelector('tbody').innerHTML=R[0];fb.className='lfb'+(R[2]?' ok':'');fb.textContent=R[1];};
  document.addEventListener('input',e=>{const t=e.target;if(t&&t.matches&&t.matches('input[data-lnear]'))near(t);});
  document.addEventListener('click',e=>{
    const g=e.target.closest&&e.target.closest('button[data-lgap]');
    if(g){e.stopPropagation();const box=g.closest('.lgap'),k=g.dataset.lgap;box.querySelectorAll('[data-lgap]').forEach(x=>x.classList.toggle('on',x.dataset.lgap===k));return;}
    const f=e.target.closest&&e.target.closest('button[data-lfrac]');
    if(f){e.stopPropagation();const box=f.closest('.lfrac'),fb=box.querySelector('.lfb');const p=s=>{s=String(s).trim().replace('−','-');if(s.includes('/')){const[a,b]=s.split('/');return(+a)/(+b);}return parseFloat(s);};
      const r3=v=>Math.round(v*1000)/1000;const gx=p(box.querySelector('.lgx').value),gy=p(box.querySelector('.lgy').value);
      if(!isFinite(gx)||!isFinite(gy)){fb.className='lfb';fb.textContent='先填你讀到的 x、y（可以寫小數）。';return;}
      const ex=Math.abs(gx-4/3)<1e-6&&Math.abs(gy-5/3)<1e-6;fb.className='lfb'+(ex?' ok':'');
      fb.innerHTML=ex?`✔ 精確！你是算出來的吧：<span class="lnw">(${FRh(4,3)}, ${FRh(5,3)})</span>。`:`你讀到 (${gx}, ${gy})。精確值是 <span class="lnw">(${FRh(4,3)}, ${FRh(5,3)})</span> ≈ (1.33…, 1.66…)。<br>代回去：${gx} + ${gy} = ${r3(gx+gy)}${Math.abs(gx+gy-3)<1e-9?'':'（≠ 3）'}；2×${gx} − ${gy} = ${r3(2*gx-gy)}${Math.abs(2*gx-gy-1)<1e-9?'':'（≠ 1）'}。眼睛讀得出「大約」，讀不出「精確」。`;}
  },true);
}
