import { React, useState, useEffect } from "./core.jsx";
import { createPortal } from "react-dom";
import { EXAM } from "./exam_data.js";

// 支線：對應考題（只看題目，不作答、不回傳、不計進度）
const TAGC = { "會考": "tk", "類篩選試題": "ts", "學力檢測": "tx" };
const SECS = [["V", "考題Ⅴ", "畫聯立圖形", "方程式 → 兩條線 → 看交點在哪裡"], ["VI", "考題Ⅵ", "交點就是解", "解一定是交點，交點也一定是解"]];
const srcLine = q => q.src === "類篩選試題" ? "類篩選試題（依歷年篩選測驗題型改編）" : `${q.src} ${q.year}`;

export function ExamPage() {
  const [cur, setCur] = useState(-1), [ans, setAns] = useState(false), [big, setBig] = useState(false);
  const open = i => { setCur((i + EXAM.length) % EXAM.length); setAns(false); setBig(false); };
  useEffect(() => {
    if (cur < 0) return;
    const k = e => { if (e.key === "Escape") setCur(-1); if (e.key === "ArrowRight") open(cur + 1); if (e.key === "ArrowLeft") open(cur - 1); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [cur]);
  const q = EXAM[cur];
  return <div className="exam2">
    <p className="exam-note">這些題目對應主題Ⅴ、Ⅵ。<b>只看題目，不用作答</b>，也不會傳給老師。點題目可放大，放大後可看答案。</p>
    {SECS.map(([k, no, t, sub]) => <div key={k} className={"exrow s" + k}>
      <div className="exlab"><span className="no">{no}</span><b>{t}</b><span>{sub}</span></div>
      {EXAM.map((x, i) => x.sec !== k ? null :
        <button key={x.id} className="exam-card" onClick={() => open(i)} aria-label={"放大 " + x.id}>
          <div className="ehd"><b>{x.id}</b><span className={"etag " + TAGC[x.src]}>{x.src}{x.year ? " " + x.year : ""}</span>{x.star && <span className="estar">★</span>}</div>
          <div className="ethumb"><img src={x.img} alt={x.id} /></div>
          <div className="ebd"><div className="ewh">{x.where}</div><div className="efo">{x.focus}</div>{x.rate && <div className="era">{x.rate}</div>}</div>
        </button>)}
    </div>)}
    <p className="exam-src">出處：國中教育會考 105 年數學科；縣市學生學習能力檢測 110、112 年七年級、113 年八年級題本。類篩選試題依歷年學習扶助科技化評量（篩選測驗）題型改編，數據重新設計。</p>
    {q && createPortal(<div className="elb" role="dialog" aria-modal="true" aria-label="題目放大" onClick={e => { if (e.target === e.currentTarget) setCur(-1); }}>
      <div className="ebox">
        <div className="etop"><b>{q.id}　{q.where}</b><span className={"etag " + TAGC[q.src]}>{srcLine(q)}</span>{q.rate && <span className="etag tk">{q.rate}</span>}<span className="sp" />
          <button className="btn" onClick={() => open(cur - 1)}>‹ 上一題</button><button className="btn" onClick={() => open(cur + 1)}>下一題 ›</button>
          <button className="btn btn-main" onClick={() => setAns(a => !a)}>{ans ? "隱藏答案" : "看答案與說明"}</button>
          <button className="btn" onClick={() => setCur(-1)} aria-label="關閉">✕ 關閉</button></div>
        <div className={"estage" + (big ? " big" : "")}><img src={q.img} alt={q.id} onClick={() => setBig(b => !b)} /></div>
        {ans && <div className="eans"><div><b>答案：</b>{q.ans}</div><div><b>解析：</b>{q.why}</div><div><b>對應課堂：</b>{q.link}</div></div>}
      </div>
    </div>, document.body)}
  </div>;
}

// 支線：形成性評量（在課程網頁裡開啟教師控台）
export function FormativePage({ url }) {
  return <div className="formwrap">
    <div className="formbar"><b>老師開場：</b>用自己的 Google 帳號登入、建立場次，再投影 QR Code 讓學生用課堂代碼加入。
      <a href={url} target="_blank" rel="noopener">畫面太小或無法登入？另開分頁 ↗</a></div>
    <iframe src={url} title="形成性評量教師控台" allow="clipboard-write; fullscreen" />
  </div>;
}
