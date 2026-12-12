import { React, useState, useEffect, Fragment, Board, Btn, Msg, Field, EqT, Pt, Stage, Steps, useSec, markDone, isDone, near, onEq, txt, ptxt, parseAns, eqStr, lineThrough, placeFeedback, getStore, go, lhs, E, shuffle, mt, mpt, mathify } from "./core.jsx";
import { NextBar } from "./engines.jsx";

const EQ6 = E(1, 2, 6);
const DECK = [[0, 3], [2, -2], [4, 1], [8, -1], [-2, -4], [2, 2], [3, 3], [6, 0], [1, 2], [-2, 4]];
const ROUTE = E(3, -4, -5); // 開場攻擊路線
const COEF = E(2, 3, 6); // 缺口 1：係數當坐標
const P_CITY = [-3, -1], Y_CITY = [5, 5], SCHOOL = [2, 3];

// ---------------- 暖身：描點與讀坐標 ----------------
const genPts = n => { const s = new Set(), out = []; while (out.length < n) { const x = Math.floor(Math.random() * 15) - 7, y = Math.floor(Math.random() * 15) - 7; if (x === 0 || y === 0 || s.has(x + "," + y)) continue; s.add(x + "," + y); out.push([x, y]); } return out; };
export function Warmup({ next }) {
  const [st, up, reset] = useSec("warmup", () => ({ plot: genPts(4), read: genPts(3), i: 0, placed: [], msg: null, rv: {}, rok: [] }));
  const plotting = st.i < st.plot.length;
  const ri = st.i - st.plot.length;
  const done = ri >= st.read.length;
  useEffect(() => { if (done) markDone("warmup"); }, [done]);
  const tap = (x, y) => {
    if (!plotting) return;
    const [tx, ty] = st.plot[st.i];
    if (near(x, tx) && near(y, ty)) up({ placed: [...st.placed, [tx, ty]], i: st.i + 1, msg: { ok: true, t: st.i + 1 >= st.plot.length ? `${ptxt(tx, ty)} 放對了，${st.plot.length} 個點都描好了！接下來換讀坐標。` : `${ptxt(tx, ty)} 放對了。` } });
    else up({ msg: { ok: false, t: placeFeedback(x, y, tx, ty) } });
  };
  const checkRead = () => {
    const [tx, ty] = st.read[ri]; const gx = parseAns(st.rv.x), gy = parseAns(st.rv.y);
    if (near(gx, tx) && near(gy, ty)) up({ rok: [...st.rok, [tx, ty]], i: st.i + 1, rv: {}, msg: { ok: true, t: `答對了：${ptxt(tx, ty)}。` } });
    else if (near(gx, ty) && near(gy, tx)) up({ msg: { ok: false, t: "x 和 y 是不是寫反了？x 看左右、y 看上下。" } });
    else up({ msg: { ok: false, t: "從原點出發：先數左右幾格（x），再數上下幾格（y）。" } });
  };
  return <Stage task={<>
    <h2>暖身：坐標平面上的點</h2>
    <Steps list={["描點", "讀坐標"]} cur={plotting ? 0 : done ? 2 : 1} />
    {plotting && <><p className="lead">在坐標平面上點出 <b className="mf">{mpt(...st.plot[st.i])}</b>。</p><p className="sub">第 {st.i + 1} / {st.plot.length} 點</p></>}
    {!plotting && !done && <><p className="lead">藍色的點 A 坐標是多少？</p>
      <div className="row wrap"><span className="mf big">A (</span><Field label="x 坐標" value={st.rv.x || ""} onChange={v => up(s => ({ rv: { ...s.rv, x: v }, msg: null }))} /><span className="mf big">,</span><Field label="y 坐標" value={st.rv.y || ""} onChange={v => up(s => ({ rv: { ...s.rv, y: v }, msg: null }))} /><span className="mf big">)</span></div>
      <div className="row"><Btn kind="dark" onClick={checkRead}>檢查</Btn></div></>}
    <Msg m={st.msg} />
    {done && <><Msg m={{ ok: true, t: "暖身完成！一個點的坐標 (x, y) 要「同時」看左右和上下。" }} /><div className="row"><Btn kind="ghost" onClick={reset}>再練一次</Btn></div></>}
    <NextBar next={done && next} />
  </>} board={<Board R={8} onTap={plotting ? tap : null} pts={[...st.placed.map(p => ({ x: p[0], y: p[1], color: "#15803D" })), ...st.rok.map(p => ({ x: p[0], y: p[1], color: "#15803D" })), ...(!plotting && !done ? [{ x: st.read[ri][0], y: st.read[ri][1], color: "#1D4ED8", label: "A" }] : [])]} />} />;
}

