import { React, useState, useEffect, useMemo, Fragment, Board, Btn, Msg, Field, EqT, Pt, Num, Stage, Steps, useSec, markDone, near, onEq, txt, dtxt, ptxt, parseAns, eqStr, solve, yOf, xOf, lhs, E, go, subMsg, gtxt, badFormat, shuffle, mathify } from "./core.jsx";
import { NextBar } from "./engines.jsx";

const B = "#1D4ED8", Rd = "#C2410C";
const COL = [B, Rd];
const NAME = ["藍線", "橘線"];
const halfPts = (e, R) => { const o = []; for (let i = -2 * R; i <= 2 * R; i++) { const t = i / 2; if (e.b !== 0) { const y = yOf(e, t); if (Math.abs(y) <= R && near(y * 2, Math.round(y * 2))) o.push([t, y]); } else { const x = xOf(e, t); if (Math.abs(x) <= R && near(x * 2, Math.round(x * 2))) o.push([x, t]); } } return o; };

// ---------- 畫兩條線（學生點兩個解） ----------
function useDraw(st, up, eqs, names) {
  const k = !st.d0done ? 0 : !st.d1done ? 1 : null;
  const tap = (x, y) => {
    if (k === null) return;
    const e = eqs[k], key = "d" + k, P = st[key] || [];
    if (P.some(p => near(p[0], x) && near(p[1], y))) return up({ msg: { ok: false, t: "這個點已經點過了，再找另一個解。" } });
    if (onEq(e, x, y)) { const np = [...P, [x, y]]; up({ [key]: np, [key + "done"]: np.length >= 2, msg: { ok: true, t: np.length >= 2 ? `兩個解決定一條直線，${names[k]}畫好了。` : `${ptxt(x, y)} 是解，再找一個。` } }); }
    else up({ msg: { ok: false, t: `你點的是 ${ptxt(x, y)}。${subMsg(e, x, y)}` } });
  };
  const task = k !== null ? <>
    <p className="lead">在坐標平面上點出 <b style={{ color: COL[k] }}>{names[k]}</b> <EqT e={eqs[k]} color={COL[k]} /> 的<b>兩個解</b>。</p>
    <p className="sub">已點 {(st["d" + k] || []).length} / 2（可以點在格子點或半格上）</p>
    <button className="link hintbtn" onClick={() => up({ msg: { tip: true, t: eqs[k].a === 0 ? "這條線上的點 y 都一樣，y 是多少？" : eqs[k].b === 0 ? "這條線上的點 x 都一樣，x 是多少？" : "最好算的解：讓 x = 0 算 y，或讓 y = 0 算 x。" } })}>💡 需要提示</button>
  </> : null;
  const pts = k !== null ? [0, 1].flatMap(i => (st["d" + i] || []).map(p => ({ x: p[0], y: p[1], color: COL[i] }))) : [];
  const lines = [0, 1].filter(i => st["d" + i + "done"]).map(i => ({ e: eqs[i], color: COL[i], op: .65 }));
  return { k, tap, task, pts, lines, done: k === null };
}

