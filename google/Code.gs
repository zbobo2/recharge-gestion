/**
 * Recharge Gestion — Google backup (Apps Script bound to a Google Sheet).
 * Receives the phone's data, keeps a JSON copy per day in Google Drive and rewrites readable tabs in this Sheet.
 * Setup: see SETUP.md. The secret key lives in Script Properties (never in this file).
 */
var FOLDER_NAME = 'Recharge Gestion - sauvegardes';

/** Run ONCE from the editor: creates the key and the folder, shows the key in the log. */
function setup() {
  var p = PropertiesService.getScriptProperties();
  var k = p.getProperty('KEY');
  if (!k) {
    k = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    p.setProperty('KEY', k);
  }
  folder_();
  var ss = SpreadsheetApp.getActive();
  if (ss && /^(Untitled|Feuille|Sans titre)/i.test(ss.getName())) ss.rename('Recharge Gestion');
  Logger.log('CLE A COPIER DANS L\'APPLI : ' + k);
}

function doGet() {
  return ContentService.createTextOutput('Recharge Gestion backup: OK');
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var req = JSON.parse(e.postData.contents);
    var key = PropertiesService.getScriptProperties().getProperty('KEY');
    if (!key || req.key !== key) return out_({ ok: false, error: 'cle invalide' });
    if (req.action === 'ping') return out_({ ok: true });
    if (req.action === 'backup') {
      var name = 'recharge-' + day_() + (req.tag ? '-' + time_() + '-' + String(req.tag).replace(/[^a-z0-9-]/gi, '') : '') + '.json';
      saveFile_(name, JSON.stringify(req.data));
      if (req.tables) writeTables_(req.tables);
      return out_({ ok: true, file: name, at: new Date().toISOString() });
    }
    if (req.action === 'latest') {
      var f = latestFile_();
      return out_({ ok: true, file: f ? f.getName() : null, data: f ? JSON.parse(f.getBlob().getDataAsString()) : null });
    }
    return out_({ ok: false, error: 'action inconnue' });
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function day_() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd'); }
function time_() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'HHmm'); }

function folder_() {
  var it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}

/** One file per day, overwritten during the day. Files tagged (e.g. before a reset) are never overwritten. */
function saveFile_(name, content) {
  var folder = folder_(), it = folder.getFilesByName(name);
  if (it.hasNext()) it.next().setContent(content);
  else folder.createFile(name, content, 'application/json');
}

function latestFile_() {
  var it = folder_().getFiles(), best = null;
  while (it.hasNext()) {
    var f = it.next(), n = f.getName();
    if (!/^recharge-\d{4}-\d{2}-\d{2}\.json$/.test(n)) continue;
    if (!best || f.getLastUpdated() > best.getLastUpdated()) best = f;
  }
  return best;
}

/** tables = { "Ventes": [[header...], [row...], ...], ... } — each tab is fully rewritten. */
function writeTables_(tables) {
  var ss = SpreadsheetApp.getActive();
  Object.keys(tables).forEach(function (name) {
    var rows = tables[name];
    if (!rows || !rows.length) return;
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    sh.clearContents();
    var w = rows[0].length;
    rows = rows.map(function (r) { r = r.slice(0, w); while (r.length < w) r.push(''); return r; });
    sh.getRange(1, 1, rows.length, w).setValues(rows);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, w).setFontWeight('bold');
  });
  var info = ss.getSheetByName('Info') || ss.insertSheet('Info', 0);
  info.getRange('A1:B1').setValues([['Derniere synchro', new Date()]]);
}
