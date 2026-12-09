/* A3-3 isolated preview persistence. Never reads/writes localStorage. */
(function (root) {
  'use strict';
  const KEY = 'wakeel_a3_3_preview_session_v1';
  const copy = value => JSON.parse(JSON.stringify(value));
  let memory = null;
  let mode = 'memory';
  function session() {
    try { const s = root.sessionStorage; return s && typeof s.getItem === 'function' ? s : null; }
    catch (_) { return null; }
  }
  function load(initial) {
    if (memory !== null) return copy(memory);
    const store = session();
    if (store) {
      try {
        const parsed = JSON.parse(store.getItem(KEY) || 'null');
        if (parsed && parsed.version === 1 && parsed.payload && typeof parsed.payload === 'object') {
          memory = copy(parsed.payload);
          mode = 'session';
          return copy(memory);
        }
      } catch (_) { /* malformed/blocked store: restore seed instead */ }
    }
    save(initial);
    return copy(memory);
  }
  function save(value) {
    memory = copy(value);
    const store = session();
    if (store) {
      try {
        store.setItem(KEY, JSON.stringify({version:1,payload:memory}));
        mode = 'session';
        return {saved:true,mode};
      } catch (_) { /* fallback to in-memory data */ }
    }
    mode = 'memory';
    return {saved:false,mode};
  }
  function reset(initial) { return save(initial); }
  function status() { return {mode,persistentForTab:mode==='session',cleanupComplete:false,isolated:true}; }
  function cleanupLegacy() { return {complete:false,removed:0,skipped:true}; }
  root.WakeelDemoStorage = Object.freeze({load,save,reset,status,cleanupLegacy,storeKey:KEY});
})(typeof globalThis !== 'undefined' ? globalThis : this);
