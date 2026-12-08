import { React, useState, useEffect, Fragment, Board, Btn, Msg, Field, EqT, Pt, Stage, Steps, useSec, markDone, near, onEq, txt, ptxt, parseAns, eqStr, lineThrough, getStore, saveStore, queueResult, go, retakeTest, resetStore, lhs, mt, mpt, mathify } from "./core.jsx";

const COLORS = ["#1D4ED8", "#C2410C"];
export const NextBar = ({ next, label }) => next ? <div className="next"><Btn onClick={() => go("#/" + next)}>{label || "下一段"} →</Btn></div> : null;

// ---------------- 練習：找 n 組解並描點 ----------------
export function PlotPractice({ id, eq, n = 5, R = 8, next, intro }) {
  const [st, up, reset] = useSec(id, { pts: [], half: false, msg: null });
  const good = st.pts.filter(p => p.ok);
  const done = good.length >= n;
  useEffect(() => { if (done) markDone(id); }, [done]);
  const tap = (x, y) => {
    if (done) return;
    const i = st.pts.findIndex(p => near(p.x, x) && near(p.y, y));
    if (i >= 0) { up({ pts: st.pts.filter((_, j) => j !== i), msg: null }); return; }
    const ok = onEq(eq, x, y);
    up({ pts: [...st.pts.filter(p => p.ok), { x, y, ok }], msg: ok ? { ok: true, t: `${ptxt(x, y)} 是解。` } : { ok: false, t: `${ptxt(x, y)}：把 x = ${txt(x)}、y = ${txt(y)} 代入 ${lhs(eq)}，會等於 ${txt(eq.c)} 嗎？（點它可以拿掉）` } });
  };
  return <Stage task={<>
    <h2>{intro || "練習"}</h2>
    <p className="lead">任意找出 <EqT e={eq} /> 的 <b>{n} 組解</b>，點在坐標平面上。</p>
    <p className="sub">已找到 {Math.min(good.length, n)} / {n} 組</p>
    {good.length > 0 && <div className="chips">{good.map((p, i) => <span key={i} className="chip mf">x = {mt(p.x)}，y = {mt(p.y)}</span>)}</div>}
    <label className="chk"><input type="checkbox" checked={st.half} onChange={e => up({ half: e.target.checked })} /> 半格（x 或 y 可以是 ½）</label>
    <Msg m={st.msg} />
    {done && <><Msg m={{ ok: true, t: `${n} 組解都找到了。看看它們排成什麼形狀？` }} /><div className="row"><Btn kind="ghost" onClick={reset}>再做一次</Btn></div></>}
    <NextBar next={done && next} />
  </>} board={<Board R={R} half={st.half} onTap={tap} lines={done ? [{ e: eq, op: .5 }] : []} pts={st.pts.map(p => ({ ...p, kind: p.ok ? "dot" : "bad" }))} />} />;
}

// ---------------- 練習：畫出一條或兩條直線（每條兩點） ----------------
export function LinesPractice({ id, eqs, R = 8, next, intro, hint, needHalf }) {
  const [st, up, reset] = useSec(id, { pts: eqs.map(() => []), half: !!needHalf, msg: null });
  const k = st.pts.findIndex(a => a.length < 2);
  const done = k < 0;
  useEffect(() => { if (done) markDone(id); }, [done]);
  const tap = (x, y) => {
    if (done) return;
    const e = eqs[k];
    if (st.pts[k].some(p => near(p[0], x) && near(p[1], y))) { up({ msg: { ok: false, t: "這個點已經點過了，再找另一個解。" } }); return; }
    if (onEq(e, x, y)) {
      const np = st.pts.map((a, i) => i === k ? [...a, [x, y]] : a);
      up({ pts: np, msg: { ok: true, t: np[k].length === 2 ? `兩個解決定一條直線：${eqStr(e)} 畫好了。` : `${ptxt(x, y)} 是解，再找一個。` } });
    } else up({ msg: { ok: false, t: hint ? hint(e, x, y) : `你點的是 ${ptxt(x, y)}。代入 ${lhs(e)}，會等於 ${txt(e.c)} 嗎？` } });
  };
  return <Stage task={<>
    <h2>{intro || "練習"}</h2>
    {eqs.map((e, i) => <p key={i} className="lead">{eqs.length > 1 && <span className="tag" style={{ background: COLORS[i] }}>{i + 1}</span>} 找出 <EqT e={e} color={COLORS[i]} /> 的兩組解，畫出它的圖形。{st.pts[i].length === 2 && " ✔"}</p>)}
    {!done && <p className="sub">現在畫：<EqT e={eqs[k]} />（已點 {st.pts[k].length} / 2）</p>}
    <label className="chk"><input type="checkbox" checked={st.half} onChange={e => up({ half: e.target.checked })} /> 半格（x 或 y 可以是 ½）</label>
    {!done && <button className="link" onClick={() => up({ msg: { ok: true, t: eqs[k].a === 0 ? "這條線上的點，y 都一樣。先化成 y = ?" : eqs[k].b === 0 ? "這條線上的點，x 都一樣。先化成 x = ?" : "最好算的兩個解：讓 x = 0 算 y，或讓 y = 0 算 x。算出分數時，也可以改代別的整數。" } })}>需要提示</button>}
    <Msg m={st.msg} />
    {done && <div className="row"><Btn kind="ghost" onClick={reset}>再做一次</Btn></div>}
    <NextBar next={done && next} />
  </>} board={<Board R={R} half={st.half} onTap={tap} lines={eqs.map((e, i) => st.pts[i].length === 2 ? { e, color: COLORS[i] } : null).filter(Boolean)} pts={st.pts.flatMap((a, i) => a.map(p => ({ x: p[0], y: p[1], color: COLORS[i] })))} />} />;
}

