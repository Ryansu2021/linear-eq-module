import React, { useState, useEffect, useRef, useCallback, useMemo, Fragment } from "react";
export { React, useState, useEffect, useRef, useCallback, useMemo, Fragment };

// ================= 設定 =================
export const SITE = "https://ryansu2021.github.io/linear-eq-module/";
export const OWNER_G = "AKfycbx4L93qAeJG_WCwCfzFC0v-_VYrh5xMtLR-ruZQenfdD0dbJHPv_6GK6Ck1B0FXAHSozA";   // 蘇老師自己的回傳部署
export const gasOf = g => `https://script.google.com/macros/s/${g}/exec`;
export const GAS_URL_DEFAULT = gasOf(OWNER_G);
export const G_RE = /^[A-Za-z0-9_-]{20,140}$/;
export const gFromUrl = u => { const m = /\/macros\/s\/([A-Za-z0-9_-]{20,140})\/(exec|dev)/.exec(String(u || "").trim()); return m ? m[1] : (G_RE.test(String(u || "").trim()) ? String(u).trim() : null); };
export const teacherLink = (g, n) => SITE + "?g=" + encodeURIComponent(g) + (n ? "&n=" + encodeURIComponent(n) : "");
// 老師的專用連結：…/linear-eq-module/?g=部署代碼&n=稱呼。開過一次，這台裝置就記住這位老師。
const TKEY = "lem-teacher";
try {
  const q = new URLSearchParams(location.search), g = q.get("g");
  if (g && G_RE.test(g)) {
    localStorage.setItem(TKEY, JSON.stringify({ g, n: (q.get("n") || "").slice(0, 30), at: Date.now() }));
    q.delete("g"); q.delete("n"); const rest = q.toString();
    history.replaceState(null, "", location.pathname + (rest ? "?" + rest : "") + location.hash);
  }
} catch (e) {}
export const getTeacher = () => { try { const t = JSON.parse(localStorage.getItem(TKEY)); return t && G_RE.test(t.g) ? t : null; } catch (e) { return null; } };
export const setTeacher = t => { try { if (t) localStorage.setItem(TKEY, JSON.stringify({ ...t, at: Date.now() })); else localStorage.removeItem(TKEY); } catch (e) {} };
export const isOwnerTeacher = () => { const t = getTeacher(); return !!t && t.g === OWNER_G; };
// 沒有老師的專用連結＝不回傳（成績只存在這台裝置）
export const getGasUrl = () => { const t = getTeacher(); return t ? gasOf(t.g) : null; };

