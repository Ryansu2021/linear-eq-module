import { React, useState, useEffect, Fragment, Board, Btn, Msg, EqT, Pt, Stage, Keypad, useStoreTick, getStore, resetStore, isDone, markDone, go, E, SITE, getGasUrl, GAS_URL_DEFAULT, flushOutbox, saveStore, Icon, IC, getTeacher, setTeacher, isOwnerTeacher, OWNER_G, gasOf, gFromUrl, teacherLink, pendingSend, pendingLocal, assignLocalToTeacher } from "./core.jsx";
import qrcode from "qrcode-generator";
import { PlotPractice, LinesPractice, NumPractice, TestPage, TESTS, ITEM_TOPIC } from "./engines.jsx";
import { Warmup, Intro, T1, T2, T3, T4 } from "./chess.jsx";
import { T5, T6, SolveDraw, ExtFrac, ExtStory } from "./lines.jsx";
import { ExamPage, FormativePage } from "./exam.jsx";
import { createRoot as cr } from "react-dom/client";

const iE = (a, b, c, show) => E(a, b, c, show);
const pin = (pts, lines = []) => <Board R={8} pts={pts} lines={lines} />;
const NUMS = {
  "t2/p1": { intro: "主題Ⅱ 練習 1", q: <>已知 (−4, 5) 在二元一次方程式 <i className="mf">ax</i> + 3<i className="mf">y</i> = 9 上，求 a。</>, fields: [{ k: "a", label: "a", ans: 1.5 }],
    hints: ["(−4, 5) 在線上，代表 x = −4、y = 5 是這個方程式的解。代進去看看。", "代入後得到 −4a + 15 = 9，再解這個一元一次方程式（答案可以是分數）。"], explain: "−4a + 15 = 9，−4a = −6，a = 3/2。點在線上，坐標代入就會成立。", board: pin([{ x: -4, y: 5, label: "(−4, 5)" }]) },
  "t2/p2": { intro: "主題Ⅱ 練習 2", q: <>已知二元一次方程式 2<i className="mf">x</i> − 5<i className="mf">y</i> = <i className="mf">b</i> 通過原點，求 b。</>, fields: [{ k: "b", label: "b", ans: 0 }],
    hints: ["原點的坐標是什麼？", "把 x = 0、y = 0 代入 2x − 5y。"], explain: "通過原點，所以 x = 0、y = 0 是解：2×0 − 5×0 = b，b = 0。", board: pin([{ x: 0, y: 0, kind: "ring", label: "原點" }]) },
  "t2/p3": { intro: "主題Ⅱ 練習 3", q: <>二元一次方程式 <EqT e={iE(1, -4, 9)} /> 與 x 軸交於 A 點，求 A 的坐標。</>, fields: [{ k: "x", label: "A 的 x", ans: 9 }, { k: "y", label: "A 的 y", ans: 0 }],
    hints: ["x 軸上的點，哪一個坐標一定是 0？", "x 軸上的點 y = 0。把 y = 0 代入 x − 4y = 9。"], explain: "x 軸上任一點的 y 坐標都是 0：x − 0 = 9，A(9, 0)。", board: <Board R={10} lines={[{ e: iE(0, 1, 0), color: "#1D4ED8", width: 6, op: .35 }]} /> },
  "t2/p4": { intro: "主題Ⅱ 練習 4", q: <>二元一次方程式 <EqT e={iE(-3, 1, -6, "y = 3x − 6")} /> 與 y 軸交於 B 點，求 B 的坐標。</>, fields: [{ k: "x", label: "B 的 x", ans: 0 }, { k: "y", label: "B 的 y", ans: -6 }],
    hints: ["y 軸上的點，哪一個坐標一定是 0？", "y 軸上的點 x = 0。把 x = 0 代入 y = 3x − 6。"], explain: "y 軸上任一點的 x 坐標都是 0：y = 3×0 − 6 = −6，B(0, −6)。", board: pin([], [{ e: iE(1, 0, 0), color: "#1D4ED8", width: 6, op: .35 }]) },
  "t2/p5": { intro: "主題Ⅱ 練習 5", q: <>已知 (a, 1)、(−3, b) 都在二元一次方程式 <EqT e={iE(2, 1, 4)} /> 的圖形上，求 a、b。</>, fields: [{ k: "a", label: "a", ans: 1.5 }, { k: "b", label: "b", ans: 10 }],
    hints: ["點在圖形上，坐標就是解。分別把 (a, 1) 和 (−3, b) 代入 2x + y = 4。", "2a + 1 = 4；2×(−3) + b = 4。各自解出來。"], explain: "2a + 1 = 4，a = 3/2；−6 + b = 4，b = 10。" },
  "t2/p6": { intro: "主題Ⅱ 練習 6", q: <>已知 (2, −1)、(3, 2) 都在二元一次方程式 <i className="mf">y</i> = <i className="mf">ax</i> + <i className="mf">b</i> 的圖形上，求 a、b，寫出這個方程式。</>, fields: [{ k: "a", label: "a", ans: 3 }, { k: "b", label: "b", ans: -7 }],
    hints: ["把兩個點分別代入 y = ax + b，會得到兩個方程式。", "代入 (2, −1) 得 −1 = 2a + b……①；代入 (3, 2) 得 2 = 3a + b……②。②減①消去 b。"], explain: "代入兩點：−1 = 2a + b……①、2 = 3a + b……②。②−① 得 a = 3，代回①得 b = −7，方程式是 y = 3x − 7。", board: pin([{ x: 2, y: -1, label: "(2, −1)" }, { x: 3, y: 2, label: "(3, 2)" }]) }
};
const hintHV = (e, x, y) => `你點的是 (${String(x).replace("-", "−")}, ${String(y).replace("-", "−")})，代入 ${e.show} 會成立嗎？這條線上每一點的 ${e.b === 0 ? "x" : "y"} 坐標都一樣，先算出 ${e.b === 0 ? "x" : "y"} = ?`;

export const ROUTES = [
  { id: "pre", grp: "課前", title: "前測", short: "前測", test: true },
  { id: "warmup", grp: "第 1–2 節", title: "暖身：坐標平面上的點", short: "暖身" },
  { id: "intro", grp: "第 1–2 節", title: "開場：攻擊路線會經過學校嗎？", short: "開場情境" },
  { id: "t1", grp: "第 1–2 節", title: "主題Ⅰ　哪些是解？（翻牌）", short: "主題Ⅰ" },
  { id: "t1/p1", grp: "第 1–2 節", title: "主題Ⅰ 練習 1　x − y = 0", short: "練習 1" },
  { id: "t1/p2", grp: "第 1–2 節", title: "主題Ⅰ 練習 2　x − 2y = 1", short: "練習 2" },
  { id: "t1/p3", grp: "第 1–2 節", title: "主題Ⅰ 練習 3　y = 3x − 2", short: "練習 3" },
  { id: "t2", grp: "第 1–2 節", title: "主題Ⅱ　圖形是一條直線", short: "主題Ⅱ" },
  ...[1, 2, 3, 4, 5, 6].map(i => ({ id: "t2/p" + i, grp: "第 1–2 節", title: "主題Ⅱ 練習 " + i, short: "練習 " + i })),
  { id: "post/a", grp: "第 1–2 節", title: "後測 A", short: "後測 A", test: true },
  { id: "t3", grp: "第 3 節", title: "主題Ⅲ　兩點決定一條直線", short: "主題Ⅲ" },
  { id: "t3/p1", grp: "第 3 節", title: "主題Ⅲ 練習 1　2x − y = 2", short: "練習 1" },
  { id: "t3/p2", grp: "第 3 節", title: "主題Ⅲ 練習 2　2x + 3y = 1", short: "練習 2" },
  { id: "post/b", grp: "第 3 節", title: "後測 B", short: "後測 B", test: true },
  { id: "t4", grp: "第 4 節", title: "主題Ⅳ　水平線與鉛垂線", short: "主題Ⅳ" },
  { id: "t4/p1", grp: "第 4 節", title: "主題Ⅳ 練習 1　x = 2", short: "練習 1" },
  { id: "t4/p2", grp: "第 4 節", title: "主題Ⅳ 練習 2　y = −3", short: "練習 2" },
  { id: "t4/p3", grp: "第 4 節", title: "主題Ⅳ 練習 3　2x + 3 = 0", short: "練習 3" },
  { id: "t4/p4", grp: "第 4 節", title: "主題Ⅳ 練習 4　2y − 1 = 3", short: "練習 4" },
  { id: "post/c", grp: "第 4 節", title: "後測 C", short: "後測 C", test: true },
  { id: "t5", grp: "第 5 節", title: "主題Ⅴ　畫出聯立方程式的圖形", short: "主題Ⅴ" },
  { id: "t6", grp: "第 6 節", title: "主題Ⅵ　交點就是聯立方程式的解", short: "主題Ⅵ" },
  { id: "t6/ex", grp: "第 6 節", title: "主題Ⅵ 範例　x + 2y = 1、x − 2y = 5", short: "範例" },
  { id: "t6/p1", grp: "第 6 節", title: "主題Ⅵ 練習 1　3x = 6、x − 2y = 4", short: "練習 1" },
  { id: "t6/p2", grp: "第 6 節", title: "主題Ⅵ 練習 2　y = −1、x + 2y = −3", short: "練習 2" },
  { id: "t6/p3", grp: "第 6 節", title: "主題Ⅵ 練習 3　2x − y = −1、x + 2y = −3", short: "練習 3" },
  { id: "post/d", grp: "第 6 節", title: "後測 D", short: "後測 D", test: true },
  { id: "ext/frac", grp: "延伸", title: "延伸　交點是分數的時候", short: "分數交點" },
  { id: "ext/story", grp: "延伸", title: "延伸　情境：會合點", short: "會合點" },
  { id: "report", grp: "總結", title: "我的前後測對照", short: "前後測對照" }
];
const nextOf = id => { const i = ROUTES.findIndex(r => r.id === id); return ROUTES[i + 1] ? ROUTES[i + 1].id : null; };