// ---------- 拖動觀察：同一個 x 上兩點的差 ----------
function slideInfo(eqs, s) {
  const useY = eqs[0].b === 0 || eqs[1].b === 0;
  const at = v => useY ? [[xOf(eqs[0], v), v], [xOf(eqs[1], v), v]] : [[v, yOf(eqs[0], v)], [v, yOf(eqs[1], v)]];
  const diff = v => { const [p, q] = at(v); return useY ? p[0] - q[0] : p[1] - q[1]; };
  return { useY, at, diff, skip: useY && (eqs[0].a === 0 || eqs[1].a === 0) };
}
function SlidePanel({ eqs, st, up, R, snap }) {
  const I = slideInfo(eqs, st.s);
  const v = I.useY ? "y" : "x", o = I.useY ? "x" : "y";
  useEffect(() => {
    if (st.found) return;
    const d0 = I.diff(st.s);
    if (Math.abs(d0) < 1e-7) return up({ found: { type: "zero", v: st.s } });
    for (const nb of [st.s - .1, st.s + .1]) {
      const n = Math.round(nb * 10) / 10; if (Math.abs(n) > R) continue;
      const d1 = I.diff(n);
      if (Math.abs(d1) > 1e-7 && Math.sign(d1) !== Math.sign(d0)) return up({ found: { type: "between", lo: Math.min(st.s, n), hi: Math.max(st.s, n) } });
    }
  }, [st.s]);
  const rows = []; for (let k = -2 * R; k / 2 < st.s - 1e-9; k++) rows.push(k / 2); rows.push(st.s);
  const show = rows.slice(-6).reverse().map(x => { const [p, q] = I.at(x); return { x, b: I.useY ? p[0] : p[1], r: I.useY ? q[0] : q[1], d: I.diff(x) }; });
  const D = x => <span className="mf">{isFinite(x) ? (Math.round(x * 100) / 100).toString().replace("-", "−") : "—"}</span>;
  return <>
    <p className="lead">在同一個 <i className="mf">{v}</i> 上，藍線、橘線各有一個點。拖動滑桿，看兩點的 <i className="mf">{o}</i> 相差多少。</p>
    <table className="tbl"><thead><tr><th><i>{v}</i></th><th style={{ color: B }}>藍線的 <i>{o}</i></th><th style={{ color: Rd }}>橘線的 <i>{o}</i></th><th>相差（藍 − 橘）</th></tr></thead>
      <tbody>{show.map((r, i) => <tr key={i} className={i === 0 ? "cur" : ""}><td>{D(r.x)}</td><td style={{ color: B }}>{D(r.b)}</td><td style={{ color: Rd }}>{D(r.r)}</td><td className={Math.abs(r.d) < 1e-7 ? "zero" : ""}>{D(r.d)}</td></tr>)}</tbody></table>
    <div className="slider"><span className="mf big nowrap"><i>{v}</i> = {dtxt(st.s)}</span><input aria-label="拖動" type="range" min={-R} max={R} step="0.1" value={st.s} onChange={e => { let v = Math.round(parseFloat(e.target.value) * 10) / 10;
      // 交點剛好在 0.1 的刻度上時（主題Ⅴ），滑到附近就吸過去，不必剛好停在那一格
      if (snap) { const a = I.diff(0), b = I.diff(1) - a; if (Math.abs(b) > 1e-9) { const z = -a / b; if (near(Math.round(z * 10) / 10, z) && Math.abs(v - z) <= 0.35) v = Math.round(z * 10) / 10; } }
      up({ s: v }); }} /></div>
    {st.found && <Msg m={{ ok: true, t: st.found.type === "zero" ? `相差變成 0，兩點重合了！在 ${v} = ${dtxt(st.found.v)}。` : `${v} = ${dtxt(st.found.lo)} 時相差是${I.diff(st.found.lo) > 0 ? "正" : "負"}的，${v} = ${dtxt(st.found.hi)} 時變成${I.diff(st.found.hi) > 0 ? "正" : "負"}的：兩點在這中間交錯而過，但滑桿每次只走 0.1，找不到剛好重合的位置！` }} />}
  </>;
}
const slidePts = (eqs, s, R) => { const I = slideInfo(eqs, s); if (I.skip) return { pts: [], segs: [] }; const P = I.at(s); return { pts: P.filter(p => Math.abs(p[0]) <= R + .5 && Math.abs(p[1]) <= R + .5).map((p, i) => ({ x: p[0], y: p[1], color: COL[i], r: 10 })), segs: [{ p: I.useY ? [-R, s] : [s, -R], q: I.useY ? [R, s] : [s, R] }] }; };

// 目測：點得太遠就請學生再看一次
const guessTap = (eqs, up) => (x, y) => { const P = solve(eqs[0], eqs[1]); if (Math.hypot(x - P.x, y - P.y) > 1.6) return up({ msg: { ok: false, t: `你點的 (${gtxt(x).replace("-", "−")}, ${gtxt(y).replace("-", "−")}) 離兩條線相交的地方有點遠。看看藍線和橘線在哪裡碰在一起，再點一次。` } }); up({ guess: [x, y], msg: null }); };
const GuessTxt = ({ g }) => <b className="mf amber nowrap">({mathify(gtxt(g[0]))}, {mathify(gtxt(g[1]))})</b>;

