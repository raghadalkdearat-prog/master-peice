/* Demo-only browser persistence. This script is not loaded by any page until A3-6. */
(function (root) {
'use strict';
// TODO(BACKEND): replace browser persistence with authenticated server-side data access.
const STORE_KEY = 'wakeel_demo_state_v3';
const CLEANUP_FLAG = 'wakeel_legacy_cleanup_v1';
// TEMPORARY ONE-TIME CLEANUP (remove this block after the demo migration window).
// This list is intentionally exact: never enumerate or clear unrelated storage.
const LEGACY_KEYS = Object.freeze([
  'wakeel_workflow_v2',
  'wakeel_admin_demo_v1',
  'wakeel_demo_session_v1',
  'wakeel_client_profile_demo_v1',
  'wakeel_agent_demo_v1',
  'wakeel_client_preferences_demo_v1',
  'wakeel_client_requests_v1',
  'wakeel_client_notifications_demo_v1',
  'wakeel_client_reviews_demo_v1',
  'wakeel_support_tickets_demo_v1',
  'wakeel_admin_credentials_v1',
  'wakeel_client_credentials_v1'
]);
const clone = value => JSON.parse(JSON.stringify(value));
let cache = null;
let mode = 'memory';
let cleanupComplete = false;
function session() {
  try { const s = root.sessionStorage; if (!s || typeof s.getItem !== 'function') return null; return s; }
  catch (_) { return null; }
}
function cleanupLegacy() {
  const s = session();
  // If session storage is unavailable, do not delete anything: retry later.
  if (!s) return { complete: false, removed: 0, unavailable: true };
  try {
    if (s.getItem(CLEANUP_FLAG) === '1') {
      cleanupComplete = true;
      return { complete: true, removed: 0, alreadyDone: true };
    }
  } catch (_) { return { complete: false, removed: 0, unavailable: true }; }
  let old;
  try { old = root.localStorage; }
  catch (_) { return { complete: false, removed: 0, unavailable: true }; }
  if (!old || typeof old.removeItem !== 'function') return { complete: false, removed: 0, unavailable: true };
  let removed = 0;
  try {
    // Do NOT read or migrate legacy values. removeItem is idempotent.
    for (const key of LEGACY_KEYS) { old.removeItem(key); removed++; }
    s.setItem(CLEANUP_FLAG, '1');
    cleanupComplete = true;
    return { complete: true, removed };
  } catch (_) {
    // Failed cleanup is not marked done and is retried on next initialization.
    return { complete: false, removed, unavailable: true };
  }
}
function load(initialState) {
  if (cache !== null) return clone(cache);
  const s = session();
  if (s) {
    try {
      const raw = s.getItem(STORE_KEY);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1 && parsed.payload && typeof parsed.payload === 'object' && !Array.isArray(parsed.payload)) {
          cache = clone(parsed.payload);
          mode = 'session';
          return clone(cache);
        }
      }
    } catch (_) { /* invalid/unavailable storage: use initial state */ }
  }
  cache = clone(initialState);
  save(cache);
  return clone(cache);
}
function save(nextState) {
  // Memory is always updated, even if storage is blocked/full.
  cache = clone(nextState);
  const s = session();
  if (s) {
    try {
      s.setItem(STORE_KEY, JSON.stringify({ version: 1, payload: cache }));
      mode = 'session';
      return { saved: true, mode };
    } catch (_) { /* quota or blocked storage */ }
  }
  mode = 'memory';
  return { saved: false, mode };
}
function reset(initialState) {
  // Reset does not touch the one-time cleanup marker or unrelated keys.
  return save(initialState);
}
function snapshot() { return cache === null ? null : clone(cache); }
function status() { return { mode, persistentForTab: mode === 'session', cleanupComplete }; }
const api = Object.freeze({ load, save, reset, snapshot, status, cleanupLegacy, legacyKeys: LEGACY_KEYS, storeKey: STORE_KEY, cleanupFlag: CLEANUP_FLAG });
root.WakeelDemoStorage = api;
if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