// ================= 數學工具 =================
export const near = (a, b) => Math.abs(a - b) < 1e-7;
export const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const fracOf = v => {
  for (let d = 1; d <= 12; d++) { const n = Math.round(v * d); if (Math.abs(n / d - v) < 1e-9) { const g = gcd(Math.abs(n), d) || 1; return { n: n / g, d: d / g }; } }
  return null;
};
export const txt = v => {
  const f = fracOf(v);
  if (f && f.d === 1) return (f.n < 0 ? "−" : "") + Math.abs(f.n);
  if (f) return (f.n < 0 ? "−" : "") + Math.abs(f.n) + "/" + f.d;
  return (Math.round(v * 100) / 100).toString().replace("-", "−");
};
export const dtxt = v => (Math.round(v * 10) / 10).toString().replace("-", "−");
export const ptxt = (x, y) => `(${txt(x)}, ${txt(y)})`;
export const parseAns = s => {
  if (s === undefined || s === null) return NaN;
  s = String(s).trim().replace(/[−–]/g, "-").replace(/\s/g, "");
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(s)) { const [n, d] = s.split("/").map(Number); return d === 0 ? NaN : n / d; }
  if (/^-?\d*\.?\d+$/.test(s)) return Number(s);
  return NaN;
};
export const solve = (e1, e2) => {
  const det = e1.a * e2.b - e2.a * e1.b;
  if (det === 0) return null;
  return { x: (e1.c * e2.b - e2.c * e1.b) / det, y: (e1.a * e2.c - e2.a * e1.c) / det };
};
export const onEq = (e, x, y) => near(e.a * x + e.b * y, e.c);
export const lhs = e => {
  const t = (k, v, first) => { if (k === 0) return ""; const s = k < 0 ? (first ? "−" : " − ") : (first ? "" : " + "); const m = Math.abs(k) === 1 ? "" : txt(Math.abs(k)); return s + m + v; };
  let s = t(e.a, "x", true); s += t(e.b, "y", s === ""); return s;
};
export const eqStr = e => e.show || `${lhs(e)} = ${txt(e.c)}`;
export const E = (a, b, c, show) => ({ a, b, c, ...(show ? { show } : {}) });
export const yOf = (e, x) => (e.c - e.a * x) / e.b;
export const xOf = (e, y) => (e.c - e.b * y) / e.a;
// 代入提示：題目寫成 y = … 時沿用題目的寫法
export const subMsg = (e, x, y) => {
  const m = e.show && /^y\s*=\s*(.+)$/.exec(e.show);
  if (m) return `把 x = ${txt(x)} 代入 ${m[1]}，算出來會等於 y = ${txt(y)} 嗎？`;
  return `把 x = ${txt(x)}、y = ${txt(y)} 代入 ${lhs(e)}，算出來會等於 ${txt(e.c)} 嗎？`;
};
// 目測值：剛好是半格就用分數，其他用一位小數
export const gtxt = v => (Math.abs(v * 2 - Math.round(v * 2)) < 1e-9 ? txt(v) : dtxt(v));
// 輸入格式檢查
export const badFormat = s => s !== undefined && s !== null && String(s).trim() !== "" && isNaN(parseAns(s));
export const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ================= 進度儲存 =================
const KEY = "lem-v1";
let STORE = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
if (!STORE.sec) STORE.sec = {};
if (!STORE.tests) STORE.tests = {};
if (!STORE.outbox) STORE.outbox = [];
const listeners = new Set();
export const saveStore = () => { try { localStorage.setItem(KEY, JSON.stringify(STORE)); } catch (e) {} listeners.forEach(f => f()); };
export const getStore = () => STORE;
// 清除進度：保留還沒傳出去的結果（outbox）；keepStudent=false 時連學生資料一起清（換人使用）
export const resetStore = (keepStudent = true) => { STORE = { sec: {}, tests: {}, outbox: STORE.outbox || [], student: keepStudent ? STORE.student : undefined, device: STORE.device }; saveStore(); };
// 重做某一份測驗：只清這份測驗的作答與交卷紀錄
export const retakeTest = tid => { delete STORE.tests[tid]; delete STORE.sec[tid]; delete STORE.sec["test:" + tid]; saveStore(); };
// 網址加 ?new（例如 …/linear-eq-module/?new）＝新的一位學生：清除這台裝置的進度與學生資料
try { if (/[?&]new\b/.test(location.search)) { STORE = { sec: {}, tests: {}, outbox: STORE.outbox || [], device: STORE.device }; localStorage.setItem(KEY, JSON.stringify(STORE)); history.replaceState(null, "", location.pathname + location.hash); } } catch (e) {}
export function useStoreTick() {
  const [, set] = useState(0);
  useEffect(() => { const f = () => set(t => t + 1); listeners.add(f); return () => listeners.delete(f); }, []);
}
// 每個段落獨立的狀態（自動存檔）
export function useSec(id, init) {
  const [st, setSt] = useState(() => (STORE.sec[id] && STORE.sec[id].st) || (typeof init === "function" ? init() : init));
  useEffect(() => { STORE.sec[id] = { ...(STORE.sec[id] || {}), st }; saveStore(); }, [st]);
  const up = useCallback(patch => setSt(s => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) })), []);
  const reset = useCallback(() => setSt(typeof init === "function" ? init() : init), []);
  return [st, up, reset];
}
export const markDone = id => { STORE.sec[id] = { ...(STORE.sec[id] || {}), done: true }; saveStore(); };
export const isDone = id => !!(STORE.sec[id] && STORE.sec[id].done);

