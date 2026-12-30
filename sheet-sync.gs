/* Scout FRC: Google Sheet sync
   Paste this whole file into the sheet's Apps Script editor (Extensions > Apps Script), replacing what's there.
   1. Set the three passwords below (all different).
   2. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone.
      Google asks you to authorize the script: allow it. It needs this sheet and Google Drive (robot photos are
      kept as picture files in a folder next to the sheet).
   3. Copy the Web app link (it ends in /exec) into the hub: Data tab > Cloud sync.
   After changing this file, deploy again with Deploy > Manage deployments > edit (pencil) > Version: New version,
   so the link stays the same.

   The sheet gets one tab per kind of data: Matches, Pre-scouting, Event (schedule, team list, event details, pick list and scout rotation)
   and Tabletop (each team's season from The Blue Alliance, one row per team).
   Robot photos are picture files in a Drive folder next to the sheet ("<sheet name> photos"); the Photos tab lists them,
   one row per photo, with a link to each. A deleted photo keeps its row (marked deleted) so every hub deletes it too.
   Each row is one record; the last two columns (ts, data) are what the app reads back, so leave them alone.
   You can sort or filter a copy, but don't edit or delete rows here: hubs would just put them back.
   One sheet holds one event. For the next event, make a copy of the empty sheet (or clear its tabs). */

/* Three passwords:
   READ_PASSWORD   for anyone who only views (strategy, drive team, pit, parents): a hub connected with it gets everything
                   and can change nothing. Share it widely.
   HUB_PASSWORD    for lead scouts and strategy leads: a hub connected with it can scan, edit and send changes here.
                   Uploads without it are refused, whatever app sends them.
   SCOUT_PASSWORD  every scout types it once on their phone (not case-sensitive). Phones mix it into their codes, and
                   hubs refuse codes made without it. Hubs connected with the hub password get it from here.
                   Phones with internet can also upload pre-scouting and robot photos here (Send to hub > Upload)
                   and claim teams to pre-scout (Claims tab), signed with it; the password itself is never sent.
                   Match data still goes to a hub by QR code. */
const READ_PASSWORD = 'change-me';
const HUB_PASSWORD = 'change-me';
const SCOUT_PASSWORD = 'change-me';

function doGet() {
  return out({ok: true, app: 'scout-frc-sync', msg: 'Scouting sync is running. Paste this page\'s address into the hub.'});
}