function page(id) {
  const n = nextOf(id);
  switch (id) {
    case "pre": case "post/a": case "post/b": case "post/c": case "post/d": return <TestPage key={id} tid={id} next={n} />;
    case "warmup": return <Warmup next={n} />;
    case "intro": return <Intro next={n} />;
    case "t1": return <T1 next={n} />;
    case "t1/p1": return <PlotPractice key={id} id={id} eq={iE(1, -1, 0)} intro="主題Ⅰ 練習 1" next={n} />;
    case "t1/p2": return <PlotPractice key={id} id={id} eq={iE(1, -2, 1)} intro="主題Ⅰ 練習 2" next={n} />;
    case "t1/p3": return <PlotPractice key={id} id={id} eq={iE(-3, 1, -2, "y = 3x − 2")} intro="主題Ⅰ 練習 3" next={n} />;
    case "t2": return <T2 next={n} />;
    case "t3": return <T3 next={n} />;
    case "t3/p1": return <LinesPractice key={id} id={id} eqs={[iE(2, -1, 2)]} intro="主題Ⅲ 練習 1" next={n} />;
    case "t3/p2": return <LinesPractice key={id} id={id} eqs={[iE(2, 3, 1)]} intro="主題Ⅲ 練習 2" next={n} />;
    case "t4": return <T4 next={n} />;
    case "t4/p1": return <LinesPractice key={id} id={id} eqs={[iE(1, 0, 2, "x = 2")]} intro="主題Ⅳ 練習 1" hint={hintHV} next={n} />;
    case "t4/p2": return <LinesPractice key={id} id={id} eqs={[iE(0, 1, -3, "y = −3")]} intro="主題Ⅳ 練習 2" hint={hintHV} next={n} />;
    case "t4/p3": return <LinesPractice key={id} id={id} eqs={[iE(2, 0, -3, "2x + 3 = 0")]} intro="主題Ⅳ 練習 3" hint={hintHV} needHalf next={n} />;
    case "t4/p4": return <LinesPractice key={id} id={id} eqs={[iE(0, 2, 4, "2y − 1 = 3")]} intro="主題Ⅳ 練習 4" hint={hintHV} next={n} />;
    case "t5": return <T5 next={n} />;
    case "t6": return <T6 next={n} />;
    case "t6/ex": return <SolveDraw key={id} id={id} eqs={[iE(1, 2, 1), iE(1, -2, 5)]} title="主題Ⅵ 範例" next={n} nextLabel="練習" />;
    case "t6/p1": return <SolveDraw key={id} id={id} eqs={[iE(3, 0, 6, "3x = 6"), iE(1, -2, 4)]} title="主題Ⅵ 練習 1" next={n} />;
    case "t6/p2": return <SolveDraw key={id} id={id} eqs={[iE(0, 1, -1, "y = −1"), iE(1, 2, -3)]} title="主題Ⅵ 練習 2" next={n} />;
    case "t6/p3": return <SolveDraw key={id} id={id} eqs={[iE(2, -1, -1), iE(1, 2, -3)]} title="主題Ⅵ 練習 3" next={n} nextLabel="後測 D" />;
    case "ext/frac": return <ExtFrac next={n} />;
    case "ext/story": return <ExtStory next={n} />;
    case "report": return <Report />;
    case "teacher": return <Teacher />;
    case "setup": return <Setup />;
    case "links": return <Links />;
    case "exam": return <ExamPage />;
    case "formative": return <FormativePage url={FORMATIVE_URL} />;
    default:
      if (NUMS[id]) return <NumPractice key={id} id={id} {...NUMS[id]} next={n} />;
      return <CourseMap />;
  }
}

// ---------------- 課程地圖（關卡地圖） ----------------
const WORLD = { "課前": "起點", "第 1–2 節": "解與直線", "第 3 節": "兩點畫直線", "第 4 節": "水平線與鉛垂線", "第 5 節": "畫出聯立方程式", "第 6 節": "交點就是解", "延伸": "挑戰關", "總結": "終點" };
const kindOf = r => r.test ? "test" : r.id === "report" ? "goal" : /\/(p\d|ex)$/.test(r.id) ? "small" : "big";
const faceOf = r => {
  if (r.test) return r.id === "pre" ? "前" : r.short.slice(-1);
  if (r.id === "report") return "🏆";
  if (r.id === "t6/ex") return "例";
  const m = r.short.match(/[ⅠⅡⅢⅣⅤⅥ]|\d/); if (m) return m[0];
  return r.short[0];
};
const labelOf = r => kindOf(r) === "small" ? "" : r.short;
const TOPIC_NAME = { t1: "哪些是解", t2: "圖形是直線", t3: "兩點畫直線", t4: "水平與鉛垂線", t5: "畫聯立圖形", t6: "交點就是解" };

// 支線：從後測站岔出去，不計進度
const FORMATIVE_URL = "https://ryansu2021.github.io/formative-check/route-a.html?role=teacher&unit=%E4%B8%83%E4%B8%8B2-2";
// 形成性評量支線：只在蘇老師自己的版本（或沒有老師連結時）顯示；研習教師的專用連結不顯示
const SHOW_FORM = !getTeacher() || isOwnerTeacher();
const BRANCH = { ...(SHOW_FORM ? { "post/b": { face: "形", label: "形成性評量", sub: "", href: "#/formative", col: "#0F766E" } } : {}),
  "post/d": { face: "考", label: "對應考題", sub: "會考・學力檢測", href: "#/exam", col: "#7C3AED" } };