// ---------------- 開場情境 ----------------
const mapPts = [{ x: P_CITY[0], y: P_CITY[1], kind: "dot", color: "#7C3AED", label: "P 城", lx: -48, ly: -12 }, { x: Y_CITY[0], y: Y_CITY[1], kind: "dot", color: "#7C3AED", label: "Y 城", lx: -40 }];
export function Intro({ next }) {
  const [st, up] = useSec("intro", { stage: 0, guess: null });
  useEffect(() => { if (st.stage >= 2) markDone("intro"); }, [st.stage]);
  return <Stage task={<>
    <h2>開場：攻擊路線會經過學校嗎？</h2>
    <p className="lead">在網路遊戲的地圖上，你要從 <b>P 城</b>出發，最快速到達 <b>Y 城</b>。攻擊路線該怎麼設計？</p>
    {st.stage === 0 && <div className="row wrap">
      <Btn kind="ghost" onClick={() => up({ stage: 1 })}>畫成一直線</Btn>
      <Btn kind="ghost" onClick={() => up({ stage: 0, msg: 1 })}>繞過去比較安全</Btn>
    </div>}
    {st.msg === 1 && st.stage === 0 && <Msg m={{ ok: false, t: "要「最快速」到達，兩點之間什麼路線最短？" }} />}
    {st.stage >= 1 && <>
      <Msg m={{ ok: true, t: "兩點之間，直線最短。攻擊路線畫好了（紫色）。" }} />
      <p className="lead">🏫 學校在 <b className="mf">(2, 3)</b>。這條攻擊路線<b>會不會經過學校</b>？</p>
      <div className="row wrap">{["會經過", "不會經過", "看不出來"].map(t => <Btn key={t} kind={st.guess === t ? "main" : "ghost"} onClick={() => up({ guess: t, stage: 2 })}>{t}</Btn>)}</div>
    </>}
    {st.stage >= 2 && <Msg m={{ tip: true, t: `你的猜測是「${st.guess}」。光用眼睛看，很難確定！要怎麼確定呢？先學會判斷「一個點在不在一條線上」，在主題Ⅱ的最後回來回答。` }} />}
    <NextBar next={st.stage >= 2 && next} label="進入主題Ⅰ" />
  </>} board={<Board R={8} school={SCHOOL} segs={st.stage >= 1 ? [{ p: P_CITY, q: Y_CITY, color: "#7C3AED", width: 5, dash: "none" }] : []} pts={mapPts} />} />;
}