// ---------- 代數求解輸入 ----------
function SolveBox({ eqs, st, up, label = "交點" }) {
  const P = solve(eqs[0], eqs[1]);
  const check = () => {
    const x = parseAns(st.sx), y = parseAns(st.sy);
    if (badFormat(st.sx) || badFormat(st.sy)) return up({ msg: { ok: false, t: "有一格的寫法看不懂。整數直接打；分數用「分數」鍵，例如 4/3；負數用「±」鍵。" } });
    if (isNaN(x) || isNaN(y)) return up({ msg: { ok: false, t: "x 和 y 都要填完整的數（分數可按「分數」鍵）。" } });
    if (near(x, P.x) && near(y, P.y)) return up({ solved: true, msg: { ok: true, t: "算出來了！" } });
    if (Math.abs(x - P.x) < 0.01 && Math.abs(y - P.y) < 0.01) return up({ msg: { ok: false, t: "很接近了！但小數只是近似值，代回去不會剛好成立。精確的答案請用「分數」鍵填。" } });
    const o1 = onEq(eqs[0], x, y), o2 = onEq(eqs[1], x, y);
    up({ msg: { ok: false, t: o1 && !o2 ? "你的答案讓藍線的式子成立，但橘線的呢？代回去檢查看看。" : !o1 && o2 ? "你的答案讓橘線的式子成立，但藍線的呢？代回去檢查看看。" : "把答案代回兩個式子，左邊會等於右邊嗎？可以用加減消去法或代入消去法再算一次。" } });
  };
  return <>
    <p className="lead">用加減消去法或代入消去法，解這組聯立方程式（分數用「分數」鍵）。</p>
    <div className="row wrap"><span className="mf big"><i>x</i> =</span><Field label="x 的值" value={st.sx || ""} ok={st.solved} onChange={v => up({ sx: v, msg: null })} /><span className="mf big"><i>y</i> =</span><Field label="y 的值" value={st.sy || ""} ok={st.solved} onChange={v => up({ sy: v, msg: null })} />
      {!st.solved && <Btn kind="dark" onClick={check}>檢查</Btn>}</div>
  </>;
}
const SysT = ({ eqs, tags }) => <div className="sys"><span className="brace">{"{"}</span><div>{eqs.map((e, i) => <div key={i}>{tags && <small className="tagt">{tags[i]}</small>}<EqT e={e} color={COL[i]} /></div>)}</div></div>;

