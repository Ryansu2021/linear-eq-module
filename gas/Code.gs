/**
 * 「二元一次聯立方程式的幾何意義」前後測回傳
 * 使用方式：在 Google 試算表 → 擴充功能 → Apps Script，貼上本程式，
 * 修改下方 TEACHER_KEY，再「部署 → 新增部署作業 → 網頁應用程式」：
 *   執行身分：我　／　誰可以存取：所有人
 * 部署後取得的 /exec 網址，就是網頁要用的 Apps Script 網址。
 */
const TEACHER_KEY = 'change-me';   // 教師看板讀取資料用的密碼，請自行修改
const SHEET_NAME = '前後測結果';
const HEAD = ['收到時間', '作答時間', '班級', '座號', '姓名', '裝置', '測驗', '得分', '題數', '各題對錯', '作答內容'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.appendRow(HEAD); sh.setFrozenRows(1); }
  return sh;
}

function doPost(e) {
  try {
    const r = JSON.parse(e.postData.contents);
    if (r.kind !== 'test') return out_({ ok: false });
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    sheet_().appendRow([new Date(), r.ts || '', String(r.cls || ''), String(r.seat || ''), r.name || '', r.device || '',
      r.test || '', r.score, r.total, JSON.stringify(r.items || {}), JSON.stringify(r.answers || {})]);
    lock.releaseLock();
    return out_({ ok: true });
  } catch (err) { return out_({ ok: false, error: String(err) }); }
}

function doGet(e) {
  const p = e.parameter || {};
  if (p.action !== 'list') return out_({ ok: true, msg: '前後測回傳服務運作中' });
  if (p.key !== TEACHER_KEY) return out_({ error: '教師密碼錯誤' });
  const v = sheet_().getDataRange().getValues(); v.shift();
  const rows = v.map(x => ({ ts: x[1] || (x[0] instanceof Date ? x[0].toISOString() : String(x[0])), cls: String(x[2]), seat: String(x[3]), name: x[4], test: x[6], score: x[7], total: x[8], items: x[9] }));
  return out_({ rows: rows });
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