// ---------------- 練習：數值題（逐題，含引導） ----------------
export function NumPractice({ id, q, fields, hints, explain, next, intro, board }) {
  const [st, up, reset] = useSec(id, { v: {}, ok: false, tries: 0, msg: null });
  const check = () => {
    const allOk = fields.every(f => near(parseAns(st.v[f.k]), f.ans));
    if (allOk) { up({ ok: true, msg: { ok: true, t: explain } }); markDone(id); }
    else { const h = hints[Math.min(st.tries, hints.length - 1)]; up({ tries: st.tries + 1, msg: { ok: false, t: h } }); }
  };
  return <Stage task={<>
    <h2>{intro || "練習"}</h2>
    <div className="lead">{q}</div>
    <div className="row wrap">{fields.map(f => <span key={f.k} className="frow"><span className="mf big">{f.label} =</span><Field label={f.label} value={st.v[f.k] || ""} onChange={v => up(s => ({ v: { ...s.v, [f.k]: v }, msg: null }))} ok={st.ok} /></span>)}</div>
    {!st.ok && <div className="row"><Btn kind="dark" onClick={check}>檢查</Btn></div>}
    <Msg m={st.msg} />
    {st.ok && <div className="row"><Btn kind="ghost" onClick={reset}>再做一次</Btn></div>}
    <NextBar next={st.ok && next} />
  </>} board={board || <Board R={8} />} />;
}