// ---------------- 主題Ⅰ：翻牌判斷解 ----------------
export function T1({ next }) {
  const [st, up, reset] = useSec("t1", { ci: 0, step: "calc", calc: "", stones: [], msg: null });
  const card = DECK[st.ci];
  const over = st.ci >= DECK.length;
  useEffect(() => { if (over) markDone("t1"); }, [over]);
  const [x, y] = card || [0, 0];
  const val = EQ6.a * x + EQ6.b * y;
  const checkCalc = () => {
    const v = parseAns(st.calc);
    if (isNaN(v)) return up({ msg: { ok: false, t: "請先填入你算出的數。" } });
    if (near(v, val)) up({ step: "judge", msg: { ok: true, t: `算對了：等於 ${txt(v)}。` } });
    else up({ msg: { ok: false, t: `再算一次：先算 2y（y = ${txt(y)}），再加上 x（x = ${txt(x)}）${x < 0 || y < 0 ? "；注意負號" : ""}。` } });
  };
  const judge = yes => {
    const truth = near(val, 6);
    if (yes === truth) up({ step: "place", msg: { ok: true, t: truth ? `左右兩邊都是 6，是解。把 ${ptxt(x, y)} 放上棋盤（黑子）。` : `左邊 ${txt(val)}，右邊 6，不相等，不是解。還是把 ${ptxt(x, y)} 放上棋盤（白子）。` } });
    else up({ msg: { ok: false, t: `你算出左邊是 ${txt(val)}，方程式右邊是 6。兩邊相等嗎？` } });
  };
  const tap = (tx, ty) => {
    if (st.step !== "place" || over) return;
    if (near(tx, x) && near(ty, y)) up({ stones: [...st.stones, { x, y, sol: near(val, 6) }], ci: st.ci + 1, step: "calc", calc: "", msg: { ok: true, t: near(val, 6) ? `${ptxt(x, y)} 是解 → 放黑子 ●` : `${ptxt(x, y)} 不是解 → 放白子 ○` } });
    else up({ msg: { ok: false, t: placeFeedback(tx, ty, x, y) } });
  };
  return <Stage task={<>
    <h2>主題Ⅰ　哪些是 <EqT e={EQ6} /> 的解？</h2>
    <p className="sub">牌卡 {Math.min(st.ci + 1, DECK.length)} / {DECK.length}　<span className="nowrap">● 黑子 = 是解</span>　<span className="nowrap">○ 白子 = 不是解</span></p>
    {!over && <>
      <div className="card-face mf">x = {mt(x)}，y = {mt(y)}</div>
      {st.step === "calc" && <><p className="lead">代入左邊 <b>x + 2y</b>，算出多少？</p><div className="row"><Field label="計算結果" value={st.calc} onChange={v => up({ calc: v, msg: null })} /><Btn kind="dark" onClick={checkCalc}>檢查</Btn></div></>}
      {st.step === "judge" && <><p className="lead">它是 <EqT e={EQ6} /> 的解嗎？</p><div className="row"><Btn kind="stone-b" onClick={() => judge(true)}>● 是解</Btn><Btn kind="stone-w" onClick={() => judge(false)}>○ 不是解</Btn></div></>}
      {st.step === "place" && <p className="lead">👆 在棋盤上點出 <b className="mf">{mpt(x, y)}</b> 的位置。</p>}
    </>}
    <Msg m={st.msg} />
    {over && <><Msg m={{ ok: true, t: "10 張牌都放上棋盤了。能讓等號成立的 x、y 才是解。" }} /><div className="row"><Btn kind="ghost" onClick={reset}>重新翻牌</Btn></div></>}
    <NextBar next={over && next} label="主題Ⅰ 練習" />
  </>} board={<Board R={8} skin="wood" onTap={tap} pts={st.stones.map(s => ({ x: s.x, y: s.y, kind: s.sol ? "black" : "white" }))} />} />;
}
const t1Stones = () => {
  const S = getStore(); const s = S.sec.t1 && S.sec.t1.st;
  if (s && s.stones && s.stones.length === DECK.length) return s.stones;
  return DECK.map(([x, y]) => ({ x, y, sol: onEq(EQ6, x, y) }));
};