// ================= 回傳老師 =================
// 每筆結果記住交卷當時要送給哪位老師（to）；to 為 null＝當時沒有老師連結，不送
const destOf = rec => rec.to === undefined ? GAS_URL_DEFAULT : rec.to;   // 舊版暫存（沒有 to）原本就是要給蘇老師
export const pendingSend = () => (STORE.outbox || []).filter(r => destOf(r));
export const pendingLocal = () => (STORE.outbox || []).filter(r => !destOf(r));
let flushing = false;
export async function flushOutbox() {
  if (flushing || !STORE.outbox.length) return; flushing = true;
  const rest = [];
  for (const rec of STORE.outbox) {
    const url = destOf(rec);
    if (!url) { rest.push(rec); continue; }
    try {
      const { to, ...body } = rec;
      await fetch(url, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) });
    } catch (e) { rest.push(rec); }
  }
  STORE.outbox = rest; flushing = false; saveStore();
}
export function queueResult(rec) {
  STORE.outbox.push({ ...rec, to: getGasUrl() }); saveStore(); flushOutbox();
}
// 在連上老師之前完成的結果：學生確認後，改送給現在這位老師
export function assignLocalToTeacher() { const url = getGasUrl(); if (!url) return; STORE.outbox.forEach(r => { if (!destOf(r)) r.to = url; }); saveStore(); flushOutbox(); }
if (typeof window !== "undefined") { window.addEventListener("online", flushOutbox); setTimeout(flushOutbox, 1500); }