// ======================= 主題Ⅴ =======================
const MOD = [E(1, -1, 1), E(2, 1, 5)];
export function T5({ next }) {
  const [st, up, reset] = useSec("t5", { step: 0, s: -5, found: null, guess: null, ex: "", ey: "", estOk: false, msg: null });
  const D = useDraw(st, up, MOD, NAME);
  const steps = ["畫兩條線", "目測交點", "拖動觀察", "交點坐標"];
  useEffect(() => { if (st.estOk) markDone("t5"); }, [st.estOk]);
  let task = null, bpts = [], bsegs = [], onTap = null, free = false;
  if (st.step === 0) { task = D.task || <><p className="lead">兩條線都畫好了。它們會相交嗎？</p><div className="row wrap"><Btn kind="ghost" onClick={() => up({ step: 1, msg: null })}>會，有一個交點</Btn><Btn kind="ghost" onClick={() => up({ msg: { ok: false, t: "看看圖：藍線和橘線有沒有碰在一起？" } })}>不會相交</Btn></div></>; onTap = D.tap; bpts = D.pts; }
  if (st.step === 1) { task = !st.guess ? <p className="lead">👆 用眼睛估計，點出兩條線的交點大約在哪裡。</p> : <><p className="lead">你目測的交點大約是 <GuessTxt g={st.guess} />。不確定是不是剛好？拖動來觀察。</p><div className="row"><Btn onClick={() => up({ step: 2, msg: null })}>拖動來觀察 →</Btn><Btn kind="ghost" onClick={() => up({ guess: null })}>重新點</Btn></div></>; onTap = !st.guess ? guessTap(MOD, up) : null; free = true; }
  if (st.step === 2) { task = <><SlidePanel eqs={MOD} st={st} up={up} R={5} snap />{st.found && <div className="row"><Btn onClick={() => up({ step: 3, msg: null })}>下一步 →</Btn></div>}</>; const sp = slidePts(MOD, st.s, 5); bpts = sp.pts; bsegs = sp.segs; }
  if (st.step === 3) task = <>
    <p className="lead">兩條線上的點，往哪一個數對靠近？交點坐標是多少？</p>
    <div className="row wrap"><span className="mf big">(</span><Field label="交點 x" value={st.ex} ok={st.estOk} onChange={v => up({ ex: v, msg: null })} /><span className="mf big">,</span><Field label="交點 y" value={st.ey} ok={st.estOk} onChange={v => up({ ey: v, msg: null })} /><span className="mf big">)</span>
      {!st.estOk && <Btn kind="dark" onClick={() => near(parseAns(st.ex), 2) && near(parseAns(st.ey), 1) ? up({ estOk: true, msg: { ok: true, t: "兩條直線的解，都往 x = 2、y = 1 靠近：交點是 (2, 1)。(2, 1) 在 x − y = 1 上，也在 2x + y = 5 上。" } }) : up({ msg: { ok: false, t: "看看表格：相差變成 0 的那一列，x 和 y 各是多少？" } })}>檢查</Btn>}</div>
    {st.estOk && <p className="lead">下一節要問：交點 (2, 1) 會不會就是這組<b>聯立方程式的解</b>？</p>}
  </>;
  return <Stage task={<>
    <h2>主題Ⅴ　畫出聯立方程式的圖形</h2>
    <SysT eqs={MOD} />
    <Steps list={steps} cur={st.estOk ? 4 : st.step} />
    {task}
    <Msg m={st.msg} />
    {st.estOk && <div className="row"><Btn kind="ghost" onClick={reset}>重做主題Ⅴ</Btn></div>}
    <NextBar next={st.estOk && next} label="主題Ⅵ" />
  </>} board={<Board R={5} half={st.step === 0} freeTap={free} onTap={onTap} lines={st.step === 0 ? D.lines : MOD.map((e, i) => ({ e, color: COL[i], op: .65 }))}
    segs={bsegs} pts={[...bpts, ...(st.guess && st.step >= 1 ? [{ x: st.guess[0], y: st.guess[1], kind: "ring", color: "#B45309", dash: true, label: "目測", lc: "#B45309" }] : []), ...(st.estOk ? [{ x: 2, y: 1, kind: "inter", label: "(2, 1)" }] : [])]} />} />;
}

