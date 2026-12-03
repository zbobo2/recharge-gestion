/* Recharge Gestion — storage (IndexedDB). All records are also kept in memory (DB.data) for fast screens. */
var DB = (function () {
  'use strict';
  var NAME = 'recharge-gestion', VER = 1;
  var STORES = ['clients', 'sales', 'payments', 'moves', 'expenses', 'days', 'meta'];
  var db = null;
  var data = {};

  function keyOf(store) { return store === 'days' ? 'day' : 'id'; }

  function open() {
    return new Promise(function (res, rej) {
      var rq = indexedDB.open(NAME, VER);
      rq.onupgradeneeded = function () {
        var d = rq.result;
        STORES.forEach(function (s) { if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: keyOf(s) }); });
      };
      rq.onsuccess = function () { db = rq.result; res(); };
      rq.onerror = function () { rej(rq.error); };
    });
  }

  function getAll(s) {
    return new Promise(function (res, rej) {
      var rq = db.transaction(s).objectStore(s).getAll();
      rq.onsuccess = function () { res(rq.result || []); };
      rq.onerror = function () { rej(rq.error); };
    });
  }

  async function load() {
    await open();
    for (var i = 0; i < STORES.length; i++) data[STORES[i]] = await getAll(STORES[i]);
    return data;
  }

  function memPut(store, rec) {
    var k = keyOf(store), arr = data[store];
    for (var i = 0; i < arr.length; i++) if (arr[i][k] === rec[k]) { arr[i] = rec; return; }
    arr.push(rec);
  }

  /** Write several records in ONE transaction: [[store, record], ...]. All or nothing. */
  function putMany(pairs) {
    return new Promise(function (res, rej) {
      var stores = pairs.map(function (p) { return p[0]; }).filter(function (s, i, a) { return a.indexOf(s) === i; });
      var tx = db.transaction(stores, 'readwrite');
      pairs.forEach(function (p) { tx.objectStore(p[0]).put(JSON.parse(JSON.stringify(p[1]))); });
      tx.oncomplete = function () { pairs.forEach(function (p) { memPut(p[0], p[1]); }); res(); if (api.onChange) api.onChange(stores); };
      tx.onerror = function () { rej(tx.error); };
      tx.onabort = function () { rej(tx.error || new Error('aborted')); };
    });
  }

  function put(store, rec) { return putMany([[store, rec]]); }

  function dump() {
    var out = { app: 'recharge-gestion', version: 1, exportedAt: new Date().toISOString() };
    STORES.forEach(function (s) { out[s] = data[s]; });
    return out;
  }

  /** Replace everything with a backup (used by Restore only, after the user confirms). */
  function restore(backup) {
    if (!backup || backup.app !== 'recharge-gestion') return Promise.reject(new Error('Fichier non valide'));
    return new Promise(function (res, rej) {
      var tx = db.transaction(STORES, 'readwrite');
      STORES.forEach(function (s) {
        var st = tx.objectStore(s);
        st.clear();
        (backup[s] || []).forEach(function (r) { st.put(r); });
      });
      tx.oncomplete = function () { STORES.forEach(function (s) { data[s].length = 0; (backup[s] || []).forEach(function (r) { data[s].push(r); }); }); res(); };
      tx.onerror = function () { rej(tx.error); };
    });
  }

  /** Empty some stores (used by Reset only, after a backup and the user's confirmation). */
  function clearStores(list) {
    return new Promise(function (res, rej) {
      var tx = db.transaction(list, 'readwrite');
      list.forEach(function (s) { tx.objectStore(s).clear(); });
      tx.oncomplete = function () { list.forEach(function (s) { data[s].length = 0; }); res(); if (api.onChange) api.onChange(list); };
      tx.onerror = function () { rej(tx.error); };
    });
  }

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  var api = { load: load, put: put, putMany: putMany, dump: dump, restore: restore, clearStores: clearStores, uid: uid, data: data, onChange: null };
  return api;
})();
