const VaultSync = (() => {
  const CFG = typeof SYNC_CONFIG !== 'undefined' && SYNC_CONFIG ? SYNC_CONFIG : {};
  const BASE = String(CFG.url || '').replace(/\/+$/, ''), KEY = String(CFG.key || ''), ON = !!(BASE && KEY);
  const LOCK = 'delsol-vault-sync', AFTER_SAVE = 2000, PAUSE0 = 5000, PAUSE_MAX = 300000;
   
   
  const PACE = { every: 60000, active: 10000, activeFor: 120000, focusGap: 3000 };
  let actAt = Date.now(), focusAt = 0;
  const active = () => !document.hidden && Date.now() - actAt < PACE.activeFor;
  const pace = () => (active() ? PACE.active : PACE.every);
  const BATCH_N = 100, BATCH_BYTES = 2 * 1024 * 1024, FILE_BYTES = 2 * 1024 * 1024, FILES = ['photo', 'voice'];  
  const WAIT = 30000, WAIT_FILE = 90000;  
  const STOP = ['denied', 'not_found', 'wiped', 'server_behind'];

  let paused = false, rechecked = false;  
  let info = null, st = null, timer = 0, timerAt = 0, fails = 0, running = false, again = false, stopped = null, chan = null, countT = 0;
  const state = { status: ON ? 'ready' : 'off', code: null, unsent: 0, held: 0, unreadable: 0, last: null };
  const fullSubs = new Set();
   
  let hooks = { refs: () => new Set(), afterPull: async () => {} };
  const prio = new Set(), waiters = new Map(); let dl = false;  

  class SyncError extends Error { constructor(code) { super(code); this.code = code; } }
  const fail = (code) => new SyncError(code);

   
  const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (t) => { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };

   
   
  async function call(fn, body, wait = WAIT) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), wait);
    let res, text;
    try {
      res = await fetch(`${BASE}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ac.signal });
      text = await res.text();
    } catch { throw fail('offline'); } finally { clearTimeout(t); }
    let j = null; try { j = JSON.parse(text); } catch { j = null; }
    if (!res.ok || !j || typeof j !== 'object') throw fail('server_error');
    if (j.error === 'server_error') throw fail('server_error');
    if (j.error === 'bad_request' || j.error === 'post_only' || j.error === 'batch_too_big' || j.error === 'batch_bytes') throw fail('error');
    return j;
  }

   
  function publish(patch, from) {
    Object.assign(state, patch);
    if (!from && chan) try { chan.postMessage({ vaultId: info && info.vaultId, state: { ...state } }); } catch {   }
    try { document.dispatchEvent(new CustomEvent('vault:sync', { detail: { ...state } })); } catch {   }
  }
   
  async function unsent() { const n = await VaultStore.syncCount(), refs = hooks.refs(), idle = (await VaultStore.syncPendingFiles()).filter((id) => !refs.has(id)).length; return n - idle; }
  const recount = () => { if (countT) return; countT = setTimeout(async () => { countT = 0; try { const n = await unsent(); if (n !== state.unsent) publish({ unsent: n }); } catch {   } }, 150); };
  async function reread() {
    const was = gated();
    st = await VaultStore.syncState();
    if (st.last && st.last !== state.last) publish({ last: st.last }, true);
    if (was && !gated()) fullSubs.forEach((f) => { try { f(); } catch {   } });
  }

   
  function batches(list) {
    const out = []; let cur = [], bytes = 0;
    for (const x of list) {
      const n = x.blob ? x.blob.length : 0;
      if (cur.length && (cur.length >= BATCH_N || bytes + n > BATCH_BYTES)) { out.push(cur); cur = []; bytes = 0; }
      cur.push(x); bytes += n;
    }
    if (cur.length) out.push(cur);
    return out;
  }
  async function pass() {
    const P = { p_vault: info.vaultId, p_secret: info.secret };
    let s = await VaultStore.syncState();
     
    if (info.origin === 'created' && !s.created) {
      const r = await call('vault_create', P);
      if (r.error) throw fail(r.error === 'create_rate' ? 'server_error' : r.error);
      await VaultStore.syncSet({ created: true });
    }
     
    if (!rechecked) {
      for (const id of Object.keys(s.bad || {})) {
        const r = await call('vault_file', { ...P, p_id: id }, WAIT_FILE);
        if (r.ok && r.record) { const x = r.record; const a = await VaultStore.syncApply([{ id, type: x.type, v: x.v, rev: x.rev, deleted: !!x.deleted, blob: x.blob ? unb64(x.blob) : undefined }], s.cursor, {}); if (a.behind) throw fail('server_behind'); }
        else if (r.error === 'missing' || r.error === 'deleted') await VaultStore.syncUnbad(id);
        else if (r.error) throw fail(r.error);
      }
      rechecked = true; s = await VaultStore.syncState();
    }
     
    let cursor = s.cursor, more = true; const seen = new Set();
    while (more) {
      const r = await call('vault_changes', { ...P, p_after: cursor });
      if (r.error) throw fail(r.error === 'denied' && info.origin === 'phrase' && !s.full ? 'not_found' : r.error);
      if (typeof r.seq === 'number' && r.seq < cursor) throw fail('server_behind');  
      const recs = r.records.map((x) => ({ id: x.id, type: x.type, v: x.v, rev: x.rev, deleted: !!x.deleted, blob: x.blob ? unb64(x.blob) : undefined }));  
      recs.forEach((x) => seen.add(x.id));
      const a = await VaultStore.syncApply(recs, r.next, { full: !r.more });
      if (a.behind) throw fail('server_behind');
      cursor = r.next; more = r.more;
    }
    await reread();
    s = await VaultStore.syncState();
    publish({ unreadable: Object.keys(s.bad || {}).length }, false);
     
    await hooks.afterPull({ unreadable: Object.keys(s.bad || {}).length });
     
    let all = await VaultStore.syncPending();
    const lost = all.filter((x) => x.sent && !seen.has(x.id)).map((x) => x.id);
    if (lost.length) { await VaultStore.syncForget(lost); all = await VaultStore.syncPending(); }
     
    const refs = hooks.refs(), pend = all.filter((x) => !x.file || x.deleted || refs.has(x.id));
     
    const held = s.held || {};
    const todo = pend.filter((x) => held[x.id] !== x.rev), done = [], nextHeld = {};
    pend.forEach((x) => { if (held[x.id] === x.rev) nextHeld[x.id] = x.rev; });
    let retry = false;
    const answer = (b, r) => r.results.forEach((res, i) => { const x = b[i];
      if (res.ok) done.push({ id: x.id, rev: x.rev });
      else if (res.error === 'conflict' || res.error === 'deleted') { if (res.error === 'conflict' && res.current && res.current.rev < x.srv) throw fail('server_behind'); retry = true; }  
      else nextHeld[x.id] = x.rev; });  
     
    let fb = [], fbytes = 0;
    const sendFiles = async () => { if (!fb.length) return; const b = fb; fb = []; fbytes = 0;
      await VaultStore.syncMark(await Promise.all(b.map(async (x) => ({ id: x.id, rev: x.rev, h: await VaultStore.hash(x.blob) }))));
      const r = await call('vault_push', { ...P, p_records: b.map((x) => ({ id: x.id, type: x.type, v: x.v, base: x.srv, rev: x.rev, blob: b64(x.blob) })) }, WAIT_FILE);
      if (r.error) throw fail(r.error); answer(b, r); };
    for (const k of todo.filter((x) => x.file && !x.deleted)) {
      const raw = await VaultStore.syncRaw(k.id); if (!raw || !raw.blob || raw.rev !== k.rev || raw.v !== k.v) continue;
      if (raw.blob.length > FILE_BYTES) { nextHeld[k.id] = k.rev; continue; }  
      if (fb.length && (fb.length >= BATCH_N || fbytes + raw.blob.length > BATCH_BYTES)) await sendFiles();
      fb.push({ ...k, blob: raw.blob }); fbytes += raw.blob.length;
    }
    await sendFiles();
    const live = todo.filter((x) => !x.deleted && !x.file);
    for (const b of batches(live)) {
      await VaultStore.syncMark(await Promise.all(b.map(async (x) => ({ id: x.id, rev: x.rev, h: await VaultStore.hash(x.blob) }))));  
      const r = await call('vault_push', { ...P, p_records: b.map((x) => ({ id: x.id, type: x.type, v: x.v, base: x.srv, rev: x.rev, blob: b64(x.blob) })) });
      if (r.error) throw fail(r.error);
      answer(b, r);
    }
    for (const x of todo.filter((y) => y.deleted)) {
      if (!x.srv) { if (!x.sent) done.push({ id: x.id, rev: x.rev }); continue; }  
      await VaultStore.syncMark([{ id: x.id, rev: x.rev, h: 'tomb' }]);
      const r = await call('vault_remove', { ...P, p_id: x.id, p_base: x.srv, p_rev: x.rev });
      if (r.ok || r.error === 'deleted') done.push({ id: x.id, rev: x.rev });
      else if (r.error === 'missing') throw fail('server_behind');
      else if (r.error === 'conflict') retry = true;
      else if (r.error === 'denied' || r.error === 'wiped') throw fail(r.error);
      else nextHeld[x.id] = x.rev;
    }
    await VaultStore.syncDone(done);
    const last = Date.now();
    await VaultStore.syncSet({ held: nextHeld, last });
    publish({ held: Object.keys(nextHeld).length, last }, false);
    return retry;
  }

  async function runPass(wait) {
    if (!ON || !info || stopped || paused) return;
    if (running) { again = true; return; }
    const go = async (lock) => {
      if (!lock) { soon(AFTER_SAVE); return; }  
      running = true; publish({ status: 'running' });
      try {
        let n = 0; do { again = false; if (await pass()) again = n < 3; n++; } while (again);
        fails = 0; publish({ status: 'ready', code: null }); schedule(pace());
        setTimeout(downloads, 0);  
      } catch (e) {
        const code = e && e.code ? e.code : 'error';
        if (STOP.includes(code)) { stopped = code; if (code === 'wiped') await VaultStore.syncSet({ wiped: true }).catch(() => {}); publish({ status: 'error', code }); }  
        else { fails++; publish({ status: code === 'offline' ? 'offline' : 'error', code: code === 'offline' ? null : code }); schedule(Math.min(PAUSE_MAX, PAUSE0 * 2 ** (fails - 1)), true); }
      } finally { running = false; recount(); }
    };
    if (navigator.locks) await navigator.locks.request(LOCK, wait ? {} : { ifAvailable: true }, go); else await go(true);
  }
  function schedule(ms, force) {
    if (!ON || stopped) return;
    const at = Date.now() + ms;
    if (timer && !force && timerAt <= at) return;
    clearTimeout(timer); timerAt = at; timer = setTimeout(() => { timer = 0; timerAt = 0; if (!document.hidden || ms < PACE.every) runPass(); else schedule(PACE.every); }, ms);
  }
   
  function soon(ms = AFTER_SAVE) { if (fails && timer) return; schedule(ms); }
  const now = () => { fails = 0; schedule(0, true); };

   
  async function getFile(id) {
    const r = await call('vault_file', { p_vault: info.vaultId, p_secret: info.secret, p_id: id }, WAIT_FILE);
    if (r.ok && r.record && r.record.blob) { const x = r.record; return VaultStore.syncFile({ id, type: x.type, v: x.v, rev: x.rev, blob: unb64(x.blob) }); }
    if (r.error === 'missing' || r.error === 'deleted') return VaultStore.syncUnqueue(id);
    throw fail(r.error || 'error');
  }
   
  async function downloads() {
    if (dl || !ON || !info || stopped) return; dl = true;
    const go = async (lock) => { if (!lock) return;
      for (let n = 0; n < 10000; n++) { const q = (await VaultStore.syncState()).files || {}, ids = Object.keys(q); if (!ids.length) return;
        const id = [...prio].find((x) => q[x]) || ids[0]; prio.delete(id); await getFile(id); } };
    try { if (navigator.locks) await navigator.locks.request('delsol-vault-files', { ifAvailable: true }, go); else await go(true); }
    catch {   } finally { dl = false; }
  }
   
  async function need(id) {
    if (!ON || !info) throw fail('missing');
    const q = (await VaultStore.syncState()).files || {};
    if (!q[id]) throw fail('missing');
    if (!waiters.has(id)) { let ok; const p = new Promise((r) => { ok = r; }); waiters.set(id, { p, ok }); }
    prio.add(id);
    getFile(id).catch(() => {   });
    return waiters.get(id).p;
  }

   
  async function probe(phrase) {
    if (!ON) return 'error';
    const d = await VaultCrypto.derive(phrase);
    try { const r = await call('vault_changes', { p_vault: d.vaultId, p_secret: d.writeSecret, p_after: 0 }); return r.ok ? 'ok' : (r.error === 'denied' || r.error === 'wiped') ? 'not_found' : 'error'; }
    catch (e) { return e && e.code === 'offline' ? 'offline' : 'error'; }
  }

   
   
  async function init() {
    if (!ON) return;
    info = await VaultStore.syncInfo(); st = await VaultStore.syncState(); paused = info.confirmed === false;
    state.last = st.last || null; state.held = Object.keys(st.held || {}).length; state.unreadable = Object.keys(st.bad || {}).length;
    state.unsent = await unsent();
    if (st.wiped) { stopped = 'wiped'; state.status = 'error'; state.code = 'wiped'; }  
  }
  

  async function wipe() {
    if (!ON || !info) throw fail('off');
    const was = stopped; stopped = 'wiping'; clearTimeout(timer); timer = 0; timerAt = 0;
    while (running) await new Promise((ok) => setTimeout(ok, 20));
    let r; try { r = await call('vault_wipe', { p_vault: info.vaultId, p_secret: info.secret }); } catch (e) { stopped = was; schedule(PAUSE0); throw e; }
    if (!(r.ok || r.error === 'wiped')) { stopped = was; schedule(PAUSE0); throw fail(r.error || 'error'); }
    stopped = 'wiped'; await VaultStore.syncSet({ wiped: true }).catch(() => {});
    return 'ok';
  }
   
  function start() {
    if (!ON || !info) { publish({}, true); return; }
    if (typeof BroadcastChannel === 'function') { chan = new BroadcastChannel('delsol-vault-sync'); chan.onmessage = (m) => { const d = m.data || {}; if (d.vaultId === info.vaultId && d.state) publish(d.state, true); }; }
    VaultStore.subscribe((e) => { if (e.kind === 'confirmed' && paused) { paused = false; info = { ...info, confirmed: true }; now(); } if (e.kind === 'change') { recount(); const w = waiters.get(e.id); if (w) { waiters.delete(e.id); prio.delete(e.id); w.ok(); } } if (e.kind === 'sync') { recount(); reread().catch(() => {}); } });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) now(); });
    addEventListener('online', now);
     
    addEventListener('focus', () => { const t = Date.now(); if (t - focusAt < PACE.focusGap) return; focusAt = t; if (fails && timer) return; schedule(0); });
     
    let actT = 0; const act = () => { const t = Date.now(); actAt = t; if (t - actT < 1000) return; actT = t; if (fails || running || stopped || paused) return; schedule(PACE.active); };
    for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll']) addEventListener(e, act, { capture: true, passive: true });
    setInterval(() => { if (!document.hidden && !timer && !running) schedule(0); }, PACE.every);
    publish({}, true); now();
  }
   
  const gated = () => ON && !!info && info.origin === 'phrase' && !!st && !st.full;

  return Object.freeze({ FILE_BYTES, PACE,
    on: () => ON, init, start, soon, now, gated, need, probe, wipe,
     
    paused: () => paused,
     
    unsent: () => (ON && info ? unsent() : VaultStore.syncCount()),
    hooks: (h) => { hooks = { ...hooks, ...h }; },
     
    files: async () => { while (dl) await new Promise((ok) => setTimeout(ok, 20)); await downloads(); return Object.keys((await VaultStore.syncState()).files || {}).length; },
    onFull: (f) => { fullSubs.add(f); return () => fullSubs.delete(f); },
    state: () => ({ ...state }),
     
    run: async () => { if (!ON || !info) return state; clearTimeout(timer); timer = 0; timerAt = 0; while (running) await new Promise((ok) => setTimeout(ok, 20)); await runPass(true); return { ...state }; },
  });
})();