// ======================= 測驗 =======================
export const ITEM_TOPIC = {
  i1: "找解並描點（主題Ⅰ、Ⅱ）", i2: "用兩個解畫直線（主題Ⅲ）", i3: "水平線與鉛垂線（主題Ⅳ）", i4: "畫兩條直線（主題Ⅴ、Ⅵ）",
  i5: "點在線上，求係數", i6: "通過原點", i7: "點在線上，求坐標", i8: "聯立方程式的解，求係數"
};
const E = (a, b, c, show) => ({ a, b, c, ...(show ? { show } : {}) });
export const TESTS = {
  pre: { title: "前測", items: [
    { id: "i1", type: "plot", eq: E(1, -2, 0), n: 5, q: <>任意找出二元一次方程式 <EqT e={E(1, -2, 0)} /> 的五組解，並將它們畫到坐標平面上。</> },
    { id: "i2", type: "lines", eqs: [E(2, -1, 1)], q: <>任意找出 <EqT e={E(2, -1, 1)} /> 的二組解，並畫出它的圖形。</> },
    { id: "i3", type: "lines", eqs: [E(1, 0, 2), E(0, 1, -3)], q: <>在坐標平面上，畫出 <EqT e={E(1, 0, 2)} /> 與 <EqT e={E(0, 1, -3)} /> 的圖形。</> },
    { id: "i4", type: "lines", eqs: [E(1, 2, -6), E(1, -3, -1)], q: <>在坐標平面上，分別畫出 <EqT e={E(1, 2, -6)} /> 與 <EqT e={E(1, -3, -1)} /> 的圖形。</> },
    { id: "i5", type: "num", fields: [{ k: "a", label: "a", ans: 6 }], q: <>已知 (1, 1) 在二元一次方程式 <i className="mf">ax</i> + 3<i className="mf">y</i> = 9 上，求 a。</> },
    { id: "i6", type: "num", fields: [{ k: "b", label: "b", ans: 0 }], q: <>已知二元一次方程式 <i className="mf">x</i> + 5<i className="mf">y</i> = <i className="mf">b</i> 通過原點，求 b。</> },
    { id: "i7", type: "num", fields: [{ k: "c", label: "c", ans: 6 }], q: <>已知 (c, 1) 在二元一次方程式 <EqT e={E(1, -2, 4)} /> 的圖形上，求 c。</> },
    { id: "i8", type: "num", fields: [{ k: "a", label: "a", ans: -1 }, { k: "b", label: "b", ans: 1 }], q: <>已知 (2, 1) 是聯立方程式 <i className="mf">x</i> + <i className="mf">ay</i> = 1、<i className="mf">bx</i> + <i className="mf">y</i> = 3 的解，求 a、b。</> }
  ] },
  "post/a": { title: "後測 A（第 1–2 節）", items: [
    { id: "i1", type: "plot", eq: E(2, 1, 0), n: 5, q: <>任意找出二元一次方程式 <EqT e={E(2, 1, 0)} /> 的五組解，並將它們畫到坐標平面上。</> },
    { id: "i5", type: "num", fields: [{ k: "a", label: "a", ans: 3 }], q: <>已知 (2, 0) 在二元一次方程式 <i className="mf">ax</i> + 2<i className="mf">y</i> = 6 上，求 a。</> },
    { id: "i6", type: "num", fields: [{ k: "b", label: "b", ans: 0 }], q: <>已知二元一次方程式 2<i className="mf">x</i> − <i className="mf">y</i> + <i className="mf">b</i> = 0 通過原點，求 b。</> },
    { id: "i7", type: "num", fields: [{ k: "c", label: "c", ans: -1 }], q: <>已知 (1, c) 在二元一次方程式 <EqT e={E(1, -3, 4)} /> 的圖形上，求 c。</> },
    { id: "i8", type: "num", fields: [{ k: "a", label: "a", ans: -1 }, { k: "b", label: "b", ans: 1 }], q: <>已知 (2, 1) 是聯立方程式 <i className="mf">x</i> + <i className="mf">ay</i> = 1、<i className="mf">bx</i> + <i className="mf">y</i> = 3 的解，求 a、b。</> }
  ] },
  "post/b": { title: "後測 B（第 3 節）", items: [
    { id: "i2", type: "lines", eqs: [E(1, -1, 3)], q: <>任意找出 <EqT e={E(1, -1, 3)} /> 的二組解，並畫出它的圖形。</> }
  ] },
  "post/c": { title: "後測 C（第 4 節）", items: [
    { id: "i3", type: "lines", eqs: [E(1, 0, -4), E(0, 1, 5)], q: <>在坐標平面上，畫出 <EqT e={E(1, 0, -4)} /> 與 <EqT e={E(0, 1, 5)} /> 的圖形。</> }
  ] },
  "post/d": { title: "後測 D（第 6 節）", items: [
    { id: "i4", type: "lines", eqs: [E(2, 1, 1), E(1, -1, -4)], q: <>在坐標平面上，分別畫出 <EqT e={E(2, 1, 1)} /> 與 <EqT e={E(1, -1, -4)} /> 的圖形。</> }
  ] }
};
export const gradeItem = (it, a) => {
  if (!a) return false;
  if (it.type === "plot") { const P = a.pts || []; return P.length >= it.n && P.every(p => onEq(it.eq, p[0], p[1])); }
  if (it.type === "lines") return it.eqs.every((e, i) => { const P = (a.lines || [])[i] || []; return P.length === 2 && P.every(p => onEq(e, p[0], p[1])); });
  if (it.type === "num") return it.fields.every(f => near(parseAns((a.v || {})[f.k]), f.ans));
  return false;
};
const answered = (it, a) => {
  if (!a) return false;
  if (it.type === "plot") return (a.pts || []).length >= it.n;
  if (it.type === "lines") return it.eqs.every((_, i) => ((a.lines || [])[i] || []).length === 2);
  return it.fields.every(f => (a.v || {})[f.k]);
};