function doPost(e) {
  let q;
  try { q = JSON.parse(e.postData.contents); } catch (err) { return out({ok: false, error: 'Bad request'}); }
  const pws = [READ_PASSWORD, HUB_PASSWORD, SCOUT_PASSWORD].map(p => String(p || '').trim());
  if (pws.some(p => !p || p === 'change-me')) return out({ok: false, error: 'Set the three passwords at the top of the script, then deploy a new version.'});
  if (new Set(pws.map(p => p.toLowerCase())).size < 3) return out({ok: false, error: 'The three passwords in the script must all be different.'});
  if (q.op === 'scoutPut' || q.op === 'scoutClaim') { // from a phone: signed with the scout password instead of carrying a password
    const lock = LockService.getScriptLock();
    lock.waitLock(25000);
    try { const ss = SpreadsheetApp.getActiveSpreadsheet(); return out(q.op === 'scoutPut' ? scoutPut(ss, q, pws[2]) : scoutClaim(ss, q, pws[2])); } finally { lock.releaseLock(); }
  }
  const pw = String(q.pw || '').trim(), role = pw === pws[1] ? 'hub' : pw === pws[0] ? 'read' : '';
  if (!role) return out({ok: false, code: 'pw', error: 'Wrong password'});
  const lock = LockService.getScriptLock();
  lock.waitLock(25000); // one hub at a time, so two uploads never overwrite each other
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet(), ev = getEvent(ss), want = String(q.event || '').toLowerCase();
    const base = {ok: true, event: ev, sheet: ss.getUrl(), role: role};
    if (role === 'hub') base.scout = pws[2]; // hubs check scanned codes with it
    if (want && ev && want !== ev) {
      return out({ok: false, error: 'This sheet is for event ' + ev + ', but this hub is on ' + want + '. Use a new sheet for each event.'});
    }
    if (q.op === 'ping') return out(base);
    if (q.op === 'put') {
      if (role !== 'hub') return out({ok: false, code: 'ro', error: 'This password can only read. Sending changes needs the hub password.'});
      if (want === 'sample') return out({ok: false, error: 'Sample data is never sent to the sheet. Start a new event on this hub first.'});
      if (want && !ev) { setEvent(ss, want); base.event = want; }
      const saved = {};
      (q.tables || []).forEach(t => { saved[t.name] = put(ss, t); });
      base.saved = saved;
      return out(base);
    }
    if (q.op === 'photoPut' || q.op === 'photoDel') {
      if (role !== 'hub') return out({ok: false, code: 'ro', error: 'This password can only read. Sending changes needs the hub password.'});
      base.saved = q.op === 'photoPut' ? photoPut(ss, q.photos || []) : photoDel(ss, q.keys || []);
      return out(base);
    }
    if (q.op === 'photoGet') { base.photos = photoGet(ss, q.keys || []); return out(base); }
    if (q.op === 'get') {
      const tables = {};
      ['Matches', 'Pre-scouting', 'Event', 'Tabletop', 'Photos', 'Claims'].forEach(name => { tables[name] = get(ss, name); }); // an app that doesn't know a tab just ignores it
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

/* robot photos: picture files in a Drive folder next to the sheet, listed on the Photos tab.
   A row's data is {team, id, ts, by, f: the file's id} or, once deleted, {team, id, del: 1}. */
const PHOTO_HEAD = ['team', 'by', 'file'];
function photoFolder(ss) {
  const sh = ss.getSheetByName('Settings') || ss.insertSheet('Settings'), id = String(sh.getRange(2, 2).getValue() || '');
  if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (err) {} }
  const parents = DriveApp.getFileById(ss.getId()).getParents(), where = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();
  const f = where.createFolder(ss.getName() + ' photos');
  sh.getRange(2, 1, 1, 2).setValues([['photos folder', f.getId()]]);
  return f;
}
function photoRows(ss) {
  const m = {};
  get(ss, 'Photos').forEach(r => { try { m[r.key] = JSON.parse(r.data); } catch (err) {} });
  return m;
}
function photoPut(ss, photos) {
  const have = photoRows(ss), recs = []; let folder = null;
  photos.forEach(p => {
    const key = p.team + '.' + p.id, m = /^data:image\/\w+;base64,(.+)$/.exec(String(p.data || ''));
    if (have[key] || !m || !(Number(p.team) > 0)) return; // already here (or deleted: a deletion wins)
    folder = folder || photoFolder(ss);
    const file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[1]), 'image/jpeg', 'Team ' + p.team + ' ' + p.id + '.jpg'));
    recs.push({key: key, ts: Number(p.ts) || 0, row: [Number(p.team), String(p.by || ''), file.getUrl()],
      data: JSON.stringify({team: Number(p.team), id: String(p.id), ts: Number(p.ts) || 0, by: String(p.by || ''), f: file.getId()})});
    have[key] = 1;
  });
  return recs.length ? put(ss, {name: 'Photos', head: PHOTO_HEAD, recs: recs}) : {added: 0, updated: 0, kept: 0};
}
function photoDel(ss, keys) {
  const have = photoRows(ss), recs = [], now = Math.floor(Date.now() / 60000);
  keys.forEach(key => {
    const p = have[key]; if (!p || p.del) return;
    try { DriveApp.getFileById(p.f).setTrashed(true); } catch (err) {}
    recs.push({key: key, ts: Math.max(now, (Number(p.ts) || 0) + 1), row: [p.team, p.by || '', 'deleted'], data: JSON.stringify({team: p.team, id: p.id, del: 1})});
  });
  return recs.length ? put(ss, {name: 'Photos', head: PHOTO_HEAD, recs: recs}) : {added: 0, updated: 0, kept: 0};
}
function photoGet(ss, keys) {
  const have = photoRows(ss), outList = [];
  keys.slice(0, 20).forEach(key => {
    const p = have[key]; if (!p || p.del || !p.f) return;
    try { outList.push({team: p.team, id: p.id, ts: p.ts, by: p.by, data: 'data:image/jpeg;base64,' + Utilities.base64Encode(DriveApp.getFileById(p.f).getBlob().getBytes())}); } catch (err) {}
  });
  return outList;
}

