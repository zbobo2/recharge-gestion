// Run: node tests/gas.test.js — checks google/Code.gs with fake Google services.
const assert = require('assert'), fs = require('fs'), vm = require('vm');
const props = {}, files = {}, sheets = {};
function file(name, content) { return { name, content, t: Date.now() + Object.keys(files).length, getName() { return this.name; }, setContent(c) { this.content = c; this.t = Date.now() + 1000; }, getLastUpdated() { return new Date(this.t); }, getBlob() { const f = this; return { getDataAsString: () => f.content }; } }; }
const it = arr => { let i = 0; return { hasNext: () => i < arr.length, next: () => arr[i++] }; };
const folder = { getFilesByName: n => it(files[n] ? [files[n]] : []), createFile: (n, c) => (files[n] = file(n, c)), getFiles: () => it(Object.values(files)) };
function sheet(name) { return { name, vals: null, clearContents() { this.vals = null; }, getRange() { const s = this; return { setValues(v) { s.vals = v; }, setFontWeight() {} }; }, setFrozenRows() {} }; }
const ctx = {
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
  Utilities: { getUuid: () => 'aaaa-bbbb-cccc-dddd', formatDate: (d, tz, f) => f === 'HHmm' ? '1200' : '2026-12-03' },
  Session: { getScriptTimeZone: () => 'Africa/Casablanca' },
  Logger: { log: () => {} },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  ContentService: { MimeType: { JSON: 'json' }, createTextOutput: s => ({ s, setMimeType() { return this; } }) },
  DriveApp: { getFoldersByName: () => it([folder]), createFolder: () => folder },
  SpreadsheetApp: { getActive: () => ({ getName: () => 'Untitled spreadsheet', rename() {}, getSheetByName: n => sheets[n] || null, insertSheet: n => (sheets[n] = sheet(n)) }) },
  JSON, String, Object, Date
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname + '/../google/Code.gs', 'utf8'), ctx);
const call = body => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(body) } }).s);
ctx.setup();
const key = props.KEY;
assert.ok(key && key.length > 20);
assert.strictEqual(call({ key: 'bad', action: 'ping' }).ok, false);
assert.strictEqual(call({ key, action: 'ping' }).ok, true);
const data = { app: 'recharge-gestion', sales: [{ id: 's1' }] };
let r = call({ key, action: 'backup', data, tables: { Ventes: [['A', 'B'], [1]] } });
assert.strictEqual(r.file, 'recharge-2026-12-03.json');
assert.deepStrictEqual(sheets.Ventes.vals, [['A', 'B'], [1, '']]);
r = call({ key, action: 'backup', tag: 'avant-effacement', data: { app: 'recharge-gestion', sales: [{ id: 'OLD' }] } });
assert.strictEqual(r.file, 'recharge-2026-12-03-1200-avant-effacement.json');
r = call({ key, action: 'latest' });
assert.strictEqual(r.file, 'recharge-2026-12-03.json');
assert.strictEqual(r.data.sales[0].id, 's1');
console.log('gas tests passed');