// ================= 外觀元件 =================
export const Icon = ({ d, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const IC = { arrow: "M5 12h14M13 6l6 6-6 6", back: "M19 12H5M11 6l-6 6 6 6", check: "M5 13l4 4L19 7", map: "M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15", del: "M21 5H9l-6 7 6 7h12zM16 9l-5 6M11 9l5 6", grip: "M8 9h.01M12 9h.01M16 9h.01M8 15h.01M12 15h.01M16 15h.01" };

export const Btn = ({ children, onClick, kind = "main", disabled, className = "", ...rest }) => (
  <button disabled={disabled} onClick={onClick} className={`btn btn-${kind} ${className}`} {...rest}>{children}</button>
);
// 文字裡的分數（例如 4/3、−1/2）改成上下排的正式分數
export const mathify = s => {
  if (typeof s !== "string" || !/\d\/\d/.test(s)) return s;
  const out = []; let last = 0, k = 0; const re = /([−-]?)(\d+)\/(\d+)/g; let m;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(<span key={"f" + k++} className="frac mf">{m[1] && <span>−</span>}<span className="fr"><span className="fn">{m[2]}</span><span className="fd">{m[3]}</span></span></span>);
    last = re.lastIndex;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
};
export const mt = v => mathify(txt(v));
export const mpt = (x, y) => mathify(ptxt(x, y));
// 坐標、短算式不要斷行
const NW = /(\([^()（）]{1,26}\)|[xyabc]\s?=\s?[−-]?\d+(?:[./]\d+)?)/g;
export const nowrapify = s => {
  if (typeof s !== "string") return s;
  return s.split(NW).map((p, i) => i % 2 ? <span key={"n" + i} className="nowrap">{mathify(p)}</span> : <Fragment key={"t" + i}>{mathify(p)}</Fragment>);
};
export const Msg = ({ m }) => m ? (
  <div role="status" className={`msg ${m.tip ? "msg-tip" : m.ok ? "msg-ok" : "msg-hint"}`}><span className="msg-ic">{m.tip ? "💡" : m.ok ? "✔" : "✎"}</span><span>{nowrapify(m.t)}</span></div>
) : null;
export const Num = ({ v }) => {
  if (v === undefined || v === null || isNaN(v)) return <span>?</span>;
  const f = fracOf(v);
  if (!f) return <span className="mf">{mt(v)}</span>;
  if (f.d === 1) return <span className="mf">{mt(v)}</span>;
  return <span className="frac mf">{f.n < 0 && <span>−</span>}<span className="fr"><span className="fn">{Math.abs(f.n)}</span><span className="fd">{f.d}</span></span></span>;
};
export const Pt = ({ x, y }) => <span className="mf nowrap">(<Num v={x} />, <Num v={y} />)</span>;
export const EqT = ({ e, color }) => <span className="eq mf" style={color ? { color } : null}>{eqStr(e).split(/([xy])/).map((p, i) => (p === "x" || p === "y") ? <i key={i}>{p}</i> : <Fragment key={i}>{p}</Fragment>)}</span>;

// ---------- 數字輸入（含分數鍵盤） ----------
const KB = { active: null, set: null, subs: new Set() };
const kbNotify = () => KB.subs.forEach(f => f());
export const InputVal = ({ s }) => {
  if (!s) return <span className="ph">?</span>;
  if (s.includes("/")) { const [n, d] = s.split("/"); return <span className="fr mf"><span className="fn">{(n || " ").replace("-", "−")}</span><span className="fd">{d || " "}</span></span>; }
  return <span className="mf">{s.replace("-", "−")}</span>;
};
export function Field({ value, onChange, ok, bad, label, wide }) {
  const [, tick] = useState(0);
  const me = useRef({}).current;
  me.onChange = onChange; me.value = () => value;
  const active = KB.active === me;
  useEffect(() => { if (ok && KB.active === me) { KB.active = null; KB.set && KB.set(null); kbNotify(); } }, [ok]);
  useEffect(() => { const f = () => tick(t => t + 1); KB.subs.add(f); return () => { KB.subs.delete(f); if (KB.active === me) { KB.active = null; KB.set && KB.set(null); } }; }, []);
  return (
    <button type="button" aria-label={label} className={`field ${wide ? "field-wide" : ""} ${ok ? "field-ok" : bad ? "field-bad" : active ? "field-on" : ""}`}
      onClick={ev => { if (ok) return; KB.active = me; KB.set && KB.set({ me, label, v: value || "" }); kbNotify(); const el = ev.currentTarget; setTimeout(() => { const sc = el.closest(".fitbox.scroll"); const r = el.getBoundingClientRect(); if (sc) sc.scrollBy({ top: r.top - window.innerHeight * 0.25, behavior: "smooth" }); else if (window.innerWidth < 860) window.scrollBy({ top: r.top - window.innerHeight * 0.22, behavior: "smooth" }); }, 60); }}>
      <InputVal s={value} />{ok && <span className="ok-mark">✔</span>}
    </button>
  );
}
export function Keypad() {
  const [st, setSt] = useState(null);
  const [pos, setPos] = useState(null);
  const drag = useRef(null);
  KB.set = setSt;
  const press = k => {
    const me = KB.active; if (!me) return;
    let v = me.value() || "";
    if (k === "C") v = ""; else if (k === "B") v = v.slice(0, -1);
    else if (k === "/") { if (!v.includes("/")) v = v + "/"; }
    else if (k === "-") v = v.startsWith("-") ? v.slice(1) : "-" + v;
    else if (k === ".") { const part = v.split("/").pop(); if (!part.includes(".")) v = v + (part === "" || part === "-" ? "0." : "."); }
    else v = v + k;
    me.onChange(v); setSt(s => s ? { ...s, v } : s);
  };
  const close = () => { KB.active = null; setSt(null); kbNotify(); };
  useEffect(() => {
    const h = e => {
      if (!KB.active) return;
      if (/^[0-9.]$/.test(e.key)) press(e.key);
      else if (e.key === "-" || e.key === "/") { e.preventDefault(); press(e.key); }
      else if (e.key === "Backspace") press("B");
      else if (e.key === "Enter" || e.key === "Escape") close();
    };
    const mv = e => { if (!drag.current) return; const p = e.touches ? e.touches[0] : e; setPos({ x: p.clientX - drag.current.dx, y: p.clientY - drag.current.dy }); };
    const up = () => { drag.current = null; };
    window.addEventListener("keydown", h); window.addEventListener("mousemove", mv); window.addEventListener("touchmove", mv, { passive: true }); window.addEventListener("mouseup", up); window.addEventListener("touchend", up);
    return () => { window.removeEventListener("keydown", h); window.removeEventListener("mousemove", mv); window.removeEventListener("touchmove", mv); window.removeEventListener("mouseup", up); window.removeEventListener("touchend", up); };
  }, []);
  useEffect(() => { const h = () => close(); window.addEventListener("hashchange", h); return () => window.removeEventListener("hashchange", h); }, []);
  useEffect(() => { document.body.classList.toggle("kb-open", !!st); }, [st]);
  if (!st) return null;
  const startDrag = e => { const r = e.currentTarget.parentNode.getBoundingClientRect(); const p = e.touches ? e.touches[0] : e; drag.current = { dx: p.clientX - r.left, dy: p.clientY - r.top }; };
  return (
    <div className="keypad" style={pos ? { left: pos.x, top: pos.y, right: "auto", bottom: "auto" } : null} onClick={e => e.stopPropagation()}>
      <div className="kp-grip" onMouseDown={startDrag} onTouchStart={startDrag} title="按住這裡可以拖動鍵盤"><Icon d={IC.grip} /><span className="kp-lab">{st.label} =</span><span className="kp-val"><InputVal s={st.v} /></span><span className="kp-drag">拖動</span></div>
      <div className="kp-keys">
        {["7", "8", "9", "B", "4", "5", "6", "C", "1", "2", "3", "-", "0", ".", "/", "OK"].map(k => (
          <button key={k} className={`kp k-${k === "/" ? "frac" : k === "-" ? "neg" : k}`} onClick={() => k === "OK" ? close() : press(k)}>
            {k === "B" ? <Icon d={IC.del} /> : k === "OK" ? "完成" : k === "/" ? "分數" : k === "-" ? "±" : k === "C" ? "清除" : k}
          </button>))}
      </div>
    </div>
  );
}

// ---------- 坐標平面 ----------
// layers: lines[{e,color,width,dash,op}], segs[{p,q,color}], pts[{x,y,kind,color,label}]
export function Board({ R = 8, skin = "paper", half = false, onTap, lines = [], segs = [], pts = [], children, guide, freeTap = false, school }) {
  const ref = useRef(null);
  const SIZE = 560, PAD = 34, U = (SIZE - 2 * PAD) / (2 * R);
  const cx = v => PAD + (v + R) * U, cy = v => PAD + (R - v) * U;
  const tap = ev => {
    if (!onTap) return;
    const r = ref.current.getBoundingClientRect();
    const p = ev.changedTouches ? ev.changedTouches[0] : ev;
    const rx = ((p.clientX - r.left) * SIZE / r.width - PAD) / U - R;
    const ry = R - ((p.clientY - r.top) * SIZE / r.height - PAD) / U;
    if (Math.abs(rx) > R + 0.4 || Math.abs(ry) > R + 0.4) return;
    if (freeTap) { onTap(Math.round(rx * 10) / 10, Math.round(ry * 10) / 10); return; }
    const sn = half ? 2 : 1;
    const x = Math.round(rx * sn) / sn, y = Math.round(ry * sn) / sn;
    if (Math.abs(x) > R || Math.abs(y) > R) return;
    onTap(x, y);
  };
  const seg = e => {
    const P = [];
    if (e.b !== 0) [-R, R].forEach(x => { const y = yOf(e, x); if (Math.abs(y) <= R + 1e-9) P.push([x, y]); });
    if (e.a !== 0) [-R, R].forEach(y => { const x = xOf(e, y); if (Math.abs(x) <= R + 1e-9) P.push([x, y]); });
    const u = []; P.forEach(p => { if (!u.some(q => near(q[0], p[0]) && near(q[1], p[1]))) u.push(p); });
    return u.length >= 2 ? u : null;
  };
  const wood = skin === "wood";
  const gc = wood ? "#B99B62" : "#CBD5E1";
  const grid = [], ticks = [];   // 刻度數字畫在最上層，棋子、點不會蓋住
  const step = R > 6 ? 2 : 1;
  for (let i = -R; i <= R; i++) {
    grid.push(<line key={"v" + i} x1={cx(i)} y1={cy(R)} x2={cx(i)} y2={cy(-R)} stroke={gc} strokeWidth={wood ? 1.1 : 1} />);
    grid.push(<line key={"h" + i} x1={cx(-R)} y1={cy(i)} x2={cx(R)} y2={cy(i)} stroke={gc} strokeWidth={wood ? 1.1 : 1} />);
    if (half && i < R) {
      grid.push(<line key={"vh" + i} x1={cx(i + .5)} y1={cy(R)} x2={cx(i + .5)} y2={cy(-R)} stroke={gc} strokeWidth=".6" strokeDasharray="3 3" opacity=".7" />);
      grid.push(<line key={"hh" + i} x1={cx(-R)} y1={cy(i + .5)} x2={cx(R)} y2={cy(i + .5)} stroke={gc} strokeWidth=".6" strokeDasharray="3 3" opacity=".7" />);
    }
    if (i !== 0 && i % step === 0) {
      ticks.push(<text key={"tx" + i} x={cx(i)} y={cy(0) + 19} className="tick halo-t" textAnchor="middle">{i < 0 ? "−" + -i : i}</text>);
      ticks.push(<text key={"ty" + i} x={cx(0) - 7} y={cy(i) + 5} className="tick halo-t" textAnchor="end">{i < 0 ? "−" + -i : i}</text>);
    }
  }
  const P = p => {
    const X = cx(p.x), Y = cy(p.y), k = p.kind || "dot";
    if (k === "black" || k === "white") return <circle cx={X} cy={Y} r={U * 0.36} fill={k === "black" ? "#1F2937" : "#FFFFFF"} stroke="#1F2937" strokeWidth="2" />;
    if (k === "x") return <g stroke={p.color || "#B91C1C"} strokeWidth="3"><line x1={X - 8} y1={Y - 8} x2={X + 8} y2={Y + 8} /><line x1={X - 8} y1={Y + 8} x2={X + 8} y2={Y - 8} /></g>;
    if (k === "ring") return <circle cx={X} cy={Y} r={11} fill="none" stroke={p.color || "#1D4ED8"} strokeWidth="3" strokeDasharray={p.dash ? "4 3" : null} />;
    if (k === "check") return <g><circle cx={X} cy={Y} r={9} fill="#15803D" /><path d={`M${X - 4} ${Y} l3 3 l5 -6`} stroke="#fff" strokeWidth="2.4" fill="none" /></g>;
    if (k === "bad") return <g><circle cx={X} cy={Y} r={9} fill="#B91C1C" /><path d={`M${X - 4} ${Y - 4} l8 8 M${X + 4} ${Y - 4} l-8 8`} stroke="#fff" strokeWidth="2.4" /></g>;
    if (k === "inter") return <circle cx={X} cy={Y} r={9} fill="#fff" stroke="#1F2937" strokeWidth="4" />;
    return <circle cx={X} cy={Y} r={p.r || 8} fill={p.color || "#1D4ED8"} stroke="#fff" strokeWidth="2.5" />;
  };
  return (
    <div className={`board ${wood ? "board-wood" : ""}`}>
      <svg ref={ref} viewBox={`0 0 ${SIZE} ${SIZE}`} onClick={tap} style={{ cursor: onTap ? "crosshair" : "default" }}>
        {grid}
        <line x1={cx(-R)} y1={cy(0)} x2={cx(R)} y2={cy(0)} stroke="#1F2937" strokeWidth="2.4" />
        <line x1={cx(0)} y1={cy(-R)} x2={cx(0)} y2={cy(R)} stroke="#1F2937" strokeWidth="2.4" />
        <text x={cx(R) + 6} y={cy(0) - 8} className="axl">x</text>
        <text x={cx(0) + 8} y={cy(R) + 4} className="axl">y</text>
        <text x={cx(0) - 7} y={cy(0) + 19} className="tick" textAnchor="end">O</text>
        {school && <g><text x={cx(school[0])} y={cy(school[1]) + 8} fontSize="22" textAnchor="middle">🏫</text></g>}
        {lines.map((l, i) => { const s = seg(l.e); return s && <line key={"l" + i} x1={cx(s[0][0])} y1={cy(s[0][1])} x2={cx(s[1][0])} y2={cy(s[1][1])} stroke={l.color || "#C2410C"} strokeWidth={l.width || 5} strokeDasharray={l.dash || null} opacity={l.op || 0.8} strokeLinecap="round" />; })}
        {segs.map((l, i) => <line key={"s" + i} x1={cx(l.p[0])} y1={cy(l.p[1])} x2={cx(l.q[0])} y2={cy(l.q[1])} stroke={l.color || "#94A3B8"} strokeWidth={l.width || 2} strokeDasharray={l.dash || "6 5"} opacity={l.op || 0.8} />)}
        {pts.map((p, i) => <Fragment key={"p" + i}>{P(p)}{p.label && <text x={cx(p.x) + (p.lx || 12)} y={cy(p.y) + (p.ly || -12)} className="plabel" fill={p.lc || "#1F2937"}>{p.label}</text>}</Fragment>)}
        {children && children({ cx, cy, U })}
        <g pointerEvents="none">{ticks}</g>
      </svg>
      {guide && <div className="board-guide">{guide}</div>}
    </div>
  );
}
// 經過兩點的直線方程式
export const lineThrough = (p, q) => { const a = q[1] - p[1], b = p[0] - q[0]; return { a, b, c: a * p[0] + b * p[1] }; };

// 點錯位置時的迷思回饋
export const placeFeedback = (x, y, tx, ty) => {
  if (near(x, ty) && near(y, tx) && !near(tx, ty)) return `你點到的是 ${ptxt(x, y)}。x 和 y 是不是放反了？先左右走 x，再上下走 y。`;
  if (!near(tx, 0) && !near(ty, 0) && ((near(x, tx) && near(y, 0)) || (near(x, 0) && near(y, ty)))) return `你點到 ${ptxt(x, y)}，只照顧到其中一個坐標。${ptxt(tx, ty)} 是「一個點」：要同時往左右走 ${txt(tx)}、往上下走 ${txt(ty)}。`;
  if (!near(x, tx)) return `從原點出發，x 是 ${txt(tx)}：要往${tx >= 0 ? "右" : "左"}數 ${txt(Math.abs(tx))} 格，再數一次看看。`;
  return `x 的位置對了。y 是 ${txt(ty)}：要往${ty >= 0 ? "上" : "下"}數 ${txt(Math.abs(ty))} 格。`;
};

// ---------- 版面 ----------
// 左欄（題目區）自動放大字級，填滿與右邊坐標平面一樣的高度
export const Stage = ({ task, board }) => {
  const sec = React.useRef(null), inn = React.useRef(null), gr = React.useRef(null);
  useEffect(() => {
    const S = sec.current, I = inn.current, G = gr.current; if (!S || !I || !G || typeof ResizeObserver === "undefined") return;
    let raf = 0, busy = false;
    const fit = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      if (busy) return; busy = true;
      const twoCol = Math.abs(S.getBoundingClientRect().top - G.getBoundingClientRect().top) < 2 && document.body.classList.contains("lvl-mode");
      let z = 1;
      if (twoCol) {
        const cs = getComputedStyle(S), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
        const scr = S.getBoundingClientRect().height / (S.offsetHeight || 1);   // 外層縮放比例
        const BD = G.firstElementChild || G;   // 以坐標平面本身的高度為準（graph 欄會被拉高）
        const avail = BD.getBoundingClientRect().height / scr - pad;
        const hAt = v => { I.style.zoom = v; return I.getBoundingClientRect().height / scr; };
        let lo = 0.72, hi = 2.1;
        if (hAt(lo) >= avail) z = lo;
        else if (hAt(hi) <= avail) z = hi;
        else { for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (hAt(m) <= avail) lo = m; else hi = m; } z = lo; }
      }
      I.style.zoom = z;
      busy = false;
    }); };
    fit();
    const ro = new ResizeObserver(() => { if (!busy) fit(); });
    ro.observe(G); ro.observe(I); if (G.firstElementChild) ro.observe(G.firstElementChild);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return <div className="stage"><section className="task card" ref={sec}><div className="task-in" ref={inn}>{task}</div></section><section className="graph" ref={gr}>{board === null ? <Scratch /> : board}</section></div>;
};
// 計算題：右邊不放空白坐標平面，改成計算提示區（維持版面）
export const Scratch = () => <div className="board scratch"><div><b>✎ 這一題用「代入」計算</b><p>不需要畫圖。先在紙上把數字代進方程式，算好再填答案。</p></div></div>;
export const Steps = ({ list, cur }) => (
  <ol className="steps">{list.map((t, i) => <li key={t} className={i === cur ? "on" : i < cur ? "past" : ""}>{i < cur ? "✓ " : `${i + 1} `}{t}</li>)}</ol>
);
export const go = h => { location.hash = h; };