// ======================= 主題Ⅵ =======================
const FR = [E(2, 1, 4), E(1, -1, 0)]; // 交點 (4/3, 4/3)
export function T6({ next }) {
  const [st, up, reset] = useSec("t6", { stage: "solve", sx: "", sy: "", solved: false, s2: { sx: "", sy: "", solved: false }, sub: 0, msg: null });
  const eqs = st.stage === "solve" || st.stage === "same" ? MOD : FR;
  const stages = ["solve", "same", "frac", "why", "reverse", "done"];
  useEffect(() => { if (st.stage === "done") markDone("t6"); }, [st.stage]);
  // 選項順序每次打亂、長度相近，避免「第一個／最長的就是答案」
  const WHY = useMemo(() => shuffle([["它讓兩個式子都成立，所以同時在兩條線上", null], ["因為兩題的答案都剛好是整數", "第二題的解是 4/3，不是整數，但還是落在交點喔。"], ["因為我們把兩條線畫得很準", "畫圖一定有誤差；我們是用「代入會不會成立」來判斷點在不在線上。"]]), []);
  const REV = useMemo(() => shuffle([["一定是：交點在兩條線上，代入兩式都成立", null], ["不一定，要看兩條線畫得準不準", "交點在藍線上。主題Ⅱ學過：線上的點都是這條線方程式的解。橘線呢？"], ["只有交點是整數的時候才一定是", "主題Ⅱ學過：線上「每一點」都是解，分數坐標的點也一樣。"]]), []);
  const up2 = p => up(s => ({ s2: { ...s.s2, ...(typeof p === "function" ? p(s.s2) : p) }, ...(p.msg !== undefined ? { msg: p.msg } : {}) }));
  let task = null;
  if (st.stage === "solve") task = <><p className="lead">上一節看到兩直線交於 <b className="mf">(2, 1)</b>。(2, 1) 會不會也是聯立方程式的解？先把它解出來：</p><SolveBox eqs={MOD} st={st} up={up} />{st.solved && <div className="row"><Btn onClick={() => up({ stage: "same", msg: null })}>和交點比一比 →</Btn></div>}</>;
  if (st.stage === "same") task = <><p className="lead">你算出的解是 <b className="mf">(2, 1)</b>，圖上的交點也是 <b className="mf">(2, 1)</b>。</p><p className="lead">這是必然的，還是這一題湊巧？</p>
    <div className="row wrap"><Btn kind="ghost" onClick={() => up({ stage: "frac", msg: { ok: true, t: "那就換一組交點「看不準」的題目來檢驗！" } })}>一定是必然的</Btn><Btn kind="ghost" onClick={() => up({ stage: "frac", msg: { ok: true, t: "好，換一組交點「看不準」的題目來檢驗！" } })}>可能是湊巧</Btn></div></>;
  if (st.stage === "frac") task = <><p className="lead">右圖兩條線的交點，用眼睛看不出精確值。先算出聯立方程式的解：</p><SolveBox eqs={FR} st={st.s2} up={up2} />
    {st.s2.solved && <><p className="lead">你的解 <Pt x={4 / 3} y={4 / 3} /> 已經畫在圖上（黑色圓圈）。它落在哪裡？</p>
      <div className="row wrap"><Btn kind="ghost" onClick={() => up({ stage: "why", msg: null })}>剛好在兩條線的交點</Btn><Btn kind="ghost" onClick={() => up({ msg: { ok: false, t: "放大看看：黑色圓圈是不是同時在藍線和橘線上？" } })}>不在交點上</Btn></div></>}</>;
  if (st.stage === "why") task = <><p className="lead">為什麼聯立方程式的解，一定會落在交點？</p>
    <div className="col">{WHY.map(([t, m]) => <Btn key={t} kind="ghost" className="left" onClick={() => m ? up({ msg: { ok: false, t: m } }) : up({ stage: "reverse", msg: { ok: true, t: "對！解讓藍線的式子成立，所以在藍線上；也讓橘線的式子成立，所以在橘線上。同時在兩條線上的點，就是交點。" } })}>{t}</Btn>)}</div></>;
  if (st.stage === "reverse") task = <><p className="lead">反過來想：如果先看到兩直線的<b>交點</b>，它一定是聯立方程式的解嗎？</p>
    <div className="col">{REV.map(([t, m]) => <Btn key={t} kind="ghost" className="left" onClick={() => m ? up({ msg: { ok: false, t: m } }) : up({ stage: "done", msg: null })}>{t}</Btn>)}</div></>;
  if (st.stage === "done") task = <div className="concl"><p className="big">聯立方程式的解 ⇔ 兩直線的交點</p><p>兩條直線相交時，解一定是交點，交點也一定是解。以後畫聯立方程式的圖形，可以先算出解（交點），每條線再多找一個解，就能很快畫出兩條線。</p><div className="row"><Btn kind="ghost" onClick={reset}>重做主題Ⅵ</Btn></div></div>;
  const P = solve(eqs[0], eqs[1]);
  const showP = st.stage === "same" || st.stage === "solve" ? true : st.s2.solved || st.stage !== "frac";
  return <Stage task={<>
    <h2>主題Ⅵ　交點就是聯立方程式的解</h2>
    <SysT eqs={eqs} />
    <Steps list={["求解", "比較", "換一題", "為什麼", "反過來"]} cur={stages.indexOf(st.stage)} />
    {task}
    <Msg m={st.msg} />
    <NextBar next={st.stage === "done" && next} label="範例" />
  </>} board={<Board R={5} lines={eqs.map((e, i) => ({ e, color: COL[i], op: .65 }))} pts={showP ? [{ x: P.x, y: P.y, kind: "inter", label: st.stage === "solve" ? "(2, 1)" : null }] : []} />} />;
}