/* a phone's upload of pre-scouting and robot photos. q.data is the upload as text; q.sig is the SHA-256 (hex) of
   "<scout password, lowercased>~<q.data>", so only phones with the scout password can add data, and the password
   itself never travels. Refused for another event, and when the phone's app version doesn't match the sheet's columns. */
// checks a phone's request: the scout password signature and the event. Gives {d, ev} or {err}.
function scoutOpen(ss, q, spw) {
  const data = String(q.data || ''), bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, spw.toLowerCase() + '~' + data, Utilities.Charset.UTF_8);
  const want = bytes.map(b => ((b + 256) % 256).toString(16).padStart(2, '0')).join('');
  if (String(q.sig || '') !== want) return {err: {ok: false, code: 'spw', error: 'Wrong scout password on this phone. Fix it (Change it, under Send to hub), then try again.'}};
  let d; try { d = JSON.parse(data); } catch (err) { return {err: {ok: false, error: 'Bad request'}}; }
  const ev = getEvent(ss), mine = String(d.event || '').toLowerCase();
  if (!ev) return {err: {ok: false, error: 'The sheet has no event yet. A lead scout\'s hub sets it at its first sync; try again after that.'}};
  if (mine !== ev) return {err: {ok: false, code: 'ev', error: 'This phone is on event ' + (mine || '(none)') + ', but the sheet is for ' + ev + '. Scan this event\'s schedule or team list from the hub first.'}};
  return {d: d, ev: ev};
}
function scoutPut(ss, q, spw) {
  const c = scoutOpen(ss, q, spw); if (c.err) return c.err;
  const d = c.d, ev = c.ev, head = (d.head || []).map(String), pre = (d.pre || []).filter(r => /^\d+$/.test(String(r.key)) && Array.isArray(r.row) && r.data);
  const saved = {event: ev};
  if (pre.length) {
    const sh = ss.getSheetByName('Pre-scouting');
    if (sh && sh.getLastRow() > 0 && sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String).join('|') !== ['key'].concat(head, ['ts', 'data']).join('|')) {
      return {ok: false, code: 'ver', error: 'This phone\'s app is a different version from the hubs\'. Close the app and open it again with internet, then upload again.'};
    }
    saved.pre = put(ss, {name: 'Pre-scouting', head: head, recs: pre});
  }
  saved.photos = photoPut(ss, d.photos || []);
  return {ok: true, event: ev, saved: saved};
}

/* a phone claiming a team to pre-scout (or releasing it): one row per team on the Claims tab, the newest wins.
   Every hub reads the tab, and pre-scouters see "Avery is on it" on their checklist. */
function scoutClaim(ss, q, spw) {
  const c = scoutOpen(ss, q, spw); if (c.err) return c.err;
  const t = Number(c.d.team), by = String(c.d.scout || '').slice(0, 40), rel = c.d.rel ? 1 : 0, at = Date.now();
  if (!(t > 0)) return {ok: false, error: 'Bad team number'};
  put(ss, {name: 'Claims', head: ['updated', 'team', 'by', 'status'], recs: [{key: String(t), ts: Math.floor(at / 60000),
    row: [Utilities.formatDate(new Date(at), ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd HH:mm'), t, by, rel ? 'released' : 'claimed'],
    data: JSON.stringify({team: t, by: by, at: at, rel: rel})}]});
  return {ok: true, event: c.ev, at: at};
}
