/**
 * 「二元一次聯立方程式的幾何意義」前後測回傳＋教師看板
 *
 * 部署方式（同一份程式，兩個部署作業）：
 *  1. 學生回傳用：網頁應用程式，執行身分「我」，誰可以存取「所有人」
 *     → 只接收 doPost（學生交卷），任何人都讀不到資料。
 *  2. 教師看板用：網頁應用程式，執行身分「我」，誰可以存取「只有我自己」
 *     → 用 OWNER 的 Google 帳號登入後開啟，不需要密碼。
 */
const OWNER = 'ghsghs1@gmail.com';     // 可以看教師看板的 Google 帳號
const SHEET_NAME = '前後測結果';
const HEAD = ['收到時間', '作答時間', '班級', '座號', '姓名', '裝置', '測驗', '得分', '題數', '各題對錯', '作答內容'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.appendRow(HEAD); sh.setFrozenRows(1); }
  return sh;
}

function isOwner_() {
  try { return Session.getActiveUser().getEmail().toLowerCase() === OWNER.toLowerCase(); } catch (e) { return false; }
}

// 學生交卷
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

// 教師看板（只有 OWNER 登入時才開得起來）
function doGet(e) {
  if (!isOwner_()) {
    return HtmlService.createHtmlOutput('<p style="font:16px sans-serif;padding:24px">前後測回傳服務運作中。教師看板請用教師的 Google 帳號開啟。</p>');
  }
  return HtmlService.createHtmlOutputFromFile('Teacher')
    .setTitle('教師看板｜二元一次聯立方程式的幾何意義')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// 看板讀取資料（伺服器端再檢查一次身分）
function getRows() {
  if (!isOwner_()) throw new Error('沒有權限');
  const v = sheet_().getDataRange().getValues(); v.shift();
  return v.map(x => ({ ts: x[1] || (x[0] instanceof Date ? x[0].toISOString() : String(x[0])), cls: String(x[2]), seat: String(x[3]), name: x[4], test: x[6], score: x[7], total: x[8], items: x[9] }));
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