export function StudentForm({ onDone }) {
  const S = getStore();
  const [f, setF] = useState(S.student || { cls: "", seat: "", name: "" });
  const ok = f.cls.trim() && f.seat.trim();
  return <div className="card narrow">
    <h2>先填寫你的資料</h2>
    <p className="sub">前測、後測的結果會傳給老師。</p>
    <label className="lbl">班級<input value={f.cls} onChange={e => setF({ ...f, cls: e.target.value })} placeholder="例如 701" /></label>
    <label className="lbl">座號<input value={f.seat} inputMode="numeric" onChange={e => setF({ ...f, seat: e.target.value })} placeholder="例如 12" /></label>
    <label className="lbl">姓名（可不填）<input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
    <div className="row"><Btn disabled={!ok} onClick={() => { S.student = { cls: f.cls.trim(), seat: f.seat.trim(), name: f.name.trim() }; if (!S.device) S.device = Math.random().toString(36).slice(2, 10); saveStore(); onDone(); }}>確定</Btn></div>
  </div>;
}

export function TestPage({ tid, next }) {
  const T = TESTS[tid];
  const S = getStore();
  const [, force] = useState(0);
  const [st, up] = useSec("test:" + tid, { i: 0, ans: {}, half: false, line: 0, confirm: false });
  const saved = S.tests[tid];
  if (!S.student) return <StudentForm onDone={() => force(t => t + 1)} />;
  if (saved && saved.done) return <TestResult tid={tid} next={next} />;
  const it = T.items[st.i];
  const a = st.ans[it.id] || {};
  const setA = patch => up(s => ({ ans: { ...s.ans, [it.id]: { ...(s.ans[it.id] || {}), ...patch } } }));
  const tap = (x, y) => {
    if (it.type === "plot") {
      const P = a.pts || [];
      const i = P.findIndex(p => near(p[0], x) && near(p[1], y));
      if (i >= 0) setA({ pts: P.filter((_, j) => j !== i) });
      else if (P.length < it.n) setA({ pts: [...P, [x, y]] });
    } else if (it.type === "lines") {
      const L = (a.lines || it.eqs.map(() => [])).map(z => [...z]);
      const cur = L[st.line] || [];
      const i = cur.findIndex(p => near(p[0], x) && near(p[1], y));
      if (i >= 0) cur.splice(i, 1); else if (cur.length < 2) cur.push([x, y]);
      L[st.line] = cur; setA({ lines: L });
      if (cur.length === 2 && st.line < it.eqs.length - 1 && (L[st.line + 1] || []).length < 2) up({ line: st.line + 1 });
    }
  };
  const submit = () => {
    const items = {}; let score = 0;
    T.items.forEach(t => { const g = gradeItem(t, st.ans[t.id]); items[t.id] = g ? 1 : 0; score += g ? 1 : 0; });
    S.tests[tid] = { done: true, items, score, total: T.items.length, ans: st.ans, at: Date.now() };
    saveStore();
    queueResult({ kind: "test", test: tid, cls: S.student.cls, seat: S.student.seat, name: S.student.name, device: S.device, items, score, total: T.items.length, answers: st.ans, ts: new Date().toISOString() });
    markDone(tid);
    force(t => t + 1);
  };
  const allAns = T.items.every(t => answered(t, st.ans[t.id]));
  let board = <Board R={8} />;
  if (it.type === "plot") board = <Board R={8} half={st.half} onTap={tap} pts={(a.pts || []).map(p => ({ x: p[0], y: p[1], color: "#1F2937" }))} />;
  if (it.type === "lines") {
    const L = a.lines || it.eqs.map(() => []);
    board = <Board R={8} half={st.half} onTap={tap}
      lines={L.map((P, i) => P.length === 2 && !(near(P[0][0], P[1][0]) && near(P[0][1], P[1][1])) ? { e: lineThrough(P[0], P[1]), color: COLORS[i], op: .7 } : null).filter(Boolean)}
      pts={L.flatMap((P, i) => P.map(p => ({ x: p[0], y: p[1], color: COLORS[i] })))} />;
  }
  return <Stage task={<>
    <div className="testhead"><span className="badge">{T.title}</span><span className="sub">第 {st.i + 1} / {T.items.length} 題　・作答時不會顯示對錯</span></div>
    <div className="lead">{it.q}</div>
    {it.type === "plot" && <p className="sub">點坐標平面放點；再點一次可以拿掉。已放 {(a.pts || []).length} / {it.n} 個點。</p>}
    {it.type === "lines" && <>
      <p className="sub">每條線點兩個點，系統會幫你連成直線；再點一次可以拿掉。</p>
      {it.eqs.length > 1 && <div className="row wrap">{it.eqs.map((e, i) => <button key={i} className={`seg ${st.line === i ? "seg-on" : ""}`} style={{ borderColor: COLORS[i] }} onClick={() => up({ line: i })}>正在畫：<EqT e={e} color={COLORS[i]} />（{((a.lines || [])[i] || []).length}/2）</button>)}</div>}
    </>}
    {it.type === "num" && <div className="row wrap">{it.fields.map(f => <span key={f.k} className="frow"><span className="mf big">{f.label} =</span><Field label={f.label} value={(a.v || {})[f.k] || ""} onChange={v => setA({ v: { ...(a.v || {}), [f.k]: v } })} /></span>)}</div>}
    {it.type !== "num" && <label className="chk"><input type="checkbox" checked={st.half} onChange={e => up({ half: e.target.checked })} /> 半格（x 或 y 可以是 ½）</label>}
    <div className="row">
      <Btn kind="ghost" disabled={st.i === 0} onClick={() => up({ i: st.i - 1, line: 0 })}>← 上一題</Btn>
      {st.i < T.items.length - 1 ? <Btn onClick={() => up({ i: st.i + 1, line: 0 })}>下一題 →</Btn> :
        (allAns || st.confirm ? <Btn kind="dark" onClick={submit}>交卷</Btn> : <Btn kind="dark" onClick={() => up({ confirm: true })}>交卷</Btn>)}
    </div>
    {st.confirm && !allAns && <Msg m={{ ok: false, t: "還有題目沒做完。確定要交卷，請再按一次「交卷」。" }} />}
    <div className="dots">{T.items.map((t, i) => <button key={t.id} className={`dot ${i === st.i ? "dot-on" : ""} ${answered(t, st.ans[t.id]) ? "dot-ans" : ""}`} onClick={() => up({ i, line: 0 })}>{i + 1}</button>)}</div>
  </>} board={board} />;
}