// ---------- 範例與練習：先求解，再各找一個解畫線 ----------
export function SolveDraw({ id, eqs, next, title, nextLabel }) {
  const [st, up, reset] = useSec(id, { sx: "", sy: "", solved: false, d0: [], d1: [], msg: null });
  const P = solve(eqs[0], eqs[1]);
  const k = !st.solved ? null : st.d0.length < 1 ? 0 : st.d1.length < 1 ? 1 : null;
  const done = st.solved && st.d0.length >= 1 && st.d1.length >= 1;
  useEffect(() => { if (done) markDone(id); }, [done]);
  const tap = (x, y) => {
    if (k === null) return;
    const e = eqs[k];
    if (near(x, P.x) && near(y, P.y)) return up({ msg: { ok: false, t: "這是交點，已經畫好了。再找這條線上的「另一個」解。" } });
    if (onEq(e, x, y)) up({ ["d" + k]: [[x, y]], msg: { ok: true, t: `${ptxt(x, y)} 是 ${eqStr(e)} 的解，連同交點畫出直線。` } });
    else up({ msg: { ok: false, t: `${ptxt(x, y)}：${subMsg(e, x, y)}` } });
  };
  return <Stage task={<>
    <h2>{title}</h2>
    <p className="lead">在坐標平面上畫出這兩個二元一次方程式的圖形。</p>
    <SysT eqs={eqs} />
    <Steps list={["先求解（交點）", "各找另一個解"]} cur={!st.solved ? 0 : done ? 2 : 1} />
    {!st.solved && <SolveBox eqs={eqs} st={st} up={up} />}
    {st.solved && k !== null && <p className="lead">解 <Pt x={P.x} y={P.y} /> 就是交點，已經點好了。再找 <EqT e={eqs[k]} color={COL[k]} /> 的<b>另一個解</b>，點在圖上。<button className="link hintbtn" onClick={() => up({ msg: { tip: true, t: eqs[k].a === 0 ? "這條線上 y 都一樣。" : eqs[k].b === 0 ? "這條線上 x 都一樣。" : "例如讓 y = 0 算 x，或讓 x 取一個好算的整數。" } })}>💡 提示</button></p>}
    <Msg m={st.msg} />
    {done && <><Msg m={{ ok: true, t: "兩條線都畫好了，它們交於剛剛算出的解。" }} /><div className="row"><Btn kind="ghost" onClick={reset}>再做一次</Btn></div></>}
    <NextBar next={done && next} label={nextLabel} />
  </>} board={<Board R={5} half onTap={st.solved ? tap : null} lines={[0, 1].filter(i => st["d" + i].length).map(i => ({ e: eqs[i], color: COL[i], op: .65 }))}
    pts={[...(st.solved ? [{ x: P.x, y: P.y, kind: "inter" }] : []), ...[0, 1].flatMap(i => st["d" + i].map(p => ({ x: p[0], y: p[1], color: COL[i] })))]} />} />;
}