const BR_PAGE = { exam: { at: "post/d", title: "支線　對應考題：會考・學力檢測・類篩選", col: "#7C3AED" }, formative: { at: "post/b", title: "支線　形成性評量", col: "#0F766E" } };
// 補強標示：這個版本相對於文本補上的地方（方面｜做法）
const BADGE = {
  warmup: { k: "先備", a: "新增", t: "文本預設學生已經會描點；這裡先描 4 點、讀 3 點，確認描點能力。" },
  t2: { k: "微調", a: "新增・補充", t: "新增「係數不是點」：2x + 3y = 6 會經過 (2, 3) 嗎？先猜、再代入、再畫圖。補充「半格」：整數格子之外的點也放得上去，看到直線是連續的。" },
  t5: { k: "微調", a: "修正", t: "文本說兩條線的解「往 (2, 1) 靠近」，說不清楚在看什麼；改成看同一個 x 上兩點的「相差」變成 0。" },
  t6: { k: "微調", a: "補充", t: "文本的交點都是整數，也只驗證「交點是解」；補上分數交點 (4/3, 4/3)，並問「反過來，解一定是交點嗎？」" },
  "ext/frac": { k: "微調", a: "新增", t: "新的一關：交點是分數時，目測、拖動、代數三種結果對照，體會為什麼要用代數算。" },
  "ext/story": { k: "微調", a: "新增", t: "新的一關：開場的攻擊路線情境放回聯立，兩支小隊在交點會合。" },
  pre: { k: "評量", a: "補充・修正", t: "補充：線上作答，交卷自動傳給老師。修正：文本前測的錯字「x −+ 5y = b」改為「x + 5y = b」。" },
  "post/a": { k: "評量", a: "修正", t: "第 5 題換數字，不和前測第 8 題重複，避免學生只是記住答案。" },
  report: { k: "評量", a: "新增", t: "學生看到自己每題的前後測對錯，錯的題目直接連回對應的學習單元複習。" },
  "br:post/b": { k: "評量", a: "新增", t: "課堂形成性評量：老師開場出題，學生用課堂代碼加入。" },
  "br:post/d": { k: "評量", a: "新增", t: "對應會考、學力檢測原題，加上 2 題自行設計的類篩選試題。" }
};
const badgeOn = () => { try { return localStorage.getItem("lem-badges") !== "0"; } catch (e) { return true; } };
const bw = b => 20 + b.k.length * 12.5 + 6 + b.a.length * 11.5;
const GCOL = { "課前": "#475569", "第 1–2 節": "#2F7D6D", "第 3 節": "#1D4ED8", "第 4 節": "#B45309", "第 5 節": "#7C3AED", "第 6 節": "#C2410C", "延伸": "#0E7490", "總結": "#A16207" };
function useSize(ref) {
  const [w, setW] = useState([0, 0]);
  useEffect(() => { const el = ref.current; if (!el) return; const f = () => setW([el.clientWidth, el.clientHeight]); f();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(f) : null; ro ? ro.observe(el) : window.addEventListener("resize", f);
    return () => ro ? ro.disconnect() : window.removeEventListener("resize", f); }, []);
  return w;
}
function RaceTrack({ cur, br, badges }) {
  const box = React.useRef(null), carRef = React.useRef(null);
  const [tip, setTip] = useState(null);
  const [BW, BH] = useSize(box);
  const n = ROUTES.length;
  // 依畫面大小挑選每列關卡數，讓整條賽道剛好放進一個畫面（不捲動）
  const RH = 176, R = RH / 2, PX = R + 30, TOP = 82, MINDX = 96;
  // 最後一列若有支線，底部多留空間給支線站
  const lastRowHasBr = C0 => Object.keys(BRANCH).some(id => Math.floor(ROUTES.findIndex(r => r.id === id) / C0) === Math.ceil(n / C0) - 1);
  const botOf = C0 => lastRowHasBr(C0) ? (badges ? 152 : 128) : 76;
  let best = { s: 0, C: 4 };
  if (BW && BH) for (let c = 3; c <= 12; c++) {
    const rws = Math.ceil(n / c), h = TOP + (rws - 1) * RH + botOf(c), wmin = 2 * PX + (c - 1) * MINDX;
    const sc = Math.min(BH / h, BW / wmin, 1.25);
    if (sc > best.s + 1e-6) best = { s: sc, C: c };
  }
  const C = best.C, SC = best.s || 1;
  const rows = Math.ceil(n / C);
  const H = TOP + (rows - 1) * RH + botOf(C);
  const W = BW ? Math.max(2 * PX + (C - 1) * MINDX, BW / SC) : 0;
  const dx = W ? Math.min(170, (W - 2 * PX) / (C - 1)) : 0;
  const ox = W ? (W - 2 * PX - (C - 1) * dx) / 2 : 0;
  const pos = i => { const r = Math.floor(i / C), c = i % C, cc = r % 2 ? C - 1 - c : c; return { x: ox + PX + cc * dx, y: TOP + r * RH, r }; };
  // 路線分段：每段 = 從第 i 關到第 i+1 關（同列直線，換列用半圓）
  const segs = [];
  for (let i = 0; i < n - 1; i++) {
    const p = pos(i), q = pos(i + 1);
    if (p.r === q.r) segs.push({ i, d: `M${p.x},${p.y}L${q.x},${q.y}`, len: Math.abs(q.x - p.x), kind: "L", p, q });
    else { const right = p.r % 2 === 0; segs.push({ i, d: `M${p.x},${p.y}A${R},${R} 0 0 ${right ? 1 : 0} ${q.x},${q.y}`, len: Math.PI * R, kind: "A", p, q, right }); }
  }
  const p0 = pos(0), pn = pos(n - 1), lastRight = (rows - 1) % 2 === 0;
  const startX = p0.x - Math.min(48, PX - 26), endX = lastRight ? pn.x + Math.min(48, PX - 26) : pn.x - Math.min(48, PX - 26);
  const ci = cur ? ROUTES.findIndex(r => r.id === cur.id) : n - 1;
  // 依「沿路距離」算出車子位置與方向
  const at = (t) => {
    if (t <= 0) { const k = (t + 1); return { x: startX + (p0.x - startX) * k, y: p0.y, a: 0 }; }
    const s = segs[Math.min(Math.floor(t), segs.length - 1)], f = t - Math.floor(t);
    if (!s) return { x: pn.x, y: pn.y, a: 0 };
    if (s.kind === "L") return { x: s.p.x + (s.q.x - s.p.x) * f, y: s.p.y, a: s.q.x > s.p.x ? 0 : 180 };
    const cx = s.p.x, cy = s.p.y + R, ang = -Math.PI / 2 + Math.PI * f;
    return s.right ? { x: cx + R * Math.cos(ang), y: cy + R * Math.sin(ang), a: 90 * f * 2 } : { x: cx - R * Math.cos(ang), y: cy + R * Math.sin(ang), a: 180 + (-90 * f * 2) };
  };
  const target = br ? ci : cur ? Math.max(-0.35, ci - 0.38) : n - 1;
  useEffect(() => {
    if (!W || !carRef.current) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = -1, dur = reduce ? 0 : Math.min(1500, 400 + 45 * (target + 1));
    let raf, t0;
    const place = t => { const q = at(t), flip = Math.cos(q.a * Math.PI / 180) < -0.01;
      carRef.current.setAttribute("transform", `translate(${q.x},${q.y - 6}) rotate(${flip ? q.a - 180 : q.a}) scale(${flip ? -1.7 : 1.7},1.7)`); };
    const step = ts => { if (!t0) t0 = ts; const k = dur ? Math.min(1, (ts - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 3);
      place(from + (target - from) * e); if (k < 1) raf = requestAnimationFrame(step); else if (br) { t0 = 0; raf = requestAnimationFrame(spur); } };
    // 停在支線：主線開到岔出的站，再沿支線開到支線站
    const sp = br && box.current ? box.current.querySelector(`path[data-br="${br}"]`) : null, L = sp ? sp.getTotalLength() : 0;
    const stop = Math.max(0, L - 52);   // 停在支線站前約 52px，不蓋住站名
    const spur = ts => { if (!sp) return; if (!t0) t0 = ts; const k = reduce ? 1 : Math.min(1, (ts - t0) / 700), e = 1 - Math.pow(1 - k, 3), l = Math.max(1, stop * (0.1 + 0.9 * e));
      const a = sp.getPointAtLength(l), b = sp.getPointAtLength(Math.max(0, l - 2)), ang = Math.atan2(a.y - b.y, a.x - b.x) * 180 / Math.PI, flip = Math.cos(ang * Math.PI / 180) < -0.01;
      const sc = 1.7 - 0.72 * e;   // 開進支線時車子稍微縮小，停在支線站前面
      carRef.current.setAttribute("transform", `translate(${a.x},${a.y - 4}) rotate(${flip ? ang - 180 : ang}) scale(${flip ? -sc : sc},${sc})`);
      if (k < 1) raf = requestAnimationFrame(spur); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [W, H, C, target, br]);
  // 支線：從後測站後方岔出，往下彎到支線站
  const brs = ROUTES.map((r, i) => { const b = BRANCH[r.id]; if (!b || !W) return null; const p = pos(i), q = pos(Math.min(i + 1, n - 1));
    let dir = q.r === p.r ? Math.sign(q.x - p.x) || 1 : (p.r % 2 ? -1 : 1); const need = dx * 0.3 + 46 + Math.max(76, dx * 0.7) + 150; if ((dir > 0 ? W - p.x : p.x) < need) dir = -dir; const sx = p.x + dir * dx * 0.3, ey = p.y + 92, bx = sx + dir * 46, ex = bx + dir * Math.max(76, dx * 0.7);
    return { id: r.id, b, p, dir, sx, ex, ey, d: `M${sx - dir * 26},${p.y}L${sx},${p.y}C${sx + dir * 28},${p.y} ${bx - dir * 20},${ey} ${bx},${ey}L${ex},${ey}` }; }).filter(Boolean);
  const firstOf = {}; ROUTES.forEach((r, i) => { if (firstOf[r.grp] === undefined) firstOf[r.grp] = i; });
  return <div className="race card" ref={box}>
    {W > 0 && <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="課程賽道地圖">
      {/* 支線路面（畫在主線下面，岔口自然接上） */}
      {brs.map(g => <g key={"bw-" + g.id} className="spurg"><path d={g.d} className="spur-base" /><path d={g.d} className="spur" style={{ stroke: g.b.col }} /><path d={g.d} className="spur-lane" data-br={g.id} />
</g>)}
      {/* 路面：底層深灰＋各節顏色 */}
      <path d={`M${startX},${p0.y}L${p0.x},${p0.y}` + segs.map(s => s.d.replace(/^M[^LA]+/, "")).join("") + (lastRight ? `L${endX},${pn.y}` : `L${endX},${pn.y}`)} className="road-base" />
      <path d={`M${startX},${p0.y}L${p0.x},${p0.y}`} className="road" style={{ stroke: GCOL[ROUTES[0].grp] }} />
      {segs.map(s => <path key={s.i} d={s.d} className={"road" + (isDone(ROUTES[s.i + 1].id) ? " done" : "")} style={{ stroke: GCOL[ROUTES[s.i + 1].grp] }} />)}
      <path d={`M${pn.x},${pn.y}L${endX},${pn.y}`} className="road" style={{ stroke: GCOL[ROUTES[n - 1].grp] }} />
      <path d={`M${startX},${p0.y}L${p0.x},${p0.y}` + segs.map(s => s.d.replace(/^M[^LA]+/, "")).join("") + `L${endX},${pn.y}`} className="lane" />
      {/* 起點、終點旗 */}
      <Flag x={startX} y={p0.y} label="START" />
      <Flag x={endX} y={pn.y} label="FINISH" />
      {/* 各節起點的小牌子 */}
      {Object.keys(firstOf).filter(g => g !== "課前" && g !== "總結").map(g => { const p = pos(firstOf[g]); return <g key={g} transform={`translate(${p.x},${p.y - 40})`}>
        <rect x={-34} y={-11} width={68} height={20} rx={6} fill={GCOL[g]} /><text className="chipt" textAnchor="middle" y={4}>{g.replace(/ /g, "")}</text></g>; })}
      {/* 關卡 */}
      {ROUTES.map((r, i) => { const p = pos(i), k = kindOf(r), dn = isDone(r.id), on = !br && cur && cur.id === r.id, col = GCOL[r.grp];
        const big = k !== "small", rr = big ? 21 : 15, lab = labelOf(r);
        return <a key={r.id} href={"#/" + r.id} className={"rn" + (on ? " on" : "")}>
          <title>{r.title}{dn ? "（已完成）" : ""}</title>
          <circle cx={p.x} cy={p.y} r={Math.max(rr + 8, 26)} className="hit" />
          {on && <circle cx={p.x} cy={p.y} r={rr + 8} className="halo" style={{ stroke: col }} />}
          {k === "test"
            ? <rect x={p.x - rr * .85} y={p.y - rr * .85} width={rr * 1.7} height={rr * 1.7} rx={5} transform={`rotate(45 ${p.x} ${p.y})`} fill={dn ? col : "#fff"} stroke={col} strokeWidth={4} />
            : <circle cx={p.x} cy={p.y} r={rr} fill={dn ? col : "#fff"} stroke={col} strokeWidth={big ? 5 : 4} />}
          <text x={p.x} y={p.y + (big ? 7 : 5)} textAnchor="middle" className={"nt" + (big ? " big" : "")} fill={dn ? "#fff" : col}>{dn && k !== "goal" ? "✓" : faceOf(r)}</text>
          {lab && <text x={p.x} y={p.y + rr + 18} textAnchor="middle" className="nlab">{lab}</text>}
          {TOPIC_NAME[r.id] && <text x={p.x} y={p.y + rr + 35} textAnchor="middle" className="nlab2" fill={col}>{TOPIC_NAME[r.id]}</text>}
        </a>; })}
      {/* 支線的站 */}
      {brs.map(g => <a key={"bs-" + g.id} href={g.b.href} className="rn br">
          <title>{g.b.label}（支線，不計進度）</title>
          <circle cx={g.ex} cy={g.ey} r={28} className="hit" />
          {br === g.id && <circle cx={g.ex} cy={g.ey} r={25} className="halo" style={{ stroke: g.b.col }} />}
          <circle cx={g.ex} cy={g.ey} r={17} fill="#fff" stroke={g.b.col} strokeWidth={4.5} />
          <text x={g.ex} y={g.ey + 6} textAnchor="middle" className="nt" fill={g.b.col}>{g.b.face}</text>
          {(() => { const side = (g.dir > 0 ? W - g.ex : g.ex) > 140, lx = side ? g.ex + g.dir * 24 : g.ex, ly = side ? g.ey - 2 : g.ey + 36, ta = side ? (g.dir > 0 ? "start" : "end") : "middle";
            return <><text x={lx} y={ly} textAnchor={ta} className="nlab">支線｜{g.b.label}</text>{g.b.sub && <text x={lx} y={ly + 16} textAnchor={ta} className="nlab2" fill={g.b.col}>{g.b.sub}</text>}</>; })()}
        </a>)}
      {/* 補強標示徽章（點了看說明） */}
      {badges && ROUTES.map((r, i) => { const b = BADGE[r.id]; if (!b) return null; const p = pos(i), big = kindOf(r) !== "small";
        const rr = big ? 21 : 15, x0 = p.x - bw(b) / 2, y0 = p.y + rr + (TOPIC_NAME[r.id] ? 42 : labelOf(r) ? 25 : 8);
        return <Badge key={"bd" + r.id} b={b} x={x0} y={y0} on={tip && tip.id === r.id} onPick={() => setTip(tip && tip.id === r.id ? null : { id: r.id, b, name: r.title.split("　")[0] })} />; })}
      {badges && brs.map(g => { const b = BADGE["br:" + g.id]; if (!b) return null; const id = "br:" + g.id;
        return <Badge key={"bd" + id} b={b} x={g.ex - bw(b) / 2} y={g.ey + 24} on={tip && tip.id === id} onPick={() => setTip(tip && tip.id === id ? null : { id, b, name: "支線　" + g.b.label })} />; })}
      {/* 小汽車 */}
      <g ref={carRef} className="car" transform={`translate(${startX},${p0.y})`} aria-hidden="true">
        <g transform="translate(-22,-27)">
          <rect x="3" y="11" width="40" height="13" rx="5" fill="#E11D48" />
          <path d="M11 11 L16 3 H30 L36 11 Z" fill="#E11D48" />
          <path d="M17 5 H23 V11 H13 Z M25 5 H29 L33 11 H25 Z" fill="#DBEAFE" />
          <rect x="38" y="14" width="5" height="4" rx="1" fill="#FDE68A" />
          <rect x="19" y="14" width="8" height="7" rx="1.5" fill="#fff" opacity=".85" />
          <circle cx="12" cy="25" r="5" fill="#111" /><circle cx="12" cy="25" r="2" fill="#CBD5E1" />
          <circle cx="34" cy="25" r="5" fill="#111" /><circle cx="34" cy="25" r="2" fill="#CBD5E1" />
        </g>
      </g>
    </svg>}
    {tip && <div className="btip" role="dialog" aria-label="補強說明">
      <div className="btip-h"><span className="bdg">{tip.b.k}｜{tip.b.a}</span><b>{tip.name}</b><button className="btip-x" onClick={() => setTip(null)} aria-label="關閉">×</button></div>
      <p>{tip.b.t}</p></div>}
  </div>;
}
function Badge({ b, x, y, on, onPick }) {
  const w = bw(b);
  return <g className={"badge" + (on ? " on" : "")} transform={`translate(${x},${y})`} onClick={e => { e.preventDefault(); e.stopPropagation(); onPick(); }} role="button" aria-label={`補強標示：${b.k}${b.a}`}>
    <rect x={-4} y={-6} width={w + 8} height={32} fill="transparent" />
    <rect width={w} height={19} rx={9.5} className="bd-bg" />
    <text x={10} y={14} className="bd-k">{b.k}</text>
    <text x={10 + b.k.length * 12.5 + 6} y={14} className="bd-a">{b.a}</text>
  </g>;
}
function Flag({ x, y, label }) {
  const sq = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if ((r + c) % 2 === 0) sq.push(<rect key={r + "-" + c} x={c * 6} y={r * 6} width={6} height={6} fill="#111" />);
  return <g transform={`translate(${x},${y})`}>
    <rect x={-3} y={-14} width={6} height={28} fill="#fff" stroke="#111" strokeWidth={1.5} />
    <g transform="translate(-3,-56)"><rect x={0} y={0} width={3} height={42} fill="#334155" /><g transform="translate(3,2)"><rect width={24} height={18} fill="#fff" stroke="#111" strokeWidth={1} />{sq}</g></g>
    <text x={0} y={-62} textAnchor="middle" className="flagt">{label}</text>
  </g>;
}
function CourseMap() {
  useStoreTick();
  useEffect(() => { document.body.classList.add("map-mode"); return () => document.body.classList.remove("map-mode"); }, []);
  const S = getStore();
  const groups = [...new Set(ROUTES.map(r => r.grp))];
  // 目前位置：記住學生最後進入的關卡；那一關做完了，就往後找下一個還沒完成的關
  const brLast = BR_PAGE[S.last] ? S.last : null;  // 最後停在支線
  const li = S.last ? ROUTES.findIndex(r => r.id === (brLast ? BR_PAGE[brLast].at : S.last)) : -1;
  const cur = li >= 0 ? (isDone(ROUTES[li].id) ? (ROUTES.slice(li + 1).find(r => !isDone(r.id)) || ROUTES.find(r => !isDone(r.id))) : ROUTES[li]) : ROUTES.find(r => !isDone(r.id));
  const doneN = ROUTES.filter(r => isDone(r.id)).length, all = ROUTES.length;
  const [bOn, setBOn] = useState(badgeOn);
  const T = getTeacher();
  const toggleB = () => { const v = !bOn; setBOn(v); try { localStorage.setItem("lem-badges", v ? "1" : "0"); } catch (e) {} };
  return <div className="mapwrap">
    <div className="card hero2">
      <div className="hero-l">
        <h1>二元一次聯立方程式的幾何意義</h1>
        <div className="hero-meta">{S.student ? <span className="pill">{S.student.cls} 班 {S.student.seat} 號 {S.student.name}</span> : <span className="pill">七年級補強</span>}
          <span className="stars">★ {doneN} / {all} 關</span></div>
        <div className="xp"><span style={{ width: (100 * doneN / all) + "%" }} /></div>
      </div>
      <div className="secs">{groups.map(g => { const rs = ROUTES.filter(r => r.grp === g), d = rs.filter(r => isDone(r.id)).length;
        return <a key={g} href={"#/" + rs[0].id} className={"sec" + (d === rs.length ? " full" : "")} style={{ "--c": GCOL[g] }}><i />{g === "課前" ? "前測" : g === "總結" ? "終點" : g.replace(/ /g, "")}{WORLD[g] === "起點" || WORLD[g] === "終點" ? "" : " " + WORLD[g]}<b>{d === rs.length ? "✓" : `${d}/${rs.length}`}</b></a>; })}</div>
      <div className="hero-r">
        {cur ? <Btn onClick={() => go("#/" + cur.id)}>▶ {isDone("pre") ? "繼續" : "先做前測"}{isDone("pre") ? "：" + cur.title.split("　")[0] : ""}</Btn> : <span className="clear">🎉 全部破關！</span>}
        {T ? <div className="sendto small">📮 成績傳給：<b>{T.n || "老師"}</b></div>
          : <div className="sendwarn small">⚠ 沒有老師的專用連結：成績只存在這台裝置。請用老師給的連結開啟。</div>}
        {pendingSend().length > 0 && <div className="sendwarn small">⚠ 還有 {pendingSend().length} 筆結果沒傳出去 <button className="link" onClick={() => flushOutbox()}>再傳一次</button></div>}
        {T && pendingLocal().length > 0 && <div className="sendwarn small">這台裝置有 {pendingLocal().length} 筆在連上老師前完成的結果 <button className="link" onClick={() => { if (confirm(`要把這 ${pendingLocal().length} 筆結果傳給「${T.n || "老師"}」嗎？\n（如果不是你自己的作答，請按取消）`)) assignLocalToTeacher(); }}>傳給{T.n || "老師"}</button></div>}
        <div className="hero-links"><a href="#/report">前後測對照</a>
          <details className="admin"><summary>⚙ 老師／換人</summary><div className="admin-in">
            <a href="#/teacher">教師看板</a><a href="#/setup">教師設定（產生專用連結）</a><a href="#/links">連結對照表</a>
            <button className="link" onClick={toggleB}>{bOn ? "隱藏補強標示" : "顯示補強標示"}</button>
            <button className="link" onClick={() => { if (confirm("要換另一位同學使用這台裝置嗎？\n會清除作答進度和班級座號（已傳給老師的不受影響）。")) { resetStore(false); location.hash = "#/pre"; location.reload(); } }}>換一位同學</button>
            <button className="link" onClick={() => { if (confirm("要清除這台裝置上的所有進度與前後測紀錄嗎？（已傳給老師的不受影響）")) { resetStore(); location.hash = "#/"; } }}>清除進度</button>
          </div></details></div>
      </div>
    </div>
    {bOn && <div className="blegend"><span className="bdg">先備　微調　評量</span>黃色標示＝這個版本相對於文本補上的地方：<b>新增</b> 文本沒有／<b>補充</b> 文本有，再加一段／<b>修正</b> 文本有，但改過。點標示看說明。◆ 前測、後測都線上作答，自動傳給老師。</div>}
    <RaceTrack cur={brLast ? ROUTES[li] : cur} br={brLast ? BR_PAGE[brLast].at : null} badges={bOn} />
  </div>;
}

// ---------------- 前後測對照 ----------------
const POST_OF = { i1: "post/a", i5: "post/a", i6: "post/a", i7: "post/a", i8: "post/a", i2: "post/b", i3: "post/c", i4: "post/d" };
// 「在哪裡複習」連回該題對應的學習單元（不是後測）
const REVIEW_OF = { i1: ["t1", "t2"], i2: ["t3"], i3: ["t4"], i4: ["t5", "t6"], i5: ["t2/p1"], i6: ["t2/p2"], i7: ["t2/p5"], i8: ["t6"] };
const reviewName = id => { const r = ROUTES.find(x => x.id === id); return r.title.split("　")[0]; };
function Report() {
  useStoreTick();
  useEffect(() => { markDone("report"); }, []);   // 看到對照表＝完成最後一關
  const S = getStore(); const pre = S.tests.pre;
  const ids = Object.keys(ITEM_TOPIC);
  const mark = v => v === undefined ? <span className="sub">未做</span> : v ? "✓ 對" : "✗ 錯";
  const preN = pre ? ids.filter(i => pre.items[i]).length : null;
  const postVals = ids.map(i => S.tests[POST_OF[i]] && S.tests[POST_OF[i]].items[i]);
  const postN = postVals.filter(v => v === 1).length, postDone = postVals.filter(v => v !== undefined).length;
  return <div className="card narrow">
    <h2>我的前後測對照</h2>
    <p className="lead">前測 {preN === null ? "未做" : `${preN} / 8`}　→　後測 {postDone ? `${postN} / ${postDone}` : "未做"}{postDone < 8 && postDone > 0 && <span className="sub">（還有 {8 - postDone} 題後測沒做）</span>}</p>
    <table className="cmp"><thead><tr><th>題目</th><th>前測</th><th>後測</th><th>在哪裡複習</th></tr></thead><tbody>
      {ids.map((i, k) => <tr key={i} className={pre && pre.items[i] === 0 && postVals[k] === 1 ? "up" : ""}><td>{ITEM_TOPIC[i]}</td><td>{mark(pre && pre.items[i])}</td><td><b>{mark(postVals[k])}</b></td><td>{REVIEW_OF[i].map((id, n) => <React.Fragment key={id}>{n > 0 && "、"}<a href={"#/" + id}>{reviewName(id)}</a></React.Fragment>)}</td></tr>)}
    </tbody></table>
    <p className="sub">綠底：前測錯、後測對，進步了！</p>
    <div className="finish"><span className="win-flag" aria-hidden="true" /><b>完賽！</b>{ROUTES.filter(r => isDone(r.id)).length >= ROUTES.length ? `${ROUTES.length} 關全部完成，恭喜你跑完整條賽道！` : `已完成 ${ROUTES.filter(r => isDone(r.id)).length} / ${ROUTES.length} 關，還沒完成的關卡可以從賽道地圖回去補。`}</div>
  </div>;
}

// ---------------- 教師看板 ----------------
const demoRows = () => {
  const rows = []; const rnd = (p) => Math.random() < p ? 1 : 0;
  for (let s = 1; s <= 24; s++) {
    const base = Math.random();
    const pre = {}; ["i1", "i2", "i3", "i4", "i5", "i6", "i7", "i8"].forEach(i => pre[i] = rnd(base * .6));
    rows.push({ ts: "2026-12-01T08:00:00", cls: "701", seat: String(s), name: "", test: "pre", items: pre });
    const tests = { "post/a": ["i1", "i5", "i6", "i7", "i8"], "post/b": ["i2"], "post/c": ["i3"], "post/d": ["i4"] };
    Object.entries(tests).forEach(([t, ids], k) => { if (s % 7 === 0 && k > 1) return; const it = {}; ids.forEach(i => it[i] = rnd(.45 + base * .5)); rows.push({ ts: "2026-12-0" + (k + 2) + "T09:" + String(s).padStart(2, "0") + ":00", cls: "701", seat: String(s), name: "", test: t, items: it }); });
  }
  return rows;
};
const TEACHER_URL = "https://script.google.com/macros/s/AKfycbzTl5UzqsBGo24NN8PW_y8PySSU_XoGNatjTRDN4dJxJlJOy98c2UODnI2XO-vHWeP_3w/exec";
function Teacher() {
  if (location.search.includes("demo")) return <TeacherDemo />;
  const T = getTeacher();
  if (T && T.g === OWNER_G) return <div className="card narrow">
    <h2>教師看板</h2>
    <p className="lead">課程擁有者用 Google 帳號直接進入；其他老師輸入「訪客密碼」也能查看。</p>
    <div className="row wrap"><a className="btn btn-main" href={TEACHER_URL} target="_blank" rel="noopener">課程擁有者：用 Google 帳號開啟 →</a>
      <a className="btn btn-ghost" href={GAS_URL_DEFAULT} target="_blank" rel="noopener">輸入訪客密碼開啟 →</a></div>
    <p className="sub">若用 Google 帳號開啟時顯示「無法開啟檔案」，通常是瀏覽器同時登入了多個 Google 帳號：請改用無痕視窗只登入教師帳號。</p>
    <p className="sub">想先看看看板長什麼樣子：<a href="?demo=1#/teacher">範例資料</a></p>
  </div>;
  if (T) return <div className="card narrow">
    <h2>教師看板</h2>
    <p className="lead">這台裝置連到「<b>{T.n || "老師"}</b>」的試算表。看板資料只在那份試算表裡。</p>
    <div className="row wrap"><a className="btn btn-main" href={gasOf(T.g)} target="_blank" rel="noopener">開啟{T.n || "老師"}的教師看板 →</a><a className="btn btn-ghost" href="#/setup">教師設定</a></div>
    <p className="sub">看板密碼寫在那份試算表「設定」工作表的 B2。想先看看看板長什麼樣子：<a href="?demo=1#/teacher">範例資料</a></p>
  </div>;
  return <div className="card narrow">
    <h2>教師看板</h2>
    <p className="lead">每位老師的學生成績都存在<b>老師自己的</b> Google 試算表。還沒設定的老師，請先到「教師設定」建立自己的試算表與專用連結。</p>
    <div className="row wrap"><a className="btn btn-main" href="#/setup">前往教師設定 →</a></div>
    <p className="sub">想先看看看板長什麼樣子：<a href="?demo=1#/teacher">範例資料</a></p>
  </div>;
}
// ---------------- 教師設定：每位老師用自己的 Google 試算表 ----------------
const TEMPLATE_COPY = "https://docs.google.com/spreadsheets/d/1CQpoK2zpSilcufi76bD1xJpBWKLggmI_bsoIb8q40Bk/copy";   // 範本試算表的「建立副本」連結
function QR({ text, size = 220 }) {
  const svg = React.useMemo(() => { const q = qrcode(0, "M"); q.addData(text, "Byte"); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }, [text]);
  return <div className="qrbox" style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg }} />;
}
function qrPng(text, name) {
  const q = qrcode(0, "M"); q.addData(text, "Byte"); q.make();
  const n = q.getModuleCount(), cell = 12, m = 4, W = (n + m * 2) * cell, c = document.createElement("canvas"); c.width = c.height = W;
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, W); x.fillStyle = "#000";
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + m) * cell, (r + m) * cell, cell, cell);
  const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = name; a.click();
}
function Setup() {
  const T0 = getTeacher();
  const [url, setUrl] = useState(T0 && T0.g !== OWNER_G ? gasOf(T0.g) : "");
  const [name, setName] = useState(T0 && T0.g !== OWNER_G ? T0.n || "" : "");
  const [st, setSt] = useState(null);   // null | {ok, msg}
  const [busy, setBusy] = useState(false);
  const g = gFromUrl(url);
  const link = g ? teacherLink(g, name.trim()) : "";
  const check = async () => {
    if (!g) { setSt({ ok: false, msg: "網址格式不對：應該像 https://script.google.com/macros/s/……/exec" }); return; }
    setBusy(true); setSt(null);
    try {
      const r = await fetch(gasOf(g) + "?ping=1"); const j = await r.json();
      if (j && j.ok && j.app === "lem") setSt({ ok: true, msg: j.hasPw ? "連線成功！學生交卷會寫進你的試算表。" : "連線成功！別忘了在試算表「設定」工作表的 B2 填入看板密碼。" });
      else setSt({ ok: false, msg: "連得到，但不是這個課程的範本程式。請確認是從範本「建立副本」後部署的。" });
    } catch (e) { setSt({ ok: false, msg: "連不到這個網址。請確認：部署類型是「網頁應用程式」、執行身分「我」、誰可以存取「所有人」，並且完成了授權。" }); }
    setBusy(false);
  };
  return <div className="setup">
    <div className="card"><h2>教師設定：用你自己的 Google 試算表收前後測</h2>
      <p className="lead">學生的成績只會寫進<b>你自己的</b>試算表，課程網頁和其他老師都看不到。設定一次約 10 分鐘。</p></div>
    <div className="card"><h3>1. 複製範本試算表</h3>
      <p>{TEMPLATE_COPY ? <a className="btn btn-main" href={TEMPLATE_COPY} target="_blank" rel="noopener">建立範本副本 →</a> : <span className="sendwarn">範本連結準備中</span>}</p>
      <p className="sub">用你自己的 Google 帳號（建議個人 Gmail；部分學校帳號不允許「所有人」存取）。副本會存在你的雲端硬碟。</p></div>
    <div className="card"><h3>2. 部署成網頁應用程式</h3>
      <ol className="steps-ol">
        <li>在副本試算表上方選「<b>擴充功能 → Apps Script</b>」。</li>
        <li>右上角「<b>部署 → 新增部署作業</b>」，齒輪選「<b>網頁應用程式</b>」。</li>
        <li>執行身分選「<b>我</b>」，誰可以存取選「<b>所有人</b>」，按「部署」。</li>
        <li>出現授權畫面：選你的帳號 →「<b>進階</b>」→「前往（不安全）」→「允許」。這是你自己的程式，只會存取這份試算表。</li>
        <li>複製「<b>網頁應用程式網址</b>」（…/exec 結尾）。</li>
        <li>回到試算表，在「<b>設定</b>」工作表的 <b>B2</b> 填一組看板密碼（第一次連線後才會出現這張工作表）。</li>
      </ol></div>
    <div className="card"><h3>3. 貼上網址，產生你的專用連結</h3>
      <label className="lbl">網頁應用程式網址<input value={url} onChange={e => { setUrl(e.target.value); setSt(null); }} placeholder="https://script.google.com/macros/s/……/exec" /></label>
      <label className="lbl">你的稱呼（學生畫面會顯示「成績傳給：…」）<input value={name} maxLength={30} onChange={e => setName(e.target.value)} placeholder="例如 王老師" /></label>
      <div className="row wrap"><Btn onClick={check} disabled={busy}>{busy ? "檢查中…" : "檢查連線"}</Btn></div>
      {st && <p className={st.ok ? "sendto" : "sendwarn"}>{st.ok ? "✔ " : "⚠ "}{st.msg}</p>}
      {g && st && st.ok && <div className="linkout">
        <div className="qrcol"><QR text={link} /><Btn kind="ghost" onClick={() => qrPng(link, "專用連結QR_" + (name.trim() || "老師") + ".png")}>下載 QR Code</Btn></div>
        <div className="lkcol">
          <p className="sub">把這個連結或 QR Code 發給學生。學生用它開過一次，那台裝置就會記住你，之後學生從互動連結版 PDF 或電子書的 QR Code 進來，成績也會傳給你。</p>
          <p className="mono linkbox">{link}</p>
          <div className="row wrap">
            <Btn kind="ghost" onClick={() => { try { navigator.clipboard.writeText(link); setSt({ ...st, copied: true }); } catch (e) {} }}>{st.copied ? "已複製 ✓" : "複製連結"}</Btn>
            <a className="btn btn-ghost" href={gasOf(g)} target="_blank" rel="noopener">開啟我的教師看板</a>
            <Btn kind="ghost" onClick={() => { setTeacher({ g, n: name.trim() }); location.href = SITE + "#/"; }}>這台裝置也設為我的班級</Btn>
          </div>
        </div></div>}
    </div>
    <div className="card"><h3>常見問題</h3>
      <p><b>學生沒有用我的連結進來會怎樣？</b>成績只會存在學生的裝置上，不會傳給任何人；畫面會提醒學生改用老師給的連結。</p>
      <p><b>換一台平板給下一位同學？</b>首頁「⚙ 老師／換人 → 換一位同學」。裝置會繼續記住你是老師，只清除上一位同學的作答。</p>
      <p><b>想看看板長什麼樣子？</b><a href="?demo=1#/teacher">範例資料</a></p>
    </div>
  </div>;
}
function TeacherDemo() {
  const [url, setUrl] = useState(getGasUrl());
  const [key, setKey] = useState(() => { try { return localStorage.getItem("lem-key") || ""; } catch (e) { return ""; } });
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");
  const [cls, setCls] = useState("");
  const [loading, setLoading] = useState(false);
  const load = async () => {
    if (location.search.includes("demo")) { setRows(demoRows()); return; }
    if (!url) { setErr("請先填入 Google Apps Script 網址。"); return; }
    setLoading(true); setErr("");
    try {
      try { localStorage.setItem("lem-gas", url); localStorage.setItem("lem-key", key); } catch (e) {}
      const r = await fetch(url + (url.includes("?") ? "&" : "?") + "action=list&key=" + encodeURIComponent(key));
      const j = await r.json();
      if (j.error) throw new Error(j.error);
      setRows(j.rows.map(x => ({ ...x, items: typeof x.items === "string" ? JSON.parse(x.items) : x.items })));
    } catch (e) { setErr("讀取失敗：" + e.message + "。請確認網址與教師密碼。"); }
    setLoading(false);
  };
  useEffect(() => { if (location.search.includes("demo") || (url && key)) load(); }, []);
  useEffect(() => { if (!rows) return; const t = setInterval(load, 30000); return () => clearInterval(t); }, [rows]);
  const classes = rows ? [...new Set(rows.map(r => r.cls))].sort() : [];
  const R = rows ? rows.filter(r => !cls || r.cls === cls) : [];
  // 每位學生取每份測驗最新一筆
  const stu = {};
  R.forEach(r => { const k = r.cls + "-" + r.seat; stu[k] = stu[k] || { cls: r.cls, seat: r.seat, name: r.name, tests: {}, last: r.ts }; const prev = stu[k].tests[r.test]; if (!prev || prev.ts < r.ts) stu[k].tests[r.test] = r; if (r.ts > stu[k].last) stu[k].last = r.ts; if (r.name) stu[k].name = r.name; });
  const list = Object.values(stu).sort((a, b) => (a.cls + a.seat.padStart(3, "0")).localeCompare(b.cls + b.seat.padStart(3, "0")));
  const ids = Object.keys(ITEM_TOPIC);
  const rate = (arr) => arr.length ? Math.round(arr.reduce((s, v) => s + v, 0) / arr.length * 100) : null;
  const preAll = list.flatMap(s => s.tests.pre ? ids.map(i => s.tests.pre.items[i] || 0) : []);
  const postOf = (s, i) => { const t = s.tests[POST_OF[i]]; return t ? (t.items[i] || 0) : undefined; };
  const postAll = list.flatMap(s => ids.map(i => postOf(s, i)).filter(v => v !== undefined));
  const itemRates = ids.map(i => ({ i, pre: rate(list.filter(s => s.tests.pre).map(s => s.tests.pre.items[i] || 0)), post: rate(list.map(s => postOf(s, i)).filter(v => v !== undefined)) }));
  const weakest = itemRates.filter(r => r.post !== null).sort((a, b) => a.post - b.post)[0] || itemRates.filter(r => r.pre !== null).sort((a, b) => a.pre - b.pre)[0];
  const csv = () => {
    const head = ["班級", "座號", "姓名", "前測得分", ...ids.map(i => "前測" + i), ...ids.map(i => "後測" + i), "後測得分", "後測已做題數"];
    const lines = list.map(s => { const pre = s.tests.pre; const post = ids.map(i => postOf(s, i)); return [s.cls, s.seat, s.name, pre ? ids.filter(i => pre.items[i]).length : "", ...ids.map(i => pre ? (pre.items[i] || 0) : ""), ...post.map(v => v === undefined ? "" : v), post.filter(v => v === 1).length, post.filter(v => v !== undefined).length].join(","); });
    const blob = new Blob(["﻿" + [head.join(","), ...lines].join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "前後測結果.csv"; a.click();
  };
  return <div className="teacher">
    <div className="card"><h2>教師看板：前後測結果</h2>
      <div className="row wrap"><label className="lbl inline">Apps Script 網址<input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://script.google.com/macros/s/…/exec" /></label>
        <label className="lbl inline">教師密碼<input type="password" value={key} onChange={e => setKey(e.target.value)} /></label>
        <Btn onClick={load} disabled={loading}>{loading ? "讀取中…" : "讀取"}</Btn>
        {rows && <Btn kind="ghost" onClick={csv}>匯出 CSV</Btn>}
        {classes.length > 1 && <select value={cls} onChange={e => setCls(e.target.value)}><option value="">全部班級</option>{classes.map(c => <option key={c}>{c}</option>)}</select>}</div>
      {err && <Msg m={{ ok: false, t: err }} />}
      {rows && <p className="sub">每 30 秒自動更新。共 {R.length} 筆紀錄。</p>}
    </div>
    {rows && <>
      <div className="kpis">
        <div className="kpi"><b>{list.length}</b><span>回傳人數</span></div>
        <div className="kpi"><b>{rate(preAll) ?? "—"}%</b><span>前測平均答對率</span></div>
        <div className="kpi"><b>{rate(postAll) ?? "—"}%</b><span>後測平均答對率（已做的題）</span></div>
        <div className="kpi"><b className="small">{weakest ? ITEM_TOPIC[weakest.i] : "—"}</b><span>最需要加強的題目</span></div>
      </div>
      <div className="card"><h3>各題答對率：前測 → 後測</h3>
        <div className="bars">{itemRates.map(r => <div key={r.i} className="bar"><span className="bl">{ITEM_TOPIC[r.i]}</span>
          <span className="bt"><span className="b-pre" style={{ width: (r.pre || 0) + "%" }} /><em>前 {r.pre ?? "—"}%</em></span>
          <span className="bt"><span className="b-post" style={{ width: (r.post || 0) + "%" }} /><em>後 {r.post ?? "—"}%</em></span></div>)}</div></div>
      <div className="stucards">{list.map(s => {
        const pre = s.tests.pre; const post = ids.map(i => postOf(s, i)); const pd = post.filter(v => v !== undefined); const pr = rate(pd);
        const missing = ["post/a", "post/b", "post/c", "post/d"].filter(t => !s.tests[t]).length;
        const attn = pd.length >= 3 && pr < 60;
        const up = ids.filter((i, k) => pre && !pre.items[i] && post[k] === 1).length;
        return <div key={s.cls + s.seat} className={`stu ${attn ? "attn" : ""} ${missing ? "miss" : ""}`}>
          <div className="stu-h"><b>{s.cls}-{s.seat}</b> {s.name}</div>
          <div>前測 {pre ? `${ids.filter(i => pre.items[i]).length}/8` : "未做"}　後測 {pd.length ? `${pd.filter(v => v).length}/${pd.length}` : "未做"}</div>
          <div className="prog"><span style={{ width: pd.length / 8 * 100 + "%" }} /></div>
          <div className="sub">進步 {up} 題・最後活動 {String(s.last).slice(5, 16).replace("T", " ")}</div>
          {attn && <div className="flag">需關注：後測答對率 {pr}%</div>}
          {missing > 0 && <div className="flag2">後測未完成 {missing} 份</div>}
        </div>;
      })}</div>
    </>}
  </div>;
}

// ---------------- 連結對照表 ----------------
function Links() {
  return <div className="card">
    <h2>連結對照表（給老師）</h2>
    <p className="sub">每一段都有固定網址，可放進講義、學習單或簡報。</p>
    <table className="tbl links"><thead><tr><th>節次</th><th>段落</th><th>網址</th></tr></thead><tbody>
      {ROUTES.map(r => <tr key={r.id}><td>{r.grp}</td><td><a href={"#/" + r.id}>{r.title}</a></td><td className="mono">{SITE}#/{r.id}</td></tr>)}
      <tr><td>支線</td><td><a href="#/exam">對應考題（會考・學力檢測・類篩選）</a></td><td className="mono">{SITE}#/exam</td></tr>
      <tr><td>支線</td><td><a href={FORMATIVE_URL} target="_blank" rel="noopener">形成性評量</a></td><td className="mono">{FORMATIVE_URL}</td></tr>
      <tr><td>教師</td><td><a href="#/teacher">教師看板</a></td><td className="mono">{SITE}#/teacher</td></tr>
      <tr><td>教師</td><td><a href="#/setup">教師設定（專用連結）</a></td><td className="mono">{SITE}#/setup</td></tr>
    </tbody></table>
  </div>;
}

// ---------------- 外框 ----------------
// ---------------- 關卡頁：迷你賽道、過關提示、整頁縮放 ----------------
function CarIcon({ size = 40 }) {
  return <svg width={size} height={size * .62} viewBox="0 0 46 30" aria-hidden="true">
    <rect x="3" y="11" width="40" height="13" rx="5" fill="#E11D48" />
    <path d="M11 11 L16 3 H30 L36 11 Z" fill="#E11D48" />
    <path d="M17 5 H23 V11 H13 Z M25 5 H29 L33 11 H25 Z" fill="#DBEAFE" />
    <rect x="38" y="14" width="5" height="4" rx="1" fill="#FDE68A" />
    <rect x="19" y="14" width="8" height="7" rx="1.5" fill="#fff" opacity=".85" />
    <circle cx="12" cy="25" r="5" fill="#111" /><circle cx="12" cy="25" r="2" fill="#CBD5E1" />
    <circle cx="34" cy="25" r="5" fill="#111" /><circle cx="34" cy="25" r="2" fill="#CBD5E1" />
  </svg>;
}
function MiniTrack({ idx, carAt }) {
  const n = ROUTES.length, X = i => 2 + 96 * i / (n - 1);
  return <div className="mini" aria-label={`賽道進度：第 ${idx + 1} / ${n} 關`}>
    <div className="mini-road" />
    {ROUTES.slice(0, -1).map((r, i) => <span key={r.id} className={"mini-seg" + (isDone(ROUTES[i + 1].id) ? " dn" : "")}
      style={{ left: X(i) + "%", width: (X(i + 1) - X(i)) + "%", background: GCOL[ROUTES[i + 1].grp] }} />)}
    {ROUTES.map((r, i) => { const k = kindOf(r);
      return <a key={r.id} href={"#/" + r.id} title={r.title} className={`mini-dot k-${k}${isDone(r.id) ? " dn" : ""}${i === idx ? " on" : ""}`} style={{ left: X(i) + "%", "--c": GCOL[r.grp] }} />; })}
    <span className="mini-flag s" style={{ left: "0%" }} /><span className="mini-flag f" style={{ left: "100%" }} />
    <span className="mini-car" style={{ left: X(Math.min(n - 1, carAt)) + "%" }}><CarIcon size={34} /></span>
  </div>;
}
// 把關卡內容等比例縮放到剛好一個畫面（不捲動）
function Fit({ children, routeKey }) {
  const outer = React.useRef(null), inner = React.useRef(null);
  const [st, setSt] = useState({ s: 1, w: 1240, left: 0, top: 0 });
  useEffect(() => {
    const o = outer.current, el = inner.current; if (!o || !el) return;
    let raf = 0;
    const f = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const aw = o.clientWidth, ah = o.clientHeight;
      // 手機直放、或高度很矮（手機橫放）：一欄、原尺寸、可以上下捲動，不整頁縮小
      const scroll = aw < 980 && (aw <= ah || ah < 560);
      o.classList.toggle("scroll", scroll);
      // 設計寬度：橫向畫面用兩欄（至少 980），直向窄畫面用一欄
      const dw = scroll ? Math.max(aw, 340) : aw >= 980 ? Math.min(aw, 1240) : 980;
      if (Math.abs(parseFloat(el.style.width) - dw) > .5) { el.style.width = dw + "px"; }
      const ch = el.scrollHeight || 1;
      const s = scroll ? Math.min(1, aw / dw) : Math.min(1.3, aw / dw, ah / ch);
      setSt({ s, w: dw, left: Math.max(0, (aw - dw * s) / 2), top: scroll ? 0 : Math.max(0, (ah - ch * s) / 2 * 0.35), h: scroll ? ch * s : 0 });
    }); };
    f();
    const ro = new ResizeObserver(f); ro.observe(o); ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [routeKey]);
  return <div className="fitbox" ref={outer}>
    <div className="fitin" ref={inner} style={{ width: st.w, transform: `translate(${st.left}px,${st.top}px) scale(${st.s})` }}>{children}</div>
    {st.h > 0 && <div style={{ height: st.h }} aria-hidden="true" />}
  </div>;
}
const NOFIT = ["teacher", "links", "setup"];
function App() {
  const [route, setRoute] = useState(() => location.hash.replace(/^#\/?/, ""));
  useEffect(() => { const h = () => { setRoute(location.hash.replace(/^#\/?/, "")); window.scrollTo(0, 0); }; window.addEventListener("hashchange", h); return () => window.removeEventListener("hashchange", h); }, []);
  useStoreTick();
  const i = ROUTES.findIndex(r => r.id === route);
  const cur = ROUTES[i];
  const done = cur ? isDone(cur.id) : false;
  // 過關偵測：同一關從「未完成」變成「完成」
  const prev = React.useRef({ route, done });
  const [win, setWin] = useState(null);
  useEffect(() => {
    if (prev.current.route === route && !prev.current.done && done && cur) {
      setWin({ id: cur.id, t: Date.now() });
      const tm = setTimeout(() => setWin(w => w && w.id === cur.id ? null : w), 6000);
      prev.current = { route, done }; return () => clearTimeout(tm);
    }
    if (prev.current.route !== route) setWin(null);
    prev.current = { route, done };
  }, [route, done]);
  useEffect(() => { const id = cur ? cur.id : (BR_PAGE[route] ? route : null); if (!id) return; const S = getStore();
    // 剛從支線按「↩ 回後測」：地圖上車子仍停在支線站；去了其他關卡才回到主線
    if (BR_PAGE[S.last] && BR_PAGE[S.last].at === id) return;
    if (S.last !== id) { S.last = id; saveStore(); } }, [route]);
  const brp = BR_PAGE[route], bi = brp ? ROUTES.findIndex(r => r.id === brp.at) : -1;
  const fit = (cur && !NOFIT.includes(route)) || route === "exam";
  const lvl = fit || route === "formative";
  useEffect(() => { document.body.classList.toggle("lvl-mode", !!lvl); return () => document.body.classList.remove("lvl-mode"); }, [lvl]);
  const doneN = ROUTES.filter(r => isDone(r.id)).length;
  const nxt = ROUTES[i + 1];
  // 跳關提醒：後測前面（同一節）還有沒完成的關卡
  const skipN = cur && cur.test && cur.id !== "pre" && !isDone(cur.id) ? (() => { let k = i - 1, c = 0; while (k > 0 && !ROUTES[k].test) { if (!isDone(ROUTES[k].id)) c++; k--; } return c; })() : 0;
  return <>
    <header className={"top" + (cur || brp ? " lvl" : "")}>
      {cur || brp ? <a className="home-btn" href="#/" aria-label="回賽道地圖"><span className="chk" aria-hidden="true" />賽道地圖</a>
        : <a className="brand" href="#/"><Icon d={IC.map} /> <span>二元一次聯立方程式的幾何意義</span></a>}
      {cur && <div className="lvl-mid">
        <div className="lvl-ttl"><span className="lvl-no" style={{ background: GCOL[cur.grp] }}>第 {i + 1} 關</span><span className="ttl">{cur.title}</span><span className="lvl-star">★ {doneN}/{ROUTES.length}</span></div>
        <MiniTrack idx={i} carAt={done ? i + 1 : i} />
      </div>}
      {brp && <div className="lvl-mid">
        <div className="lvl-ttl"><span className="lvl-no" style={{ background: brp.col }}>支線</span><span className="ttl">{brp.title}</span><span className="lvl-star">從「{ROUTES[bi].short}」岔出・不計進度</span></div>
        <MiniTrack idx={bi} carAt={bi} />
      </div>}
      {brp && <nav className="pn">
        <button className="nb back" onClick={() => go("#/" + brp.at)} aria-label={"回到" + ROUTES[bi].short}>↩ 回{ROUTES[bi].short}</button>
        <button className="nb" onClick={() => go("#/" + ROUTES[bi + 1].id)} aria-label="主線下一關">›</button>
      </nav>}
      {cur && <nav className="pn">
        <button className="nb" disabled={i <= 0} onClick={() => go("#/" + ROUTES[i - 1].id)} aria-label="上一關">‹</button>
        <button className="nb" disabled={i >= ROUTES.length - 1} onClick={() => go("#/" + ROUTES[i + 1].id)} aria-label="下一關">›</button>
      </nav>}
    </header>
    {win && cur && win.id === cur.id && <div className="win" role="status">
      <span className="win-flag" aria-hidden="true" /><b>過關！</b><span className="win-t">第 {i + 1} 關「{cur.short}」完成　★ {doneN}/{ROUTES.length}</span>
      {nxt && <button className="btn btn-main win-go" onClick={() => go("#/" + nxt.id)}>開往下一關：{nxt.short} →</button>}
      <button className="win-x" onClick={() => setWin(null)} aria-label="關閉">×</button>
    </div>}
    {skipN > 0 && <div className="skipnote" role="note">這份{cur.short}前面還有 {skipN} 關沒完成，可以先回去做，也可以直接作答。</div>}
    <main key={route}>{fit ? <Fit routeKey={route}>{page(route)}</Fit> : page(route)}</main>
    {!lvl && <footer className="foot2"><a href="#/">課程地圖</a>・<a href="#/report">前後測對照</a>・<a href="#/links">連結對照表</a>・<a href="#/teacher">教師看板</a></footer>}
    <Keypad />
  </>;
}
cr(document.getElementById("root")).render(<App />);