// ---------------- 主題Ⅱ：解排成一直線 ----------------
export function T2({ next }) {
  const [st, up, reset] = useSec("t2", () => ({ stage: "shape", half: false, ext: [], pend: null, msg: null, school: "", schoolOk: false, cGuess: null, cCalc: "", cOk: false, cPts: [] }));
  const stones = t1Stones();
  const stages = ["shape", "extend", "coef", "school", "done"];
  const cur = stages.indexOf(st.stage);
  useEffect(() => { if (st.stage === "done") markDone("t2"); }, [st.stage]);
  const tap = (x, y) => {
    if (st.stage !== "extend" || st.pend) return;
    if (stones.some(s => near(s.x, x) && near(s.y, y)) || st.ext.some(s => near(s.x, x) && near(s.y, y))) return up({ msg: { ok: false, t: "這個位置已經有棋子了，找一個還沒放棋子的點。" } });
    up({ pend: { x, y, v: "" }, msg: null });
  };
  const okCount = st.ext.filter(e => e.ok).length;
  const S = getStore(); const guess = S.sec.intro && S.sec.intro.st && S.sec.intro.st.guess;
  let task;
  if (st.stage === "shape") task = <>
    <p className="lead">只看<b>黑子</b>（是解的點），它們排成什麼樣子？</p>
    <div className="row wrap">{["排成一直線", "排成一條曲線", "看不出規律"].map((t, i) => <Btn key={t} kind="ghost" onClick={() => i === 0 ? up({ stage: "extend", msg: { ok: true, t: "黑子都在同一條直線上，白子都不在這條線上。例如 x = 4、y = 1 是解，所以 (4, 1) 在 x + 2y = 6 的圖形上；x = −2、y = −4 不是解，所以 (−2, −4) 不在圖形上。" } }) : up({ msg: { ok: false, t: "拿一把尺放在黑子上比比看，它們會不會剛好都碰到尺？白子呢？" } })}>{t}</Btn>)}</div>
  </>;
  if (st.stage === "extend") task = <>
    <p className="lead">這條線往外延伸，還有沒擺棋子的點，例如 <b className="mf">(−8, 7)</b>。它們和 <EqT e={EQ6} /> 有什麼關係？</p>
    {!st.pend && <p className="sub">👆 在<b>線上</b>找一個還沒放棋子的點，點它。{okCount >= 1 && !st.half && "也可以打開「半格」，試試不在格子點上的點。"}</p>}
    {st.pend && <><p className="lead">你選了 <b className="mf">{mpt(st.pend.x, st.pend.y)}</b>。代入 x + 2y，算出多少？</p>
      <div className="row"><Field label="計算結果" value={st.pend.v} onChange={v => up(s => ({ pend: { ...s.pend, v } }))} />
        <Btn kind="dark" onClick={() => {
          const v = parseAns(st.pend.v), t = st.pend.x + 2 * st.pend.y;
          if (!near(v, t)) return up({ msg: { ok: false, t: "再算一次：先算 2y，再加上 x。" } });
          const ok = near(t, 6);
          up({ ext: [...st.ext, { x: st.pend.x, y: st.pend.y, ok }], pend: null, msg: ok ? { ok: true, t: `等於 6！${ptxt(st.pend.x, st.pend.y)} 沒擺棋子，但它也是解。` } : { ok: false, t: `等於 ${txt(t)}，不是 6，所以不是解。它是不是也不在線上？再找一個線上的點。` } });
        }}>檢查</Btn></div></>}
    <label className="chk"><input type="checkbox" checked={st.half} onChange={e => up({ half: e.target.checked })} /> 半格（棋盤只是輔助，格子可以再細分）</label>
    {okCount >= 2 && <div className="row"><Btn onClick={() => up({ stage: "coef", half: false, msg: { ok: true, t: "直線上的每一點都是 x + 2y = 6 的解；不在直線上的點都不是解。這條直線就是 x + 2y = 6 的「圖形」。" } })}>我發現了 →</Btn></div>}
  </>;
  // 缺口 1：係數不是點（先猜 → 代入 → 畫圖）
  const cPts = st.cPts || [];
  const coefTap = (x, y) => {
    if (st.stage !== "coef" || !st.cOk || cPts.length >= 2) return;
    if (cPts.some(p => near(p[0], x) && near(p[1], y))) return up({ msg: { ok: false, t: "這個點已經點過了，再找另一個解。" } });
    if (near(x, 2) && near(y, 3)) return up({ msg: { ok: false, t: "(2, 3) 剛剛代入是 13，不是解喔。再找一個讓 2x + 3y 等於 6 的點。" } });
    if (!onEq(COEF, x, y)) return up({ msg: { ok: false, t: `你點的是 ${ptxt(x, y)}。代入 2x + 3y，會等於 6 嗎？可以先讓 x = 0 算 y，或讓 y = 0 算 x。` } });
    const np = [...cPts, [x, y]];
    up({ cPts: np, msg: { ok: true, t: np.length === 2 ? "兩個解決定一條直線：2x + 3y = 6 畫好了。看看 (2, 3) 在不在線上？" : `${ptxt(x, y)} 是解，再找一個。` } });
  };
  if (st.stage === "coef") task = <>
    <p className="lead">有同學說：「<EqT e={COEF} /> 的前面是 2 和 3，所以它的圖形會經過 <b className="mf nowrap">(2, 3)</b>。」你覺得呢？</p>
    {!st.cGuess && <div className="row wrap">{["會經過", "不會經過"].map(t => <Btn key={t} kind="ghost" onClick={() => up({ cGuess: t, msg: null })}>{t}</Btn>)}</div>}
    {st.cGuess && <>
      <p className="sub">你的猜測：{st.cGuess}</p>
      <p className="lead">把 x = 2、y = 3 代入 2x + 3y，算出多少？</p>
      <div className="row"><Field label="計算結果" value={st.cCalc} ok={st.cOk} onChange={v => up({ cCalc: v, msg: null })} />
        {!st.cOk && <Btn kind="dark" onClick={() => near(parseAns(st.cCalc), 13) ? up({ cOk: true, msg: { ok: true, t: (st.cGuess === "會經過" ? "代入得到 13，不是 6！2 和 3 是 x、y 前面的「係數」，不是點的坐標。" : "沒錯，代入得到 13，不是 6。") + "所以 (2, 3) 不是解，不在圖形上。在坐標平面上找兩個解，畫出 2x + 3y = 6 看看。" } }) : up({ msg: { ok: false, t: "先算 2×2，再算 3×3，兩個相加。" } })}>檢查</Btn>}</div>
      {st.cOk && cPts.length < 2 && <p className="sub">👆 找出 2x + 3y = 6 的兩個解，點在坐標平面上（已點 {cPts.length} / 2）。</p>}
      {cPts.length >= 2 && <><div className="concl"><p>方程式前面的<b>係數</b>不是點的坐標。點在不在線上，要<b>代入</b>才知道。</p></div>
        <div className="row"><Btn onClick={() => up({ stage: "school", msg: null })}>回答開場的問題 →</Btn></div></>}
    </>}
  </>;
  if (st.stage === "school" || st.stage === "done") task = <>
    <p className="lead">回到開場的問題：從 P 城到 Y 城的攻擊路線是 <EqT e={ROUTE} />，🏫 學校在 <b className="mf">(2, 3)</b>。{guess && <>你當時猜「{guess}」。</>}</p>
    <p className="lead">把 x = 2、y = 3 代入 3x − 4y，算出多少？</p>
    <div className="row"><Field label="計算結果" value={st.school} ok={st.schoolOk} onChange={v => up({ school: v, msg: null })} />
      {!st.schoolOk && <Btn kind="dark" onClick={() => near(parseAns(st.school), -6) ? up({ schoolOk: true, stage: "done", msg: { ok: true, t: "3×2 − 4×3 = −6，不等於 −5，所以 (2, 3) 不是解，學校不在攻擊路線上！用代入就能確定，不必靠眼睛猜。" } }) : up({ msg: { ok: false, t: "先算 3×2，再算 4×3，相減。" } })}>檢查</Btn>}</div>
  </>;
  const lines = st.stage !== "shape" ? [{ e: EQ6, op: .6 }] : [];
  return <Stage task={<>
    <h2>主題Ⅱ　二元一次方程式的圖形是直線</h2>
    <Steps list={["看形狀", "延伸的點", "係數不是點", "回答開場"]} cur={cur} />
    {task}
    <Msg m={st.msg} />
    {st.stage === "done" && <div className="row"><Btn kind="ghost" onClick={reset}>重做主題Ⅱ</Btn></div>}
    <NextBar next={st.stage === "done" && next} label="主題Ⅱ 練習" />
  </>} board={st.stage === "coef"
    ? <Board R={8} onTap={coefTap} lines={cPts.length >= 2 ? [{ e: COEF, color: "#1D4ED8", op: .8 }] : []}
      pts={[{ x: 2, y: 3, kind: "ring", color: "#B91C1C", label: cPts.length >= 2 ? "(2, 3) 不在線上" : "(2, 3)？", lx: 14, ly: -14, lc: "#B91C1C" }, ...cPts.map(p => ({ x: p[0], y: p[1], color: "#1D4ED8" }))]} />
    : st.stage === "school" || st.stage === "done"
    ? <Board R={8} school={SCHOOL} lines={[{ e: ROUTE, color: "#7C3AED", op: .8 }]} pts={[...mapPts, ...(st.schoolOk ? [{ x: 2, y: 3, kind: "ring", color: "#B91C1C", label: "不在線上", lx: 14, ly: -14, lc: "#B91C1C" }] : [])]} />
    : <Board R={8} skin="wood" half={st.half} onTap={tap} lines={lines}
      pts={[...stones.map(s => ({ x: s.x, y: s.y, kind: s.sol ? "black" : "white" })), ...(st.stage === "extend" ? [{ x: -8, y: 7, kind: "ring", color: "#1F2937", dash: true }] : []), ...st.ext.map(e => ({ x: e.x, y: e.y, kind: e.ok ? "check" : "bad" })), ...(st.pend ? [{ x: st.pend.x, y: st.pend.y, kind: "ring" }] : [])]} />} />;
}