// ======================= 延伸：分數交點 =======================
const ri = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const nz = (a, b) => { let v; do { v = ri(a, b); } while (v === 0); return v; };
const g3 = (a, b, c) => { const gg = (p, q) => q === 0 ? Math.abs(p) : gg(q, p % q); const g = gg(a, gg(b, c)) || 1; const s = a < 0 ? -1 : 1; return E(s * a / g, s * b / g, s * c / g); };
const genFrac = () => {
  for (let t = 0; t < 4000; t++) {
    const e1 = g3(nz(-3, 3), nz(-3, 3), ri(-6, 6)), e2 = g3(nz(-3, 3), nz(-3, 3), ri(-6, 6));
    const p = solve(e1, e2); if (!p || Math.abs(p.x) > 4 || Math.abs(p.y) > 4) continue;
    const fx = (() => { for (let d = 1; d <= 7; d++) if (near(Math.round(p.x * d), p.x * d)) return d; return 0; })();
    const fy = (() => { for (let d = 1; d <= 7; d++) if (near(Math.round(p.y * d), p.y * d)) return d; return 0; })();
    if (![3, 6, 7].includes(fx) || !fy || fy === 5) continue;
    if (halfPts(e1, 5).length < 2 || halfPts(e2, 5).length < 2) continue;
    return [e1, e2];
  }
  return [E(2, 1, 4), E(1, -1, 0)];
};
export function ExtFrac({ next }) {
  const [st, up, reset] = useSec("ext/frac", () => ({ eqs: genFrac(), step: 0, s: -5, found: null, guess: null, sx: "", sy: "", solved: false, msg: null, pick: false }));
  const eqs = st.eqs;
  const D = useDraw(st, up, eqs, NAME);
  const P = solve(eqs[0], eqs[1]);
  useEffect(() => { if (st.pick) markDone("ext/frac"); }, [st.pick]);
  let task = null, bpts = [], bsegs = [], onTap = null, free = false;
  if (st.step === 0) { task = D.task || <div className="row"><Btn onClick={() => up({ step: 1, msg: null })}>下一步 →</Btn></div>; onTap = D.tap; bpts = D.pts; }
  if (st.step === 1) { task = !st.guess ? <p className="lead">👆 用眼睛估計，點出交點。</p> : <><p className="lead">你目測：<GuessTxt g={st.guess} /></p><div className="row"><Btn onClick={() => up({ step: 2 })}>拖動來觀察 →</Btn></div></>; onTap = !st.guess ? guessTap(eqs, up) : null; free = true; }
  if (st.step === 2) { task = <><SlidePanel eqs={eqs} st={st} up={up} R={5} />{st.found && <div className="row"><Btn onClick={() => up({ step: 3, msg: null })}>用代數算出精確值 →</Btn></div>}</>; const sp = slidePts(eqs, st.s, 5); bpts = sp.pts; bsegs = sp.segs; }
  if (st.step === 3) task = <><SolveBox eqs={eqs} st={st} up={up} />{st.solved && <div className="row"><Btn onClick={() => up({ step: 4, msg: null })}>對照 →</Btn></div>}</>;
  if (st.step === 4) task = <>
    <table className="tbl"><tbody>
      <tr><td>目測</td><td><GuessTxt g={st.guess} /></td></tr>
      <tr><td>拖動觀察</td><td className="mf">{st.found ? (st.found.type === "zero" ? `重合於 ${dtxt(st.found.v)}` : `夾在 ${dtxt(st.found.lo)} 和 ${dtxt(st.found.hi)} 之間`) : "—"}</td></tr>
      <tr className="cur"><td>代數解</td><td><Pt x={P.x} y={P.y} /> <span className="sub">≈ ({dtxt(Math.round(P.x * 100) / 100)}, {dtxt(Math.round(P.y * 100) / 100)})</span></td></tr></tbody></table>
    {!st.pick ? <><p className="lead">哪一個是交點的<b>精確</b>坐標？</p><div className="row wrap">{["目測的", "拖動夾出來的", "代數算出來的"].map((t, i) => <Btn key={t} kind="ghost" onClick={() => i === 2 ? up({ pick: true, msg: { ok: true, t: "圖形告訴我們交點「大約」在哪裡；代數才算得出精確的值。交點是分數時，看圖一定有誤差。" } }) : up({ msg: { ok: false, t: i === 0 ? "眼睛估計的值，代回兩個式子會剛好成立嗎？" : "滑桿每次只走 0.1，滑得到像 1/3 這樣的數嗎？" } })}>{t}</Btn>)}</div></>
      : <div className="row"><Btn kind="ghost" onClick={() => up({ eqs: genFrac(), step: 0, s: -5, found: null, guess: null, sx: "", sy: "", solved: false, msg: null, pick: false, d0: [], d1: [], d0done: false, d1done: false })}>換一題</Btn></div>}</>;
  return <Stage task={<>
    <h2>延伸　交點是分數的時候</h2>
    <SysT eqs={eqs} />
    <Steps list={["畫線", "目測", "拖動", "代數", "對照"]} cur={st.pick ? 5 : st.step} />
    {task}<Msg m={st.msg} />
    <NextBar next={st.pick && next} label="情境挑戰" />
  </>} board={<Board R={5} half={st.step === 0} freeTap={free} onTap={onTap} lines={st.step === 0 ? D.lines : eqs.map((e, i) => ({ e, color: COL[i], op: .65 }))} segs={bsegs}
    pts={[...bpts, ...(st.guess && st.step >= 1 ? [{ x: st.guess[0], y: st.guess[1], kind: "ring", color: "#B45309", dash: true, label: "目測", lc: "#B45309" }] : []), ...(st.step >= 4 ? [{ x: P.x, y: P.y, kind: "inter" }] : [])]} />} />;
}

