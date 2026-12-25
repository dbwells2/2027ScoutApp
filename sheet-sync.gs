/* Scout FRC: Google Sheet sync
   Paste this whole file into the sheet's Apps Script editor (Extensions > Apps Script), replacing what's there.
   1. Change the password on the next line. Every hub types the same password.
   2. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone.
   3. Copy the Web app link (it ends in /exec) into the hub: Data tab > Cloud sync.
   After changing this file, deploy again with Deploy > Manage deployments > edit (pencil) > Version: New version,
   so the link stays the same.

   The sheet gets one tab per kind of data: Matches, Pre-scouting and Event (schedule, team list, event details, pick list and scout rotation).
   Each row is one record; the last two columns (ts, data) are what the app reads back, so leave them alone.
   You can sort or filter a copy, but don't edit or delete rows here: hubs would just put them back.
   One sheet holds one event. For the next event, make a copy of the empty sheet (or clear its tabs). */

const PASSWORD = 'change-me';

function doGet() {
  return out({ok: true, app: 'scout-frc-sync', msg: 'Scouting sync is running. Paste this page\'s address into the hub.'});
}

function doPost(e) {
  let q;
  try { q = JSON.parse(e.postData.contents); } catch (err) { return out({ok: false, error: 'Bad request'}); }
  if (PASSWORD === 'change-me') return out({ok: false, error: 'Set the team password at the top of the script, then deploy a new version.'});
  if (q.pw !== PASSWORD) return out({ok: false, error: 'Wrong team password'});
  const lock = LockService.getScriptLock();
  lock.waitLock(25000); // one hub at a time, so two uploads never overwrite each other
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet(), ev = getEvent(ss), want = String(q.event || '').toLowerCase();
    const base = {ok: true, event: ev, sheet: ss.getUrl()};
    if (want && ev && want !== ev) {
      return out({ok: false, error: 'This sheet is for event ' + ev + ', but this hub is on ' + want + '. Use a new sheet for each event.'});
    }
    if (q.op === 'ping') return out(base);
    if (q.op === 'put') {
      if (want && !ev) { setEvent(ss, want); base.event = want; }
      const saved = {};
      (q.tables || []).forEach(t => { saved[t.name] = put(ss, t); });
      base.saved = saved;
      return out(base);
    }
    if (q.op === 'get') {
      const tables = {};
      ['Matches', 'Pre-scouting', 'Event'].forEach(name => { tables[name] = get(ss, name); });
      base.tables = tables;
      return out(base);
    }
    return out({ok: false, error: 'Unknown request'});
  } finally {
    lock.releaseLock();
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* the event this sheet holds, kept on a Settings tab */
function getEvent(ss) {
  const sh = ss.getSheetByName('Settings');
  return sh ? String(sh.getRange(1, 2, 1, 1).getValues()[0][0] || '').toLowerCase() : '';
}
function setEvent(ss, ev) {
  const sh = ss.getSheetByName('Settings') || ss.insertSheet('Settings');
  sh.getRange(1, 1, 1, 2).setValues([['event', ev]]);
}

/* a tab's columns: key, then what the app sends to read (updated, match, team...), then ts and data.
   If the app's columns change (a new season's fields), the old tab is renamed "(old)" and a new one started. */
function tab(ss, name, head) {
  const full = ['key'].concat(head, ['ts', 'data']);
  let sh = ss.getSheetByName(name);
  if (sh && sh.getLastRow() > 0) {
    const cur = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
    if (cur.join('|') === full.join('|')) return sh;
    sh.setName(name + ' (old ' + Date.now() + ')');
    sh = null;
  }
  if (!sh) sh = ss.insertSheet(name);
  sh.getRange(1, 1, 1, full.length).setValues([full]).setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.getRange('A:A').setNumberFormat('@'); // keys like 12-254 stay text, not dates
  return sh;
}

/* add or replace rows: where the sheet already has a record, the newer one (higher ts) wins */
function put(ss, t) {
  const sh = tab(ss, t.name, t.head), w = t.head.length + 3, last = sh.getLastRow();
  const vals = last > 1 ? sh.getRange(2, 1, last - 1, w).getValues() : [];
  const at = {};
  vals.forEach((r, i) => { at[String(r[0])] = i; });
  let added = 0, updated = 0, kept = 0;
  (t.recs || []).forEach(r => {
    const line = [String(r.key)].concat(r.row.map(safe), [r.ts, r.data]), i = at[String(r.key)];
    if (i === undefined) { at[String(r.key)] = vals.length; vals.push(line); added++; }
    else if (Number(r.ts) >= Number(vals[i][w - 2])) { vals[i] = line; updated++; }
    else kept++;
  });
  if (vals.length) sh.getRange(2, 1, vals.length, w).setValues(vals);
  return {added: added, updated: updated, kept: kept};
}
// text starting with = + - @ would be read as a formula
function safe(x) { return typeof x === 'string' && /^[=+\-@]/.test(x) ? "'" + x : x; }

function get(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  const w = sh.getLastColumn(), vals = sh.getRange(1, 1, sh.getLastRow(), w).getValues(), head = vals.shift().map(String);
  const k = head.indexOf('key'), ts = head.indexOf('ts'), d = head.indexOf('data');
  return vals.filter(r => r[k] !== '' && r[d] !== '').map(r => ({key: String(r[k]), ts: Number(r[ts]), data: String(r[d])}));
}