// ---------------- 主題Ⅲ：兩點決定直線 ----------------
export function T3({ next }) {
  const [st, up, reset] = useSec("t3", { stage: "remove", removed: [], min: "", ic: { y0: "", x0: "", okY: false, okX: false }, icPts: [], msg: null });
  const blacks = t1Stones().filter(s => s.sol);
  const left = blacks.filter(s => !st.removed.some(r => near(r.x, s.x) && near(r.y, s.y)));
  useEffect(() => { if (st.stage === "done") markDone("t3"); }, [st.stage]);
  const tap = (x, y) => {
    if (st.stage === "remove") {
      const s = left.find(s => near(s.x, x) && near(s.y, y));
      if (!s) return up({ msg: { ok: false, t: "請點黑子把它拿掉。" } });
      if (left.length <= 1) return up({ msg: { ok: false, t: "只剩一顆了，不能再拿。" } });
      up({ removed: [...st.removed, s], msg: null });
    } else if (st.stage === "ic" && st.ic.okX && st.ic.okY) {
      const T = [[0, 3], [6, 0]];
      const h = T.find(p => near(p[0], x) && near(p[1], y));
      if (!h) return up({ msg: { ok: false, t: `你點的是 ${ptxt(x, y)}。剛算出的兩個點在 x 軸、y 軸上，再找找。` } });
      const np = st.icPts.some(p => near(p[0], h[0]) && near(p[1], h[1])) ? st.icPts : [...st.icPts, h];
      up({ icPts: np, msg: null, ...(np.length === 2 ? { stage: "done" } : {}) });
    }
  };
  const fan = [];
  if (st.stage === "remove" && left.length === 1) {
    const p = left[0];
    [10, 46, 82, 118, 154].forEach(d => { const a = d * Math.PI / 180; fan.push({ e: lineThrough([p.x, p.y], [p.x + Math.cos(a), p.y + Math.sin(a)]), color: "#1D4ED8", width: 2, dash: "6 5", op: .55 }); });
  }
  const lines = st.stage === "remove" ? (left.length >= 2 ? [{ e: lineThrough([left[0].x, left[0].y], [left[1].x, left[1].y]), op: .6 }, ...fan] : fan) : (st.icPts.length === 2 ? [{ e: EQ6, op: .8 }] : []);
  const pts = st.stage === "remove" ? left.map(s => ({ x: s.x, y: s.y, kind: "black" })) : st.icPts.map(p => ({ x: p[0], y: p[1], kind: "black" }));
  return <Stage task={<>
    <h2>主題Ⅲ　用兩個解畫出直線</h2>
    <Steps list={["拿掉棋子", "最好算的兩點"]} cur={st.stage === "remove" ? 0 : st.stage === "ic" ? 1 : 2} />
    <p className="lead"><EqT e={EQ6} /> 的解有無限多個，不可能全部畫出來。</p>
    {st.stage === "remove" && <>
      <p className="lead">👆 點黑子把它拿掉，直線的方向會改變嗎？　<span className="sub">剩 {left.length} 顆</span></p>
      {left.length === 1 && <div className="note">只剩一顆：經過這一點的直線有好多條（藍色虛線），方向決定不了！</div>}
      <div className="row wrap"><span>最少要留幾顆黑子？</span><Field label="最少幾顆" value={st.min} onChange={v => up({ min: v, msg: null })} />
        <Btn kind="dark" onClick={() => { const v = parseAns(st.min); v === 2 ? up({ stage: "ic", removed: [], msg: { ok: true, t: "兩點決定一條直線：只要任意 2 個解，就能畫出圖形。" } }) : up({ msg: { ok: false, t: v === 1 ? "拿到剩 1 顆時，看看藍色虛線：直線的方向確定嗎？" : "一顆一顆拿掉試試看，拿到哪一顆時直線的方向就決定不了？" } }); }}>檢查</Btn>
        {st.removed.length > 0 && <Btn kind="ghost" onClick={() => up({ removed: [] })}>放回全部</Btn>}</div>
    </>}
    {st.stage !== "remove" && <>
      <p className="lead">哪兩個解最好算？讓 x = 0，或讓 y = 0。</p>
      <div className="grid2">
        <span>x = 0 時，y =</span><span className="row"><Field label="y" value={st.ic.y0} ok={st.ic.okY} onChange={v => up(s => ({ ic: { ...s.ic, y0: v }, msg: null }))} />{!st.ic.okY && <Btn kind="dark" onClick={() => near(parseAns(st.ic.y0), 3) ? up(s => ({ ic: { ...s.ic, okY: true } })) : up({ msg: { ok: false, t: "x = 0 時，x + 2y = 6 變成 2y = 6。y 是多少？" } })}>檢查</Btn>}</span>
        <span>y = 0 時，x =</span><span className="row"><Field label="x" value={st.ic.x0} ok={st.ic.okX} onChange={v => up(s => ({ ic: { ...s.ic, x0: v }, msg: null }))} />{!st.ic.okX && <Btn kind="dark" onClick={() => near(parseAns(st.ic.x0), 6) ? up(s => ({ ic: { ...s.ic, okX: true } })) : up({ msg: { ok: false, t: "y = 0 時，x + 2y = 6 變成 x = ?" } })}>檢查</Btn>}</span>
      </div>
      {st.ic.okX && st.ic.okY && st.stage === "ic" && <p className="lead">👆 在棋盤上點出 (0, 3) 和 (6, 0)。</p>}
      {st.stage === "done" && <Msg m={{ ok: true, t: "用 (0, 3)、(6, 0) 就畫出了 x + 2y = 6。它們是直線和 y 軸、x 軸的交點，最方便畫圖。" }} />}
    </>}
    <Msg m={st.msg} />
    {st.stage === "done" && <div className="row"><Btn kind="ghost" onClick={reset}>重做主題Ⅲ</Btn></div>}
    <NextBar next={st.stage === "done" && next} label="主題Ⅲ 練習" />
  </>} board={<Board R={8} skin="wood" onTap={tap} lines={lines} pts={pts} />} />;
}

