const VaultStore = (() => {
  const DB = 'delsol-vault', DBV = 2, FORMAT = 1, META = 'vault', CHANNEL = 'delsol-vault', WIPING = 'wiping', WIPE_LOCK = 'delsol-vault-wipe', SYNC = 'sync';
   
  const SYNCED = Object.freeze(['spread', 'note', 'idea', 'notice', 'message', 'progress', 'care', 'settings', 'photo', 'voice']), FILES = ['photo', 'voice'];
   
   
  const pOf = (x) => { const k = x.type === 'clash' ? (x.unsent && !x.deleted ? 'c' : null) : x.unsent && SYNCED.includes(x.type) ? (FILES.includes(x.type) ? 'f' : 'r') : null;
    return k ? [k, x.type, x.rev, x.srv || 0, x.deleted ? 1 : 0, (x.sent || []).length] : null; };
  const put = (store, x) => { const y = { ...x }, p = pOf(y); if (p) y.p = p; else delete y.p; store.put(y); };
   
  const keepSent = (cur, above) => (cur && cur.sent ? cur.sent.filter((e) => e.rev > above) : []);
  const enc = new TextEncoder(), dec = new TextDecoder('utf-8', { fatal: true });

  class VaultStoreError extends Error {
    constructor(code, message, extra) { super(message); this.name = 'VaultStoreError'; this.code = code; Object.assign(this, extra); }
  }
  const E = (code, message, extra) => new VaultStoreError(code, message, extra);

  let db = null, vault = null, chan = null;
  const subs = new Set();
  const emit = (e) => subs.forEach((f) => { try { f(e); } catch {   } });

  const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  const newId = () => hex(crypto.getRandomValues(new Uint8Array(16)));
  const isBin = (d) => d instanceof ArrayBuffer || ArrayBuffer.isView(d);
  const asBytes = (d) => d instanceof ArrayBuffer ? new Uint8Array(d) : new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
  const checkType = (t) => { if (typeof t !== 'string' || !/^[a-z][a-z0-9-]{0,31}$/.test(t)) throw E('type', 'Неверный тип записи'); };
  const req = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });

   
  function pack(rev, data) {
    if (data === undefined) throw E('data', 'Нет данных для записи');
    const bin = isBin(data), head = enc.encode(JSON.stringify(bin ? { rev, bin: true } : { rev, json: data })), body = bin ? asBytes(data) : new Uint8Array(0);
    const out = new Uint8Array(4 + head.length + body.length);
    new DataView(out.buffer).setUint32(0, head.length); out.set(head, 4); out.set(body, 4 + head.length);
    return out;
  }
  function unpack(b) {
    const n = new DataView(b.buffer, b.byteOffset, b.byteLength).getUint32(0), h = JSON.parse(dec.decode(b.subarray(4, 4 + n)));
    return { rev: h.rev, data: h.bin ? b.slice(4 + n) : h.json };
  }

   
  async function connect() {
    if (db) return db;
    let idb; try { idb = globalThis.indexedDB; } catch { idb = null; }
    if (!idb) throw E('unavailable', 'Хранилище браузера недоступно');
    try {
      const r = idb.open(DB, DBV);
      r.onupgradeneeded = (ev) => { const d = r.result; if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta');
        const s = d.objectStoreNames.contains('records') ? r.transaction.objectStore('records') : d.createObjectStore('records', { keyPath: 'id' });
        if (!s.indexNames.contains('pend')) { s.createIndex('pend', 'p');
          if (ev.oldVersion) { const c = s.openCursor(); c.onsuccess = () => { const x = c.result; if (!x) return; const p = pOf(x.value); if (p) x.update({ ...x.value, p }); x.continue(); }; } } };
      db = await new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(E('blocked', 'Хранилище занято другой вкладкой')); });
    } catch (e) { db = null; throw e instanceof VaultStoreError ? e : E('unavailable', 'Хранилище браузера недоступно'); }
     
    db.onversionchange = () => { closeLocal(); emit({ kind: 'closed' }); };
    db.onclose = () => { closeLocal(); emit({ kind: 'closed' }); };
    if (!chan && typeof BroadcastChannel === 'function') {
      chan = new BroadcastChannel(CHANNEL);
      chan.onmessage = (m) => { const d = m.data || {}; if (vault && d.vaultId === vault.vaultId) { if (d.kind === 'confirmed') vault = { ...vault, confirmed: true }; emit({ kind: d.kind, id: d.id, rev: d.rev }); } };
    }
    return db;
  }
  function closeLocal() { if (db) { db.onversionchange = db.onclose = null; db.close(); } db = null; vault = null; }
  const tell = (m) => { try { chan && chan.postMessage({ ...m, vaultId: vault && vault.vaultId }); } catch {   } };
  const persist = async () => { try { return !!(navigator.storage && navigator.storage.persist && await navigator.storage.persist()); } catch { return false; } };  

   
  function tx(stores, mode, fn) {
    return new Promise((ok, no) => {
      let t, out, fail = null;
      try { t = db.transaction(stores, mode); } catch (e) { return no(E('closed', 'Хранилище закрыто')); }
      const stop = (e) => { if (!fail) fail = e; try { t.abort(); } catch {   } };
      t.oncomplete = () => fail ? no(fail) : ok(out);
      t.onabort = () => no(fail || ioError(t.error));
      t.onerror = (ev) => { ev.preventDefault(); stop(ioError(ev.target.error)); };
      try { fn(t, (v) => { out = v; }, stop); } catch (e) { stop(e instanceof VaultStoreError ? e : ioError(e)); }
    });
  }
  const guarded = (stop, fn) => () => { try { fn(); } catch (e) { stop(e instanceof VaultStoreError ? e : ioError(e)); } };  
  const ioError = (e) => e && e.name === 'QuotaExceededError' ? E('quota', 'Не хватает места на устройстве: запись не сохранена') : E('write', 'Запись не удалась: прежняя версия не изменилась');

  async function seal(deviceKey, d, ent) {
    return {
      write: await VaultCrypto.encrypt(deviceKey, 'device', 'write-secret', enc.encode(d.writeSecret)),
      entropy: await VaultCrypto.encrypt(deviceKey, 'device', 'entropy', ent),
    };
  }
  async function newMeta(ent) {
    const d = await VaultCrypto.derive(ent);
    const deviceKey = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    return { format: FORMAT, vaultId: d.vaultId, key: d.key, deviceKey, sealed: await seal(deviceKey, d, ent) };
  }
   
   
  async function putNew(meta) {
    await connect();
    await tx(['meta'], 'readwrite', (t, done, stop) => { const r = t.objectStore('meta').add(meta, META); r.onerror = (ev) => { ev.preventDefault(); ev.stopPropagation(); stop(r.error && r.error.name === 'ConstraintError' ? E('exists', 'На устройстве уже есть хранилище') : ioError(r.error)); }; });
    vault = meta; return { vaultId: meta.vaultId, persisted: await persist() };
  }
  async function readMeta() { await connect(); return tx(['meta'], 'readonly', (t, done) => { const r = t.objectStore('meta').get(META); r.onsuccess = () => done(r.result || null); }); }
  const need = () => { if (!db || !vault) throw E('closed', 'Хранилище не открыто'); };

  

  async function create() {
    if (await readMeta()) throw E('exists', 'На устройстве уже есть хранилище');
    return putNew({ ...(await newMeta(await VaultCrypto.fromPhrase(await VaultCrypto.newPhrase()))), origin: 'created', confirmed: false });
  }
   
  function confirmed() { need(); return vault.origin === 'phrase' ? true : vault.confirmed; }
   
  async function confirm() {
    need();
    await tx(['meta'], 'readwrite', (t, done, stop) => { const m = t.objectStore('meta'), g = m.get(META);
      g.onsuccess = guarded(stop, () => { if (!g.result || g.result.vaultId !== vault.vaultId) return stop(E('closed', 'Хранилище не открыто')); m.put({ ...g.result, confirmed: true }, META); }); });
    vault = { ...vault, confirmed: true }; tell({ kind: 'confirmed' }); emit({ kind: 'confirmed' });
  }

   
  async function open() {
    const m = await readMeta(); if (!m) return null;
    vault = m; return { vaultId: m.vaultId, persisted: await persist() };
  }

   
  async function openWithPhrase(text) {
    const ent = await VaultCrypto.fromPhrase(text);  
    const m = await readMeta();
    if (m) {
      const { vaultId } = await VaultCrypto.derive(ent);
      if (vaultId !== m.vaultId) throw E('other-vault', 'На устройстве уже есть другое хранилище');
      vault = m; return { vaultId, persisted: await persist() };
    }
    try { return await putNew({ ...(await newMeta(ent)), origin: 'phrase' }); }
    catch (e) { if (e.code === 'exists') return openWithPhrase(text); throw e; }  
  }

  

  async function readAll({ lazy = [] } = {}) {
    need();
    const raw = await tx(['records'], 'readonly', (t, done) => { const r = t.objectStore('records').getAll(); r.onsuccess = () => done(r.result); });
    const records = [], deleted = [], errors = [], files = [];
    await Promise.all(raw.map(async (x) => {
      if (x.deleted) return deleted.push({ id: x.id, type: x.type, rev: x.rev, unsent: !!x.unsent });
      if (lazy.includes(x.type)) return files.push({ id: x.id, type: x.type, rev: x.rev, unsent: !!x.unsent });
      try {
        if (x.v !== FORMAT) throw E('format', 'Неизвестная версия записи');
        const p = unpack(await VaultCrypto.decrypt(vault.key, x.type, x.id, x.blob));
        if (p.rev !== x.rev) { errors.push({ id: x.id, type: x.type, code: 'rev' }); return; }  
        records.push({ id: x.id, type: x.type, rev: x.rev, unsent: !!x.unsent, data: p.data });
      } catch (e) { errors.push({ id: x.id, type: x.type, code: e.code === 'format' ? 'format' : 'decrypt' }); }
    }));
    return { records, deleted, errors, files };
  }

   
   
  async function has(id) { need(); return tx(['records'], 'readonly', (t, done) => { const r = t.objectStore('records').get(id); r.onsuccess = () => done(!!r.result && !r.result.deleted); }); }
  async function read(id) {
    need();
    const x = await tx(['records'], 'readonly', (t, done) => { const r = t.objectStore('records').get(id); r.onsuccess = () => done(r.result); });
    if (!x) throw E('missing', 'Записи нет', { id });
    if (x.deleted) throw E('deleted', 'Запись удалена', { id, rev: x.rev });
    if (x.v !== FORMAT) throw E('format', 'Неизвестная версия записи', { id });
    let p; try { p = unpack(await VaultCrypto.decrypt(vault.key, x.type, x.id, x.blob)); } catch { throw E('decrypt', 'Запись не открылась', { id }); }
    if (p.rev !== x.rev) throw E('rev', 'Старая версия под новым номером', { id });
    return { id: x.id, type: x.type, rev: x.rev, data: p.data };
  }

   
  function writeChecked(id, type, base, next) {
    return tx(['records', 'meta'], 'readwrite', (t, done, stop) => {
      const s = t.objectStore('records'), w = t.objectStore('meta').get(WIPING), g = s.get(id);
      g.onsuccess = guarded(stop, () => {
        if (w.result) return stop(E('wiping', 'Хранилище стирается'));
        const cur = g.result;
        if (cur && cur.deleted) return stop(E('deleted', 'Запись удалена', { id, rev: cur.rev }));
        if (cur && cur.type !== type) return stop(E('type', 'У записи другой тип', { id }));
        if ((cur ? cur.rev : 0) !== base) return stop(E('conflict', 'Запись уже изменена в другом месте', { id, rev: cur ? cur.rev : 0, raw: cur || null }));
        put(s, { ...next, ...(cur && cur.srv ? { srv: cur.srv } : {}), ...(cur && cur.sent && cur.sent.length ? { sent: cur.sent } : {}) }); done({ id, rev: next.rev });
      });
    });
  }
  async function withCurrent(e) {
    if (e.code !== 'conflict') throw e;
    const raw = e.raw; delete e.raw;
    if (raw) try { const p = unpack(await VaultCrypto.decrypt(vault.key, raw.type, raw.id, raw.blob)); if (p.rev === raw.rev) e.current = { id: raw.id, type: raw.type, rev: raw.rev, data: p.data }; } catch {   }
    throw e;
  }

  

  async function save({ id, type, rev, data }) {
    need(); checkType(type);
    const fresh = id === undefined; if (fresh) id = newId();
    if (typeof id !== 'string' || !/^[0-9a-f]{32}$/.test(id)) throw E('id', 'Неверный id записи');
    const base = fresh ? 0 : rev; if (!Number.isInteger(base) || base < 0) throw E('rev', 'Нужен номер правки, с которого начали');
    const next = base + 1;
    const blob = await VaultCrypto.encrypt(vault.key, type, id, pack(next, data));  
    const r = await writeChecked(id, type, base, { id, type, v: FORMAT, rev: next, unsent: true, blob }).catch(withCurrent);
    tell({ kind: 'change', id, rev: r.rev }); return r;
  }

   
  async function remove(id, rev) {
    need();
    const r = await tx(['records', 'meta'], 'readwrite', (t, done, stop) => {
      const s = t.objectStore('records'), w = t.objectStore('meta').get(WIPING), g = s.get(id);
      g.onsuccess = guarded(stop, () => {
        if (w.result) return stop(E('wiping', 'Хранилище стирается'));
        const cur = g.result;
        if (!cur) return stop(E('missing', 'Записи нет', { id }));
        if (cur.deleted) return done({ id, rev: cur.rev });
        if (cur.rev !== rev) return stop(E('conflict', 'Запись уже изменена в другом месте', { id, rev: cur.rev, raw: cur }));
        const tomb = { id, type: cur.type, v: FORMAT, rev: cur.rev + 1, unsent: true, deleted: true, ...(cur.srv ? { srv: cur.srv } : {}), ...(cur.sent && cur.sent.length ? { sent: cur.sent } : {}) };
        put(s, tomb); done({ id, rev: tomb.rev });
      });
    }).catch(withCurrent);
    tell({ kind: 'change', id, rev: r.rev }); return r;
  }

   
  async function showPhrase() { need(); return VaultCrypto.toPhrase(await VaultCrypto.decrypt(vault.deviceKey, 'device', 'entropy', vault.sealed.entropy)); }
   
  async function writeSecret() { need(); return dec.decode(await VaultCrypto.decrypt(vault.deviceKey, 'device', 'write-secret', vault.sealed.write)); }

  

  async function wipe({ force = false } = {}) {
    const go = async () => {
      await connect();
      await tx(['records', 'meta'], 'readwrite', (t, done, stop) => {
        const r = t.objectStore('records').getAll();
        r.onsuccess = guarded(stop, () => {
          const unsent = r.result.filter((x) => x.unsent).length;
          if (unsent && !force) return stop(E('unsent', `Не отправлено записей: ${unsent}`, { count: unsent }));
          t.objectStore('meta').put({ at: Date.now() }, WIPING); done();
        });
      });
      tell({ kind: 'wipe' }); closeLocal();
       
       
      let failed = false;
      try {
        await new Promise((ok, no) => {
          const r = indexedDB.deleteDatabase(DB);
          const t = setTimeout(() => no(E('blocked', 'Хранилище занято другой вкладкой')), 5000);
          r.onsuccess = () => { clearTimeout(t); ok(); };
          r.onerror = () => { clearTimeout(t); failed = true; no(E('write', 'Стереть не удалось')); };
        });
      } catch (e) { if (failed) await clearWipe().catch(() => {}); throw e; }  
      emit({ kind: 'wiped' });
    };
    return navigator.locks ? navigator.locks.request(WIPE_LOCK, go) : go();
  }
   
  async function wipeState() { await connect(); return tx(['meta'], 'readonly', (t, done) => { const r = t.objectStore('meta').get(WIPING); r.onsuccess = () => done(r.result || null); }); }
   
  async function clearWipe() { await connect(); await tx(['meta'], 'readwrite', (t) => { t.objectStore('meta').delete(WIPING); }); }
   
  async function wipeAlive() { if (!navigator.locks || !navigator.locks.query) return null; const q = await navigator.locks.query(); return (q.held || []).some((l) => l.name === WIPE_LOCK); }
   
  const wipeWait = () => navigator.locks ? navigator.locks.request(WIPE_LOCK, () => {}) : Promise.resolve();

   
  const SYNC0 = () => ({ cursor: 0, full: !vault || vault.origin !== 'phrase', created: false, last: null, held: {}, bad: {}, files: {} });  
   
  async function syncInfo() { need(); return { vaultId: vault.vaultId, secret: await writeSecret(), origin: vault.origin === 'phrase' ? 'phrase' : 'created', confirmed: confirmed() }; }
   
  async function syncUnbad(id) {
    need();
    await tx(['meta'], 'readwrite', (t, done, stop) => { const m = t.objectStore('meta'), g = m.get(SYNC);
      g.onsuccess = guarded(stop, () => { const st = { ...SYNC0(), ...(g.result || {}) }, unread = { ...(st.bad || {}) }; delete unread[id]; m.put({ ...st, bad: unread }, SYNC); }); });
  }
   
  async function syncState() { need(); const v = await tx(['meta'], 'readonly', (t, done) => { const r = t.objectStore('meta').get(SYNC); r.onsuccess = () => done(r.result || null); }); return { ...SYNC0(), ...(v || {}) }; }
  async function syncSet(patch) {
    need();
    await tx(['meta'], 'readwrite', (t, done, stop) => { const m = t.objectStore('meta'), g = m.get(SYNC); g.onsuccess = guarded(stop, () => { m.put({ ...SYNC0(), ...(g.result || {}), ...patch }, SYNC); }); });
    tell({ kind: 'sync' }); emit({ kind: 'sync' });
  }
   
  function pendKeys() {
    return tx(['records'], 'readonly', (t, done) => { const out = [], c = t.objectStore('records').index('pend').openKeyCursor();
      c.onsuccess = () => { const x = c.result; if (!x) return done(out); const [kind, type, rev, srv, del, sent] = x.key; out.push({ id: x.primaryKey, kind, type, rev, srv, deleted: !!del, sent }); x.continue(); }; });
  }
   
  async function syncPending() {
    need();
    const keys = (await pendKeys()).filter((k) => k.kind !== 'c'), recs = keys.filter((k) => k.kind === 'r' && !k.deleted);
    const raw = recs.length ? await tx(['records'], 'readonly', (t, done) => { const s = t.objectStore('records'), out = []; let n = recs.length;
      recs.forEach((k) => { const g = s.get(k.id); g.onsuccess = () => { if (g.result) out.push(g.result); if (--n === 0) done(out); }; }); }) : [];
    const by = new Map(raw.filter((x) => x.v === FORMAT && x.unsent).map((x) => [x.id, x]));
     
     
    return keys.filter((k) => k.deleted || k.kind === 'f' || by.has(k.id)).map((k) => { const x = by.get(k.id), own = !k.deleted && k.kind === 'r' && x;
      return { id: k.id, type: k.type, v: FORMAT, rev: own ? x.rev : k.rev, srv: own ? (x.srv || 0) : k.srv, deleted: k.deleted, sent: own ? (x.sent || []) : k.sent, file: k.kind === 'f', blob: x ? x.blob : null }; });
  }
   
  async function syncRaw(id) { need(); return tx(['records'], 'readonly', (t, done) => { const g = t.objectStore('records').get(id); g.onsuccess = () => done(g.result || null); }); }
   
  async function syncCount() { need(); return tx(['records'], 'readonly', (t, done) => { const c = t.objectStore('records').index('pend').count(); c.onsuccess = () => done(c.result); }); }
   
  async function syncPendingFiles() { need(); return (await pendKeys()).filter((k) => k.kind === 'f' && !k.deleted).map((k) => k.id); }
   
  async function syncMark(list) {
    need(); if (!list.length) return;
    await tx(['records'], 'readwrite', (t, done, stop) => { const s = t.objectStore('records');
      list.forEach(({ id, rev, h }) => { const g = s.get(id); g.onsuccess = guarded(stop, () => { const cur = g.result; if (!cur || cur.rev !== rev) return;
        put(s, { ...cur, sent: [...(cur.sent || []).filter((e) => e.rev !== rev), { rev, h }] }); }); }); });
  }
   
  async function syncForget(ids) {
    need(); if (!ids.length) return;
    await tx(['records'], 'readwrite', (t, done, stop) => { const s = t.objectStore('records');
      ids.forEach((id) => { const g = s.get(id); g.onsuccess = guarded(stop, () => { const cur = g.result; if (cur && cur.sent && cur.sent.length) { const y = { ...cur }; delete y.sent; put(s, y); } }); }); });
  }
   
  async function syncDone(list) {
    need(); if (!list.length) return;
    await tx(['records'], 'readwrite', (t, done, stop) => {
      const s = t.objectStore('records');
      list.forEach(({ id, rev }) => { const g = s.get(id); g.onsuccess = guarded(stop, () => { const cur = g.result; if (!cur) return;
        if (cur.rev === rev) put(s, { ...cur, srv: rev, unsent: false, sent: keepSent(cur, rev) });
        else if (cur.rev > rev && (cur.srv || 0) < rev) put(s, { ...cur, srv: rev, sent: keepSent(cur, rev) }); }); });
    });
    tell({ kind: 'sync' }); emit({ kind: 'sync' });
  }
  const sameRaw = (a, b) => (!a && !b) || (!!a && !!b && a.rev === b.rev && !!a.unsent === !!b.unsent && !!a.deleted === !!b.deleted && (a.srv || 0) === (b.srv || 0) && a.v === b.v && a.type === b.type && (a.sent || []).length === (b.sent || []).length);
   
  async function hash(b) { return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', b))); }
   
  async function clashOf(cur) {
    if (!cur || cur.deleted || FILES.includes(cur.type) || cur.v !== FORMAT) return null;
    let p; try { p = unpack(await VaultCrypto.decrypt(vault.key, cur.type, cur.id, cur.blob)); } catch { return null; }
    const id = newId();
    return { id, type: 'clash', v: FORMAT, rev: 1, unsent: true, blob: await VaultCrypto.encrypt(vault.key, 'clash', id, pack(1, { of: cur.id, type: cur.type, rev: cur.rev, data: p.data })) };
  }
   
  async function opened(r) { try { const p = unpack(await VaultCrypto.decrypt(vault.key, r.type, r.id, r.blob)); return p.rev === r.rev ? p : null; } catch { return null; } }
   
  async function planOne(r, cur) {
    const S = r.rev, raw = { id: r.id, type: r.type, v: r.v, rev: S, srv: S, blob: r.blob };
    if (cur && (cur.srv || 0) > S) return 'behind';
    if (cur && cur.type !== r.type) return null;  
     
    if (FILES.includes(r.type) && !r.deleted && !r.blob) {
      if (!cur) return { queue: { type: r.type, rev: S } };
      if (cur.deleted) return null;  
      return cur.unsent || (cur.srv || 0) !== S ? [{ ...cur, srv: S, unsent: false, sent: keepSent(cur, S) }] : null;
    }
    const live = !r.deleted && r.v === FORMAT && r.blob, p = live ? await opened(r) : null;
    if (live && !p) {  
       
      if (cur && cur.unsent && !cur.deleted && cur.v === FORMAT && (cur.srv || 0) < S) {
        const mine = await opened(cur); if (!mine) return 'bad';
        const T = Math.max(cur.rev, S) + 1, blob = await VaultCrypto.encrypt(vault.key, cur.type, cur.id, pack(T, mine.data)), sent = keepSent(cur, S), y = { ...cur, rev: T, srv: S, unsent: true, blob };
        if (sent.length) y.sent = sent; else delete y.sent;
        return { bad: true, puts: [y] };
      }
      return 'bad';
    }
     
    const h = r.deleted ? 'tomb' : r.blob ? await hash(r.blob) : null;
    if (cur && h && (cur.sent || []).some((e) => e.rev === S && e.h === h)) {
      const same = cur.rev === S && !!cur.deleted === !!r.deleted;
      return [{ ...cur, srv: S, sent: keepSent(cur, S), ...(same ? { unsent: false } : {}) }];
    }
    const sent = keepSent(cur, S), was = (x) => (sent.length ? { ...x, sent } : (() => { const y = { ...x }; delete y.sent; return y; })());
    if (r.deleted) {
      const tomb = (rev) => ({ id: r.id, type: r.type, v: FORMAT, rev, srv: S, deleted: true });
      if (!cur) return [tomb(S)];
      if (cur.deleted) return cur.unsent || (cur.srv || 0) !== S ? [was({ ...cur, srv: S, unsent: false })] : null;
      if (!cur.unsent) return cur.rev < S ? [tomb(S)] : null;
      const c = await clashOf(cur); return c ? [tomb(Math.max(cur.rev, S) + 1), c] : [tomb(Math.max(cur.rev, S) + 1)];  
    }
    if (r.v !== FORMAT) return cur ? null : [raw];  
    if (!cur) return [raw];
    if (cur.deleted) return cur.unsent && S === (cur.srv || 0) ? null : [raw];  
    if (!cur.unsent) return S > cur.rev ? [raw] : null;
    if (S === (cur.srv || 0)) return null;  
    const T = Math.max(cur.rev, S) + 1, blob = await VaultCrypto.encrypt(vault.key, r.type, r.id, pack(T, p.data)), c = await clashOf(cur);  
    const theirs = was({ id: r.id, type: r.type, v: FORMAT, rev: T, srv: S, unsent: true, blob });
    return c ? [theirs, c] : [theirs];
  }
  

  async function syncApply(list, cursor, { full = false } = {}) {
    need();
    for (let attempt = 0; ; attempt++) {
      const curs = await tx(['records'], 'readonly', (t, done) => { const s = t.objectStore('records'), out = new Map(); if (!list.length) return done(out);
        let n = list.length; list.forEach((r) => { const g = s.get(r.id); g.onsuccess = () => { out.set(r.id, g.result || null); if (--n === 0) done(out); }; }); });
      const plan = [], bad = [];
      const queue = {};
      for (const r of list) { const p = await planOne(r, curs.get(r.id)); if (p === 'behind') return { behind: true }; if (p === 'bad') { bad.push(r); continue; }
        if (p && p.bad) { bad.push(r); plan.push({ id: r.id, cur: curs.get(r.id), puts: p.puts }); continue; }
        if (p && p.queue) { queue[r.id] = p.queue; continue; } if (p) plan.push({ id: r.id, cur: curs.get(r.id), puts: p }); }
      try {
        await tx(['records', 'meta'], 'readwrite', (t, done, stop) => {
          const s = t.objectStore('records'), m = t.objectStore('meta'), w = m.get(WIPING), g = m.get(SYNC);
          g.onsuccess = guarded(stop, () => {
            if (w.result) return stop(E('wiping', 'Хранилище стирается'));
            const st = { ...SYNC0(), ...(g.result || {}) }, unread = { ...(st.bad || {}) };
            list.forEach((r) => { delete unread[r.id]; }); bad.forEach((r) => { unread[r.id] = r.rev; });
            const files = { ...(st.files || {}) }; list.forEach((r) => { if (FILES.includes(r.type)) delete files[r.id]; }); Object.assign(files, queue);
            m.put({ ...st, cursor, bad: unread, files, ...(full ? { full: true } : {}) }, SYNC);
            plan.forEach((p) => { const q = s.get(p.id); q.onsuccess = guarded(stop, () => { if (!sameRaw(q.result || null, p.cur)) return stop(E('moved', 'Запись изменилась')); p.puts.forEach((x) => put(s, x)); }); });
          });
        });
      } catch (e) { if (e && e.code === 'moved' && attempt < 8) continue; throw e; }
      const changed = plan.flatMap((p) => p.puts.map((x) => ({ id: x.id, rev: x.rev })));
      changed.forEach((c) => { tell({ kind: 'change', id: c.id, rev: c.rev }); emit({ kind: 'change', id: c.id, rev: c.rev }); });  
      tell({ kind: 'sync' }); emit({ kind: 'sync' });
      return { changed: changed.map((c) => c.id), bad: bad.map((r) => r.id) };
    }
  }

   
  async function syncFile(r) {
    need();
    const p = !r.blob ? null : r.v === FORMAT ? await opened(r) : true;  
    const out = await tx(['records', 'meta'], 'readwrite', (t, done, stop) => {
      const s = t.objectStore('records'), m = t.objectStore('meta'), g = m.get(SYNC), q = s.get(r.id);
      q.onsuccess = guarded(stop, () => {
        const st = { ...SYNC0(), ...(g.result || {}) }, files = { ...(st.files || {}) }, unread = { ...(st.bad || {}) }; delete files[r.id];
        if (!p) { unread[r.id] = r.rev; m.put({ ...st, files, bad: unread }, SYNC); return done('bad'); }  
        delete unread[r.id]; m.put({ ...st, files, bad: unread }, SYNC);
        if (q.result) return done('skip');
        put(s, { id: r.id, type: r.type, v: r.v, rev: r.rev, srv: r.rev, blob: r.blob }); done('ok');
      });
    });
    if (out === 'ok') { tell({ kind: 'change', id: r.id, rev: r.rev }); emit({ kind: 'change', id: r.id, rev: r.rev }); }
    tell({ kind: 'sync' }); emit({ kind: 'sync' });
    return out;
  }
   
  async function syncUnqueue(id) { need(); await tx(['meta'], 'readwrite', (t, done, stop) => { const m = t.objectStore('meta'), g = m.get(SYNC); g.onsuccess = guarded(stop, () => { const st = { ...SYNC0(), ...(g.result || {}) }, files = { ...(st.files || {}) }; delete files[id]; m.put({ ...st, files }, SYNC); }); }); }

   
  async function usage() { need(); return tx(['records'], 'readonly', (t, done) => { const r = t.objectStore('records').getAll(); r.onsuccess = () => {
    let records = 0, bytes = 0; (r.result || []).forEach((x) => { if (x.deleted || x.type === 'clash' || x.type === 'pre') return; records++; bytes += (x.blob && (x.blob.byteLength || x.blob.length)) || 0; }); done({ records, bytes }); }; }); }
   
  function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }

  return Object.freeze({ FORMAT, SYNCED, VaultStoreError, create, open, openWithPhrase, readAll, read, has, save, remove, showPhrase, writeSecret, confirmed, confirm, syncUnbad, wipe, wipeState, clearWipe, wipeAlive, wipeWait, subscribe,
    syncInfo, syncState, syncSet, syncPending, syncPendingFiles, syncRaw, syncCount, syncMark, syncForget, syncDone, syncApply, syncFile, syncUnqueue, hash, usage });
})();