// ======================= 延伸：會合點情境 =======================
const ST = [E(1, 2, 4), E(3, -1, 2)];
const SCH = [-2, 3];
export function ExtStory({ next }) {
  const [st, up, reset] = useSec("ext/story", { step: 0, guess: null, sx: "", sy: "", solved: false, sc: "", scOk: false, ans: null, msg: null });
  const D = useDraw(st, up, ST, ["A 小隊的路線", "B 小隊的路線"]);
  const P = solve(ST[0], ST[1]);
  useEffect(() => { if (st.ans) markDone("ext/story"); }, [st.ans]);
  let task = null, onTap = null, free = false, bpts = [];
  if (st.step === 0) task = <><p className="lead">遊戲地圖上，<b style={{ color: B }}>A 小隊</b>沿 <EqT e={ST[0]} color={B} /> 前進，<b style={{ color: Rd }}>B 小隊</b>沿 <EqT e={ST[1]} color={Rd} /> 前進。空投補給要<b>精準</b>投在兩隊的會合點。</p><div className="row"><Btn onClick={() => up({ step: 1 })}>先畫出兩條路線 →</Btn></div></>;
  if (st.step === 1) { task = D.task || <div className="row"><Btn onClick={() => up({ step: 2, msg: null })}>下一步 →</Btn></div>; onTap = D.tap; bpts = D.pts; }
  if (st.step === 2) { task = !st.guess ? <p className="lead">👆 在地圖上點出你目測的會合點。</p> : <><p className="lead">你目測：<GuessTxt g={st.guess} />。補給要精準，用算的！</p><div className="row"><Btn onClick={() => up({ step: 3 })}>算出會合點 →</Btn></div></>; onTap = !st.guess ? guessTap(ST, up) : null; free = true; }
  if (st.step === 3) task = <><SolveBox eqs={ST} st={st} up={up} />{st.solved && <div className="row"><Btn onClick={() => up({ step: 4, msg: null })}>最後一個問題 →</Btn></div>}</>;
  if (st.step === 4) task = <>
    <p className="lead">會合點是 <Pt x={P.x} y={P.y} />，空投可以精準投下了！</p>
    <p className="lead">🏫 學校在 <b className="mf">(−2, 3)</b>。A 小隊的路線會經過學校嗎？把學校的坐標代入 x + 2y：</p>
    <div className="row"><Field label="計算結果" value={st.sc} ok={st.scOk} onChange={v => up({ sc: v, msg: null })} />{!st.scOk && <Btn kind="dark" onClick={() => near(parseAns(st.sc), 4) ? up({ scOk: true }) : up({ msg: { ok: false, t: "先算 2y，再加上 x；注意負號。" } })}>檢查</Btn>}</div>
    {st.scOk && !st.ans && <div className="row"><Btn kind="ghost" onClick={() => up({ ans: "yes", msg: { ok: true, t: "等號成立，(−2, 3) 是 A 路線方程式的解，學校就在 A 路線上。點在線上 ⇔ 坐標是方程式的解。" } })}>會經過</Btn><Btn kind="ghost" onClick={() => up({ msg: { ok: false, t: "算出的值和右邊的 4 一樣嗎？一樣代表什麼？" } })}>不會經過</Btn></div>}
    {st.ans && <div className="row"><Btn kind="ghost" onClick={reset}>重做</Btn></div>}
  </>;
  return <Stage task={<>
    <h2>延伸　情境：會合點</h2>
    <SysT eqs={ST} tags={["A 隊：", "B 隊："]} />
    <Steps list={["任務", "畫路線", "目測", "算出來", "經過學校？"]} cur={st.ans ? 5 : st.step} />
    {task}<Msg m={st.msg} />
    <NextBar next={st.ans && next} label="前後測對照" />
  </>} board={<Board R={5} school={SCH} half={st.step === 1} freeTap={free} onTap={onTap} lines={st.step <= 1 ? D.lines : ST.map((e, i) => ({ e, color: COL[i], op: .65 }))}
    pts={[...bpts, ...(st.guess && st.step >= 2 ? [{ x: st.guess[0], y: st.guess[1], kind: "ring", color: "#B45309", dash: true, label: "目測", lc: "#B45309" }] : []), ...(st.step >= 4 ? [{ x: P.x, y: P.y, kind: "inter" }] : [])]} />} />;
}
