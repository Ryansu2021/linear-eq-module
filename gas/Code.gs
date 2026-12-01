/**
 * 「二元一次聯立方程式的幾何意義」前後測回傳＋教師看板
 *
 * 部署方式（同一份程式，兩個部署作業）：
 *  1. 學生回傳用：網頁應用程式，執行身分「我」，誰可以存取「所有人」
 *     → 接收學生交卷；開啟網址是教師看板，其他老師要輸入訪客密碼才看得到資料。
 *  2. 教師專用：網頁應用程式，執行身分「我」，誰可以存取「只有我自己」
 *     → OWNER 用 Google 帳號開啟，不用密碼，並可設定／更換訪客密碼。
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

// 教師看板頁面（任何人都打得開頁面；資料要 OWNER 或訪客密碼才拿得到）
function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('Teacher')
    .setTitle('教師看板｜二元一次聯立方程式的幾何意義')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// 看板讀取資料（伺服器端檢查身分）
function getRows(pw) {
  requireView_(pw);
  const v = sheet_().getDataRange().getValues(); v.shift();
  return v.map(x => ({ ts: x[1] || (x[0] instanceof Date ? x[0].toISOString() : String(x[0])), cls: String(x[2]), seat: String(x[3]), name: x[4], test: x[6], score: x[7], total: x[8], items: x[9] }));
}

/* ===== 教師看板身分：OWNER 的 Google 帳號直接進入；其他老師輸入「訪客密碼」 =====
 * 訪客密碼只存雜湊值（指令碼屬性 GUEST_HASH / GUEST_SALT），程式碼與網頁原始碼都看不到。
 * 由 OWNER 在看板上按「設定訪客密碼」自行設定或更換；連續輸錯 8 次暫停 10 分鐘。 */
function hash_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
function guestOk_(pw) {
  if (!pw) return false;
  const P = PropertiesService.getScriptProperties();
  const h = P.getProperty('GUEST_HASH'), salt = P.getProperty('GUEST_SALT');
  if (!h || !salt) return false;
  const c = CacheService.getScriptCache();
  const fails = Number(c.get('pwfail') || 0);
  if (fails >= 8) throw new Error('密碼輸錯太多次，請 10 分鐘後再試。');
  if (hash_(salt + String(pw)) === h) return true;
  c.put('pwfail', String(fails + 1), 600);
  return false;
}
function canView_(pw) { return isOwner_() || guestOk_(pw); }
function requireView_(pw) { if (!canView_(pw)) throw new Error('密碼不正確，或沒有權限。'); }
/** 看板開啟時確認身分：{ ok: 可以看, owner: 是 OWNER 本人, hasGuest: 已設定訪客密碼 } */
function amITeacher(pw) {
  const owner = isOwner_();
  return JSON.stringify({ ok: owner || guestOk_(pw), owner: owner,
    hasGuest: owner ? !!PropertiesService.getScriptProperties().getProperty('GUEST_HASH') : undefined });
}
/** OWNER 設定／更換訪客密碼（傳空字串＝停用訪客密碼） */
function setGuestPassword(pw) {
  if (!isOwner_()) throw new Error('只有課程擁有者的 Google 帳號可以設定訪客密碼。');
  const P = PropertiesService.getScriptProperties();
  pw = String(pw || '');
  if (!pw) { P.deleteProperty('GUEST_HASH'); P.deleteProperty('GUEST_SALT'); return JSON.stringify({ ok: true, off: true }); }
  if (pw.length < 8) throw new Error('訪客密碼至少要 8 個字元。');
  const salt = Utilities.getUuid();
  P.setProperties({ GUEST_SALT: salt, GUEST_HASH: hash_(salt + pw) });
  CacheService.getScriptCache().remove('pwfail');
  return JSON.stringify({ ok: true });
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