// ---------------- 主題Ⅳ：水平線與鉛垂線 ----------------
const HV = [
  { dir: "h", k: 3, pts: [[-1, 3], [4, 3], [-6, 3], [2, 3], [0, 3], [-3, 3]], name: "y = 3",
    opts: [["y = 3", null], ["x = 3", "x = 3 的點，x 坐標都是 3。看看你擺的點，是哪一個坐標都一樣？"], ["(0, 3)", "(0, 3) 只是其中一個點，我們要替「整條線」取名字。"], ["y = 3x", "y = 3x 代 x = 4 會得到 y = 12。你擺的 (4, 3) 符合嗎？"]] },
  { dir: "v", k: -4, pts: [[-4, 2], [-4, -5], [-4, 6], [-4, 0], [-4, -2], [-4, 4]], name: "x = −4",
    opts: [["y = −4", "y = −4 的點，y 坐標都是 −4。你擺的點是哪一個坐標都一樣？"], ["x = −4", null], ["(−4, 0)", "(−4, 0) 只是其中一個點，我們要替「整條線」取名字。"], ["x + y = −4", "把 (−4, 2) 代進 x + y，會等於 −4 嗎？"]] }
];
export function T4({ next }) {
  const [st, up, reset] = useSec("t4", { r: 0, i: 0, stage: "place", v1: "", v2: "", msg: null });
  const R = HV[Math.min(st.r, 1)];
  const all = st.r >= 2;
  useEffect(() => { if (all) markDone("t4"); }, [all]);
  const tap = (x, y) => {
    if (all || st.stage !== "place") return;
    const [tx, ty] = R.pts[st.i];
    if (near(x, tx) && near(y, ty)) up({ i: st.i + 1, msg: { ok: true, t: `放好了 ${ptxt(tx, ty)}。` }, ...(st.i + 1 >= R.pts.length ? { stage: "name" } : {}) });
    else up({ msg: { ok: false, t: placeFeedback(x, y, tx, ty) } });
  };
  const h = R.dir === "h";
  let task = null;
  if (!all && st.stage === "place") task = <><div className="card-face mf">{mpt(...R.pts[st.i])}</div><p className="lead">👆 在棋盤上點出這個點。（{st.i + 1} / 6）</p></>;
  if (!all && st.stage === "name") task = <><p className="lead">這 6 顆棋子在同一條直線上。這條直線該叫什麼名字？</p>
    <div className="row wrap">{R.opts.map(([t, m]) => <Btn key={t} kind="ghost" className="mf" onClick={() => m ? up({ msg: { ok: false, t: m } }) : up({ stage: "verify", msg: { ok: true, t: h ? "每顆棋子的 y 坐標都是 3，x 是多少都可以，所以叫 y = 3。" : "每顆棋子的 x 坐標都是 −4，y 是多少都可以，所以叫 x = −4。" } })}>{t}</Btn>)}</div></>;
  if (!all && st.stage === "verify") task = <><p className="lead">用代數驗證：把 {R.name} 看成二元一次方程式 <b className="mf">{h ? "0x + y = 3" : "x + 0y = −4"}</b>，找兩個解。</p>
    <div className="grid2"><span>{h ? "x = 0 時，y =" : "y = 0 時，x ="}</span><Field label="第一個解" value={st.v1} onChange={v => up({ v1: v, msg: null })} />
      <span>{h ? "x = 4 時，y =" : "y = 3 時，x ="}</span><Field label="第二個解" value={st.v2} onChange={v => up({ v2: v, msg: null })} /></div>
    <div className="row"><Btn kind="dark" onClick={() => near(parseAns(st.v1), R.k) && near(parseAns(st.v2), R.k) ? up({ stage: "drawn", msg: { ok: true, t: h ? "0 乘任何數都是 0，所以 y 永遠是 3。y = c 的圖形是水平線，和 y 軸交於 (0, c)。" : "0 乘任何數都是 0，所以 x 永遠是 −4。x = c 的圖形是鉛垂線，和 x 軸交於 (c, 0)。" } }) : up({ msg: { ok: false, t: h ? "0 乘以任何數是多少？那 0x + y 其實就等於什麼？" : "0 乘以任何數是多少？那 x + 0y 其實就等於什麼？" } })}>檢查</Btn></div></>;
  if (!all && st.stage === "drawn") task = <div className="row"><Btn onClick={() => up({ r: st.r + 1, i: 0, stage: "place", v1: "", v2: "", msg: null })}>{st.r === 0 ? "下一組棋子 →" : "完成 →"}</Btn></div>;
  if (all) task = <><Msg m={{ ok: true, t: "圖形是水平線，方程式是 y = c；圖形是鉛垂線，方程式是 x = c。" }} /><div className="row"><Btn kind="ghost" onClick={reset}>重做主題Ⅳ</Btn></div></>;
  const placed = all ? [] : R.pts.slice(0, st.stage === "place" ? st.i : 6);
  const line = !all && st.stage === "drawn" ? [{ e: h ? E(0, 1, R.k) : E(1, 0, R.k) }] : all ? [{ e: E(0, 1, 3), op: .6 }, { e: E(1, 0, -4), op: .6, color: "#1D4ED8" }] : [];
  return <Stage task={<>
    <h2>主題Ⅳ　水平線與鉛垂線</h2>
    <Steps list={["擺棋子", "命名", "驗證"]} cur={all ? 3 : st.stage === "place" ? 0 : st.stage === "name" ? 1 : 2} />
    {!all && <p className="sub">第 {st.r + 1} / 2 組</p>}
    {task}
    <Msg m={st.msg} />
    <NextBar next={all && next} label="主題Ⅳ 練習" />
  </>} board={<Board R={8} skin="wood" onTap={tap} lines={line} pts={placed.map(p => ({ x: p[0], y: p[1], kind: "black" }))} />} />;
}
