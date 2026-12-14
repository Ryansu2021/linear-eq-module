/**
 * 「二元一次聯立方程式的幾何意義」前後測回傳＋教師看板（研習教師用範本）
 *
 * 這份程式跟著試算表一起被「建立副本」。每位老師只要部署一次：
 *   部署 → 新增部署作業 → 類型「網頁應用程式」
 *   執行身分：我　／　誰可以存取：所有人
 * 部署完成後複製「網頁應用程式網址」，貼到課程網頁的「教師設定」頁。
 *
 * 學生成績只會寫進「這份」試算表（老師自己的 Google 雲端），不會傳到其他地方。
 * 教師看板密碼：寫在本試算表「設定」工作表的 B2 儲存格（只有老師自己看得到這份試算表）。
 */
const SHEET_NAME = '前後測結果';
const SET_NAME = '設定';
const HEAD = ['收到時間', '作答時間', '班級', '座號', '姓名', '裝置', '測驗', '得分', '題數', '各題對錯', '作答內容'];

function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function sheet_() {
  let sh = ss_().getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss_().insertSheet(SHEET_NAME); sh.appendRow(HEAD); sh.setFrozenRows(1); }
  return sh;
}
function settings_() {
  let sh = ss_().getSheetByName(SET_NAME);
  if (!sh) {
    sh = ss_().insertSheet(SET_NAME);
    sh.getRange('A1:B4').setValues([
      ['項目', '請填在 B 欄'],
      ['教師看板密碼', ''],
      ['說明', '在 B2 輸入一組只有你知道的密碼（至少 6 個字元），開啟教師看板時要輸入。'],
      ['提醒', '學生成績會寫在「前後測結果」工作表。請不要更改那張工作表的名稱與第一列標題。']]);
    sh.setColumnWidth(1, 140); sh.setColumnWidth(2, 520); sh.setFrozenRows(1);
  }
  return sh;
}
function boardPw_() { return String(settings_().getRange('B2').getValue() || '').trim(); }

/** 第一次可以在 Apps Script 編輯器按「執行」這個函式，建立工作表並完成授權（非必要） */
function setup() { sheet_(); settings_(); return '已建立「前後測結果」與「設定」工作表。'; }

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

// ?ping=1：課程網頁「教師設定」用來確認部署成功；其他：教師看板頁面
function doGet(e) {
  if (e && e.parameter && e.parameter.ping) {
    sheet_(); settings_();
    return out_({ ok: true, app: 'lem', v: 2, hasPw: !!boardPw_() });
  }
  return HtmlService.createHtmlOutputFromFile('Teacher')
    .setTitle('教師看板｜二元一次聯立方程式的幾何意義')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* ===== 教師看板身分：輸入「設定」工作表 B2 的密碼；連續輸錯 8 次暫停 10 分鐘 ===== */
function pwOk_(pw) {
  const want = boardPw_();
  if (!want || !pw) return false;
  const c = CacheService.getScriptCache();
  const fails = Number(c.get('pwfail') || 0);
  if (fails >= 8) throw new Error('密碼輸錯太多次，請 10 分鐘後再試。');
  if (String(pw) === want) { c.remove('pwfail'); return true; }
  c.put('pwfail', String(fails + 1), 600);
  return false;
}
function requireView_(pw) { if (!pwOk_(pw)) throw new Error('密碼不正確。'); }
/** 看板開啟時確認：{ ok: 可以看, needSetup: 還沒在「設定」B2 填密碼 } */
function amITeacher(pw) {
  const has = !!boardPw_();
  return JSON.stringify({ ok: has && pwOk_(pw), needSetup: !has });
}
// 看板讀取資料
function getRows(pw) {
  requireView_(pw);
  const v = sheet_().getDataRange().getValues(); v.shift();
  return v.map(x => ({ ts: x[1] || (x[0] instanceof Date ? x[0].toISOString() : String(x[0])), cls: String(x[2]), seat: String(x[3]), name: x[4], test: x[6], score: x[7], total: x[8], items: x[9] }));
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