export function TestResult({ tid, next }) {
  const S = getStore(); const r = S.tests[tid]; const T = TESTS[tid];
  const pre = S.tests.pre;
  return <div className="card narrow">
    <h2>{T.title} 已交卷 ✔</h2>
    {tid === "pre" ? <>
      <p className="lead">前測完成！前測是為了知道你現在會什麼，不會的也沒關係，接下來的課程會一步一步學。</p>
    </> : <>
      <p className="lead">得分 {r.score} / {r.total}。和前測對照：</p>
      <table className="cmp"><thead><tr><th>題目</th><th>前測</th><th>這次</th></tr></thead><tbody>
        {T.items.map(t => <tr key={t.id}><td>{ITEM_TOPIC[t.id]}</td><td>{pre ? (pre.items[t.id] ? "✓ 對" : "✗ 錯") : "未做"}</td><td><b>{r.items[t.id] ? "✓ 對" : "✗ 錯"}</b></td></tr>)}
      </tbody></table>
    </>}
    <p className="sub">{S.outbox.length ? "結果暫存在這台裝置，連上網路後會自動傳給老師。" : "結果已傳給老師。"}{S.student ? `（作答者：${S.student.cls} 班 ${S.student.seat} 號${S.student.name ? " " + S.student.name : ""}）` : ""}</p>
    <NextBar next={next} label="繼續" />
    <div className="row wrap retake">
      <Btn kind="ghost" onClick={() => { if (confirm(`要重新做「${T.title}」嗎？\n重新交卷後，老師的看板會以最新這一次為準。`)) { retakeTest(tid); location.reload(); } }}>↻ 重新做{T.title}</Btn>
      <Btn kind="ghost" onClick={() => { if (confirm("要換另一位同學使用這台裝置嗎？\n會清除這台裝置上的作答進度和班級座號（已傳給老師的不受影響）。")) { resetStore(false); location.hash = "#/pre"; location.reload(); } }}>👤 換一位同學作答</Btn>
    </div>
  </div>;
}
