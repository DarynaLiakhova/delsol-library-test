const VaultBoot = (() => {
  const MSG = {
    unavailable: 'Браузер не даёт сохранить данные на этом устройстве. Откройте платформу в обычном окне, не в режиме инкогнито.',
    quota: 'Не сохранилось: на устройстве не хватает места. Освободите место и сохраните ещё раз.',
    write: 'Не сохранилось. Текст остался на экране, попробуйте ещё раз.',
    broken: 'Часть записей не открылась. Мы ничего не удалили.',
    offline: 'Страница не загрузилась. Проверьте интернет и обновите страницу.',
    conflict: 'Запись изменена в другой вкладке. Мы сохранили оба варианта.',
    device: 'Запись изменена на другом устройстве. Мы сохранили оба варианта.',
    otherLink: 'На этом устройстве уже открыты другие записи. Чтобы войти по коду, сначала выйдите.',
  };
  const WAIT = 10000, OLD = 'tarot-proto-v4', OLD_DRAFT = 'tp-d:', ME = 'me';
  const SINGLE = ['message', 'progress', 'care', 'settings', 'migrated', 'broken', 'orphans'];  
  const SLOTS = 32;  
  const SYNC_ONE = ['message', 'progress', 'care', 'settings'], PRE = 'pre:';  
  const gated = () => typeof VaultSync !== 'undefined' && VaultSync.gated();  
  const defaults = new Set();  
  const bootJson = {};         
  const clashes = new Map();   
  const kindOf = (key) => key.split(':')[0].replace(/~\d+$/, '');
  const slotKey = (kind, n) => n ? kind + '~' + n : kind;
  const enc = new TextEncoder();

  let failed = false, ready = false, broken = 0, hkey = null, migrate = null;
  const saved = new Map();    
  const gone = new Set();     
  const loaded = new Map();   
  const ids = new Map();      
  const fromOld = new Set();  
  const drafts = new Map();   
  const slot = {};            
  let marked = null;          
  const brokenIds = new Set();  
   
  const FILE_TYPES = ['photo', 'voice'], ORPHAN_MS = 7 * 864e5;
   
   
  const MEDIA_ONE = /^data:(?:image|audio)\/[a-z0-9.+-]+(?:;[a-z0-9.+=-]+)*;base64,[A-Za-z0-9+\/=]+$/i;
  function mediaIn(o, f) {  
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach((x) => mediaIn(x, f)); return; }
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (k === 'img' && typeof v === 'string') o[k] = f(v);
      else if ((k === 'more' || k === 'imgs') && Array.isArray(v)) v.forEach((x, i) => { if (typeof x === 'string') v[i] = f(x); else mediaIn(x, f); });
      else if (k === 'voice' && v && typeof v === 'object' && !Array.isArray(v)) { if (typeof v.src === 'string') v.src = f(v.src); }
      else if (v && typeof v === 'object') mediaIn(v, f);
    }
  }
  function draftMedia(dk, s, f) {  
    if (typeof s !== 'string') return s;
    const suf = dk.slice(dk.lastIndexOf(':') + 1);
    if (suf === 'img') return f(s);
    if (suf !== 'imgs' && suf !== 'voice' && suf !== 'extra') return s;
    let x; try { x = JSON.parse(s); } catch { return s; }
    let ch = false; mediaIn(suf === 'imgs' ? { imgs: x } : suf === 'voice' ? { voice: x } : x, (v) => { const n = f(v); if (n !== v) ch = true; return n; });
    return ch ? JSON.stringify(x) : s;
  }
  function recMedia(key, data, f) {  
    if (kindOf(key) === 'draft') { const [, src, ...k] = key.split(':'); if (src === 'l' && data) data.v = draftMedia(k.join(':'), data.v, f); return; }
    mediaIn(data, f);
  }
  const hasMedia = (key, data) => { let any = false; recMedia(key, data, (v) => { if (!any && MEDIA_ONE.test(v)) any = true; return v; }); return any; };
  const refIds = (str) => new Set([...String(str || '').matchAll(/vf:([0-9a-f]{32}):/g)].map((m) => m[1]));
  const files = new Map();    
  const memo = new Map();     
  let orphans = {};           
  let held = () => '';        

   
  function fail(msg) {
    if (failed || ready) return; failed = true;
    const box = document.createElement('div'); box.id = 'vaultErr'; box.setAttribute('role', 'alert');
    box.innerHTML = '<p></p>'; box.firstChild.textContent = msg || MSG.unavailable;
    (document.body || document.documentElement).appendChild(box);
    document.documentElement.classList.add('vfail'); document.documentElement.classList.remove('vw');
  }

   
  const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  async function hid(key) {
    if (ids.has(key)) return ids.get(key);
    const id = hex(new Uint8Array(await crypto.subtle.sign('HMAC', hkey, enc.encode('record:' + key))).subarray(0, 16));
    ids.set(key, id); return id;
  }

   
  const U = () => DB.users[ME];
  const clone = (x) => x === undefined ? null : JSON.parse(JSON.stringify(x));
  function collect() {
    const u = U(), d = u.demo, out = new Map(), put = (key, type, v) => out.set(key, { type, data: { k: key, v: clone(v) } });
    u.spreads.forEach((x) => put('spread:' + x.id, 'spread', x));
    d.lnotes.forEach((n) => put('note:' + n.id, 'note', n));
    (d.ideas || []).forEach((i) => put('idea:' + i.id, 'idea', i));
    DB.notifs.filter((n) => n.to === ME).forEach((n) => put('notice:' + n.id, 'notice', n));
    Object.entries(d.drafts || {}).forEach(([k, v]) => put('draft:d:' + k, 'draft', v));
    drafts.forEach((v, k) => put('draft:l:' + k, 'draft', v));
    saved.forEach((s, k) => { if (s.type === 'draft' && !out.has(k)) put(k, 'draft', null); });  
     
    const one = (kind, type, v) => { const val = clone(v);
      if (SYNC_ONE.includes(kind) && gated()) {  
        if (defaults.has(kind)) { if (JSON.stringify(val) === bootJson[kind]) return; defaults.delete(kind); }
        const key = PRE + kind, s = saved.get(key), sv = s && JSON.parse(s.json);
        out.set(key, { type: 'pre', data: { k: key, v: val, t: sv && JSON.stringify(sv.v) === JSON.stringify(val) ? sv.t : Math.max(Date.now(), ((sv && sv.t) || 0) + 1) } }); return;
      }
      if (defaults.has(kind) && JSON.stringify(val) !== bootJson[kind]) defaults.delete(kind);  
      const key = slot[kind] || kind, s = saved.get(key), sv = s && JSON.parse(s.json);
      const t = sv && JSON.stringify(sv.v) === JSON.stringify(val) ? sv.t : Math.max(Date.now(), ((sv && sv.t) || 0) + 1);
      out.set(key, { type, data: { k: key, v: val, t } }); };
    SYNC_ONE.forEach((k) => one(k, k, singleVal(k)));
    if (marked || migrate === 'none') one('migrated', 'meta', { at: marked || (marked = new Date().toISOString()) });
    if (brokenIds.size) one('broken', 'meta', { ids: [...brokenIds].sort() });
    if (Object.keys(orphans).length || saved.has(slot.orphans || 'orphans')) one('orphans', 'meta', { ids: orphans });
    return out;
  }

   
  function singleVal(kind) {
    const u = U(), d = u.demo;
    if (kind === 'message') return d.msg;
    if (kind === 'progress') return { seen: d.seen, last: d.last, pos: d.pos, pv: d.pv, reward: d.reward, casket: d.casket, st: progStamp(d) };
    if (kind === 'care') return { log: (d.care && d.care.log) || [], comboAt: d.comboAt || null };  
    return { cats: u.cats || null, name: u.name || '' };
  }
  const singleJson = (kind) => JSON.stringify(clone(singleVal(kind)));

   
   
   
  let pst = null, progBase = null;  
  const stampOf = (v) => { const st = {}; (v.seen || []).forEach((id) => { st[id] = { s: 1 }; }); Object.entries(v.pos || {}).forEach(([id, p]) => { st[id] = Object.assign(st[id] || {}, { p: 1, v: p }); });
    st.$last = { v: v.last || null, t: 1 }; return st; };
  const tick = (e) => Math.max(Date.now(), Math.max(e.s || 0, e.r || 0, e.p || 0) + 1);
  function progStamp(d) {
    if (!pst || !progBase) {  
      if (!pst) pst = stampOf(d);
      progBase = { seen: (d.seen || []).slice(), pos: { ...(d.pos || {}) }, last: d.last || null }; return canon(pst);
    }
    const E = (id) => (pst[id] = pst[id] || {}), now = new Set(d.seen || []), was = new Set(progBase.seen);
    now.forEach((id) => { if (!was.has(id)) { const e = E(id); e.s = tick(e); } });
    was.forEach((id) => { if (!now.has(id)) { const e = E(id); e.r = tick(e); } });
    new Set([...Object.keys(d.pos || {}), ...Object.keys(progBase.pos)]).forEach((id) => { const a = (d.pos || {})[id], b = progBase.pos[id];
      if (a !== b) { const e = E(id); e.p = tick(e); e.v = a === undefined ? null : a; } });
    if ((d.last || null) !== progBase.last) pst.$last = { v: d.last || null, t: Math.max(Date.now(), ((pst.$last && pst.$last.t) || 0) + 1) };
    progBase = { seen: (d.seen || []).slice(), pos: { ...(d.pos || {}) }, last: d.last || null };
    return canon(pst);
  }
   
  const canon = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, clone(o[k])]));
   
  function mergeProg(a, b) {
    if (!a) return b; if (!b) return a;
    const sa = a.st || stampOf(a), sb = b.st || stampOf(b), st = {};
    new Set([...Object.keys(sa), ...Object.keys(sb)]).forEach((id) => { if (id === '$last') return;
      const x = sa[id] || {}, y = sb[id] || {}, e = { s: Math.max(x.s || 0, y.s || 0), r: Math.max(x.r || 0, y.r || 0) }, w = (x.p || 0) >= (y.p || 0) ? x : y;
      if (w.p) { e.p = w.p; e.v = w.v === undefined ? null : w.v; } st[id] = e; });
    const la = sa.$last || { t: 0 }, lb = sb.$last || { t: 0 }; st.$last = la.t >= lb.t ? la : lb;
    const seen = [...new Set([...(a.seen || []), ...(b.seen || []), ...Object.keys(st).filter((k) => k !== '$last')])].filter((id) => st[id] && st[id].s > (st[id].r || 0)).sort();
    const pos = {}; Object.keys(st).sort().forEach((id) => { const e = st[id]; if (id !== '$last' && e.p && e.v != null) pos[id] = e.v; });
    return { seen, pos, last: st.$last.v || null, pv: a.pv === 1 || b.pv === 1 ? 1 : a.pv, reward: a.reward || b.reward || null, casket: !!(a.casket || b.casket), st: canon(st) };
  }
  const mergeCare = (a, b) => { if (!a) return b; if (!b) return a; const log = [], has = new Set();
    [a, b].forEach((v) => (v.log || []).forEach((e) => { const k = JSON.stringify(e && e.id !== undefined ? e.id : e); if (!has.has(k)) { has.add(k); log.push(e); } }));
    log.sort((x, y) => String((x && x.at) || '').localeCompare(String((y && y.at) || '')) || JSON.stringify(x && x.id).localeCompare(JSON.stringify(y && y.id)));
    return { log: Array.isArray(a.log) || Array.isArray(b.log) ? log : undefined, ids: Array.isArray(a.log) || Array.isArray(b.log) ? undefined : a.ids, comboAt: a.comboAt || b.comboAt || null }; };  
  const setMsg = (d, v) => { if (d.msg && typeof d.msg === 'object') { Object.keys(d.msg).forEach((k) => delete d.msg[k]); Object.assign(d.msg, clone(v)); } else d.msg = clone(v); };  
   
   
  function setAlt(d, text) { const t = String(text || ''), main = d.msg ? String(d.msg.text || '') : '';
    if (!t.trim() || main === t) return;
    const parts = String(d.drafts[ALT] || '').split('\n\n').filter((x) => x.trim());
    t.split('\n\n').forEach((x) => { if (x.trim() && !parts.includes(x) && x !== main) parts.push(x); });
    if (parts.length) d.drafts[ALT] = parts.join('\n\n'); }
  const msgText = (m) => String((m && m.text) || '').trim();
  const msgSent = (m) => !!m && m.status && m.status !== 'draft' && m.status !== 'clarify';
  const reqAt = (m) => (m && m.request && m.request.at) || '';
   
  function mergeVal(kind, mine, theirs) {
    if (theirs == null) return { v: mine }; if (mine == null) return { v: theirs };
    if (kind === 'progress') return { v: mergeProg(mine, theirs) };
    if (kind === 'care') return { v: mergeCare(mine, theirs) };
    if (kind !== 'message') return { v: mine };
    const other = (keep, o) => ({ v: keep, alt: msgText(o) && o.text !== keep.text ? o.text : null });
    if (reqAt(mine) && reqAt(mine) === reqAt(theirs) && mine.status !== theirs.status) return { v: mine.status === 'sent' ? theirs : mine };  
    const ms = msgSent(mine), ts = msgSent(theirs);
    if (ms && ts) { const a = reqAt(mine), b = reqAt(theirs), first = b && (!a || b < a || (b === a && String(theirs.text) < String(mine.text))) ? theirs : mine;  
      return other(first, first === mine ? theirs : mine); }
    if (ts) return other(theirs, mine);
    if (ms) return other(mine, theirs);
    if (msgText(mine) && msgText(theirs) && mine.text !== theirs.text) return { v: mine, alt: theirs.text };  
    return { v: msgText(mine) ? mine : theirs };
  }

   
  function applyTo(u, notifs, key, v) {
    const d = u.demo, list = (arr, id) => { const i = arr.findIndex((x) => String(x.id) === id); return i; };
    const [, ...rest] = key.split(':'), kind = kindOf(key), id = rest.join(':');
     
    const upsert = (arr) => { const i = list(arr, id); if (v == null) { if (i > -1) arr.splice(i, 1); } else if (i > -1) { const o = arr[i]; Object.keys(o).forEach((k) => delete o[k]); Object.assign(o, clone(v)); } else arr.push(clone(v)); };
    if (kind === 'spread') upsert(u.spreads);
    else if (kind === 'note') upsert(d.lnotes);
    else if (kind === 'idea') upsert(d.ideas = d.ideas || []);
    else if (kind === 'notice') upsert(notifs);
    else if (kind === 'draft') { const [src, ...k] = rest, dk = k.join(':'); if (src === 'd') { if (v == null) delete d.drafts[dk]; else d.drafts[dk] = v; } else if (v == null) drafts.delete(dk); else drafts.set(dk, v); }
    else if (kind === 'message') { if (v) setMsg(d, v); }
    else if (kind === 'progress') { if (v) { Object.assign(d, { seen: (v.seen || []).slice(), last: v.last || null, pos: { ...(v.pos || {}) }, pv: v.pv, reward: v.reward || null, casket: !!v.casket }); pst = v.st ? clone(v.st) : null; progBase = pst ? { seen: (v.seen || []).slice(), pos: { ...(v.pos || {}) }, last: v.last || null } : null; } }  
    else if (kind === 'care') { if (v) { d.care = Array.isArray(v.log) ? { log: v.log } : { ids: v.ids || [] }; if (v.comboAt) d.comboAt = v.comboAt; } }  
    else if (kind === 'settings') { if (v) { u.cats = v.cats || null; if (typeof v.name === 'string') u.name = v.name; } }  
  }
  const byTime = (a, b) => String(a.at || '').localeCompare(String(b.at || ''));

   
  function fill(u, notifs) {
    loaded.forEach((data, key) => applyTo(u, notifs, key, data.v));
    u.spreads.sort((a, b) => a.id - b.id); u.demo.lnotes.sort(byTime);
    if (u.demo.ideas) u.demo.ideas.sort((a, b) => byTime(b, a));
    notifs.sort((a, b) => byTime(b, a));
  }

   
   
  const KEEP_OLD = window.DELSOL_KEEP_OLD === true;
  const oldKeys = () => (typeof demoStore.keys === 'function' ? demoStore.keys() : Object.keys(demoStore)).filter((k) => k.startsWith(OLD_DRAFT));
  function readOld() {
    if (KEEP_OLD) return null;
    let o = null; try { o = JSON.parse(demoStore.getItem(OLD)); } catch { o = null; }
    const u = o && o.users && o.users[ME];
    const ds = []; try { oldKeys().forEach((k) => ds.push([k, demoStore.getItem(k)])); } catch {   }
    if (!(u && u.demo && u.demo.v === 1) && !ds.length) return null;
    const m = new Map(), put = (key, v) => m.set(key, { k: key, v: clone(v) });
    if (u && u.demo && u.demo.v === 1) {
      const d = u.demo;
      (u.spreads || []).forEach((x) => put('spread:' + x.id, x));
      (d.lnotes || []).forEach((n) => put('note:' + n.id, n));
      (d.ideas || []).forEach((i) => put('idea:' + i.id, i));
      ((o.notifs) || []).filter((n) => n.to === ME).forEach((n) => put('notice:' + n.id, n));
      Object.entries(d.drafts || {}).forEach(([k, v]) => put('draft:d:' + k, v));
      if (d.msg) put('message', d.msg);
      put('progress', { seen: d.seen, last: d.last, pos: d.pos, pv: d.pv, reward: d.reward, casket: d.casket });
      put('care', { log: d.care && d.care.log, ids: d.care && d.care.ids, comboAt: d.comboAt || null });
      put('settings', { cats: u.cats || null });
      try { if (!demoStore.getItem('tp-demo-plan') && (d.plan === 'combo' || d.plan === 'sub')) demoStore.setItem('tp-demo-plan', d.plan); } catch {   }
    }
    ds.forEach(([k, v]) => put('draft:l:' + k, v));
    return m;
  }
  function dropOld() {
    if (KEEP_OLD) return;
    try { demoStore.removeItem(OLD); oldKeys().forEach((k) => demoStore.removeItem(k)); } catch {   }
  }

   
  let lastQuiet = Promise.resolve(true), pend = null, chain = Promise.resolve(), busy = 0, guards = [], last = Promise.resolve(true);
  const waiters = [];
   
  function persist() {
    if (!ready) return Promise.resolve(true);
    if (stopped) return Promise.resolve(false);  
    if (!pend) { const p = chain.then(run), e = { p, guards: [], clash: false }; e.quiet = p.then((ok) => ok && !e.clash, () => false); pend = e; last = p; lastQuiet = e.quiet; chain = p.catch(() => false); busy++; p.finally(() => { busy--; if (!busy) waiters.splice(0).forEach((f) => f()); }); }
    if (guards.length) { pend.guards.push(...guards); guards = []; }
    return pend.p;
  }
   
  const LOCK = 'delsol-vault-write';
   
   
  const LOCK_WAIT = 5000;
  function withLock(fn) {
    if (!navigator.locks) return fn(false);
    const ac = new AbortController(); let got = false;
    const t = setTimeout(() => { if (!got) ac.abort(); }, LOCK_WAIT);
    return navigator.locks.request(LOCK, { signal: ac.signal }, () => { got = true; clearTimeout(t); return fn(true); })
      .catch((e) => { clearTimeout(t); if (!got && ac.signal.aborted) return fn(false); throw e; });
  }
  let holding = false;  
   
  const syncOn = () => typeof VaultSync !== 'undefined' && VaultSync.on();
   
  const release = (id) => holding && !syncOn() ? dropFile(id) : (orphans[id] || (orphans[id] = Date.now(), setTimeout(persist, 0)), Promise.resolve());
  const ENTITY = ['spread', 'note', 'idea', 'notice'];
  const run = () => withLock(async (locked) => { holding = locked; try { return await runLocked(); } finally { holding = false; } });
  async function runLocked() {
    const mine = pend; pend = null;
    if (stopped) return false;
    const took = await takeClashes();  
    const cur = collect(), jobs = [], gate = gated();
     
     
    cur.forEach((r, key) => { const json = JSON.stringify(r.data), s = saved.get(key); if (!s || s.json !== json || hasMedia(key, r.data)) jobs.push({ key, type: r.type, data: r.data, json, base: s ? s.rev : 0 }); });
    saved.forEach((s, key) => { if (!cur.has(key) && !(gate && SYNC_ONE.includes(kindOf(key)))) jobs.push({ key, del: true, base: s.rev }); });  
    const fails = [], dropped = new Set(), tries = new Map(); let clash = false, again = false;
    for (const j of jobs) {
      let made = [];
      try {
        const s = saved.get(j.key);
        if (j.del && fails.length && (SINGLE.includes(kindOf(j.key)) || kindOf(j.key) === 'pre')) continue;  
        if (j.del) {
          if (!s) continue;  
          try { await VaultStore.remove(s.id, j.base); }
          catch (e) {
            if (e && e.code === 'conflict' && e.current && ENTITY.includes(kindOf(j.key))) { setSaved(j.key, e.current); applyTo(U(), DB.notifs, j.key, e.current.data.v); mark(kindOf(j.key)); continue; }  
            if (!(e && e.code === 'missing')) throw e;
          }
          saved.delete(j.key); gone.add(s.id); refIds(s.json).forEach((x) => dropped.add(x)); continue;
        }
         
        const f = await toFiles(j.key, j.json); made = f.made;
        const data = f.json === j.json ? j.data : JSON.parse(f.json);
        const id = s ? s.id : await hid(j.key);
        const r = await VaultStore.save({ id, type: j.type, rev: j.base, data });
        saved.set(j.key, { id, rev: r.rev, type: j.type, json: f.json });
        if (f.swap.size) { f.swap.forEach((ref, d) => memo.set(d, ref)); swapIn(j.key, f.swap); }
        if (s) { const now = refIds(f.json); refIds(s.json).forEach((x) => { if (!now.has(x)) dropped.add(x); }); }
      } catch (e) {
        if (e && e.code === 'wiping') { stopNow(); return false; }  
        for (const id of made) await release(id).catch(() => {});  
        const n = (tries.get(j.key) || 0) + 1; tries.set(j.key, n);
        if (!j.del && e && (e.code === 'conflict' || e.code === 'deleted')) {
          if (n > 3) { again = true; continue; }  
          const r = resolve(j, e); if (r) { again = true; if (r.clash) clash = true; jobs.push(...r.jobs); mark(kindOf(j.key)); continue; } }
        fails.push({ ...j, code: e && e.code });
      }
    }
    if (dropped.size && !fails.length) await dropUnused(dropped);
    if (!fails.length && took.device) say(MSG.device);  
    if (!fails.length) for (const c of took) { try { await VaultStore.remove(c.id, c.rev); } catch {   } clashes.delete(c.id); }  
    if (jobs.length && typeof VaultSync !== 'undefined') VaultSync.soon();
    if (again) setTimeout(persist, 0);  
    if (clash) mine.clash = true;  
    if (!fails.length) { if (clash) say(MSG.conflict); return true; }
    if (rollback(fails)) mine.guards.forEach((g) => { try { g(); } catch {   } });
    say(fails.some((f) => f.code === 'quota') ? MSG.quota : MSG.write);
    return false;
  }
   
   
   
  const jobFor = (key) => { const r = collect().get(key), s = saved.get(key); return r ? { key, type: r.type, data: r.data, json: JSON.stringify(r.data), base: s ? s.rev : 0 } : null; };
  function newEntityId(kind) { return kind === 'spread' ? newSid() : (kind === 'note' ? 'n' : 'i') + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function addCopy(kind, v) {
    const u = U(), d = u.demo, c = clone(v); c.id = newEntityId(kind);
    if (kind === 'spread') u.spreads.push(c); else if (kind === 'note') d.lnotes.push(c); else if (kind === 'idea') (d.ideas = d.ideas || []).unshift(c); else return null;
    return kind + ':' + c.id;
  }
  function resolve(j, e, mineOver) {
    const now = mineOver === undefined ? collect().get(j.key) : null, kind = kindOf(j.key), mineV = mineOver !== undefined ? mineOver : now ? now.data.v : j.data.v, s = saved.get(j.key);  
    if (e.code === 'deleted') {
      if (!ENTITY.includes(kind) || kind === 'notice' || mineV == null) return null;
      if (s) { saved.delete(j.key); gone.add(s.id); } else hid(j.key).then((id) => gone.add(id));
      applyTo(U(), DB.notifs, j.key, null); const key = addCopy(kind, mineV);  
      const nj = key && jobFor(key); return nj ? { jobs: [nj], clash: false } : null;
    }
    const cur = e.current; if (!cur || !cur.data) return null;
    setSaved(j.key, cur);
    const theirs = cur.data.v;
    if (ENTITY.includes(kind)) {
      const same = JSON.stringify(theirs) === JSON.stringify(mineV);
      applyTo(U(), DB.notifs, j.key, theirs);  
      if (same || kind === 'notice') return { jobs: [], clash: false };
      const key = addCopy(kind, mineV), nj = key && jobFor(key);
      return { jobs: nj ? [nj] : [], clash: !!s };  
    }
    mergeIn(kind, mineV, theirs, j.key);  
    const nj = jobFor(j.key); return { jobs: nj && saved.get(j.key).json !== nj.json ? [nj] : [], clash: false };
  }
   
   
  function untouched(kind) { if (!defaults.has(kind)) return false; if (singleJson(kind) === bootJson[kind]) return true; defaults.delete(kind); return false; }
  function takeDefault(kind, key, v) { applyTo(U(), DB.notifs, key, v); bootJson[kind] = singleJson(kind); mark(kind); }
  const setSaved = (key, rec) => { ids.set(key, rec.id); saved.set(key, { id: rec.id, rev: rec.rev, type: rec.type, json: JSON.stringify(rec.data) }); };
   
  function mergeIn(kind, mine, theirs, rkey) {
    const u = U(), d = u.demo, key = rkey && kind === 'draft' ? rkey : slot[kind] || kind;
    if (SYNC_ONE.includes(kind) && untouched(kind)) { if (theirs != null) takeDefault(kind, key, theirs); return; }  
    if (kind === 'progress') { const m = mergeProg(mine, theirs); applyTo(u, DB.notifs, key, m); return; }
    if (kind === 'care') { applyTo(u, DB.notifs, key, mergeCare(mine, theirs)); return; }
    if (kind === 'orphans') { const o = { ...((theirs && theirs.ids) || {}) }; Object.entries(orphans).forEach(([id, t]) => { o[id] = Math.min(o[id] || t, t); }); orphans = o; return; }
    if (kind === 'broken') { ((theirs && theirs.ids) || []).forEach((x) => brokenIds.add(x)); return; }
    if (kind === 'migrated') { if (theirs && theirs.at) marked = marked && marked < theirs.at ? marked : theirs.at; return; }
    if (kind === 'message') { if (!theirs) return; const r = mergeVal('message', mine, theirs); setMsg(d, r.v); if (r.alt) setAlt(d, r.alt); return; }  
    if (kind === 'draft' && key === 'draft:d:' + ALT) { if (theirs) setAlt(d, theirs); return; }  
     
  }

   
  const b64bytes = (b64) => { const bin = atob(b64), out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; };
  const randId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, '0')).join('');
  const sameBytes = (a, b) => { if (!a || !b || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
  async function toFiles(key, json) {
    const data = JSON.parse(json), seen = new Set();
    recMedia(key, data, (v) => { if (MEDIA_ONE.test(v)) seen.add(v); return v; });
    const found = [...seen], made = [], swap = new Map();
    if (!found.length) return { json, made, swap };
    try { await writeFiles(found, made, swap); } catch (e) { for (const id of made) await release(id); throw e; }  
    recMedia(key, data, (v) => swap.get(v) || v);  
    return { json: JSON.stringify(data), made, swap };
  }
  async function writeFiles(found, made, swap) {
    for (const d of found) {
      const known = memo.get(d);
       
      if (known && files.has([...refIds(known)][0])) { if (await VaultStore.has([...refIds(known)][0])) { swap.set(d, known); continue; } files.delete([...refIds(known)][0]); memo.delete(d); }
      const mime = d.slice(5, d.search(/[;,]/)).toLowerCase(), bytes = b64bytes(d.slice(d.indexOf(',') + 1)), id = randId();
      await VaultStore.save({ id, type: mime.startsWith('image/') ? 'photo' : 'voice', rev: 0, data: bytes });
      made.push(id); files.set(id, { rev: 1, type: mime.startsWith('image/') ? 'photo' : 'voice' });
      const back = await VaultStore.read(id);  
      if (!sameBytes(back.data instanceof Uint8Array ? back.data : new Uint8Array(back.data), bytes)) { const e = new Error('файл записался не так'); e.code = 'write'; throw e; }
      swap.set(d, `vf:${id}:${mime}`);
    }
  }
   
  function swapIn(key, swap) {
    const fix = (v) => swap.get(v) || v, walk = (o) => mediaIn(o, fix);
    const [, ...rest] = key.split(':'), kind = kindOf(key), id = rest.join(':'), u = U(), d = u.demo;
    if (kind === 'spread') walk(u.spreads.find((x) => String(x.id) === id));
    else if (kind === 'draft') { const [src, ...k] = rest, dk = k.join(':'); if (src === 'l' && drafts.has(dk)) drafts.set(dk, draftMedia(dk, drafts.get(dk), fix)); }
    else if (kind === 'message') walk(d.msg);
  }
  async function dropFile(id) {
    const f = files.get(id); if (!f) return;
    try { await VaultStore.remove(id, f.rev); files.delete(id); gone.add(id); } catch {   }
  }
   
  function refsNow() {
    const all = new Set(); const add = (str) => refIds(str).forEach((x) => all.add(x));
    saved.forEach((s) => add(s.json)); collect().forEach((r) => add(JSON.stringify(r.data))); try { add(held()); } catch {   }
    return all;
  }
   
   
   
  async function dropUnused(ids, atBoot) {
    if (broken || (!navigator.locks && !atBoot)) return;  
    const used = refsNow(), all = await VaultStore.readAll({ lazy: FILE_TYPES });  
    if (all.errors.length) return;
    all.records.forEach((r) => refIds(JSON.stringify(r.data)).forEach((x) => used.add(x)));
    const later = !atBoot && (syncOn() || await othersOpen() || !holding), now = Date.now();  
    for (const id of ids) if (!used.has(id)) { if (later) { if (!orphans[id]) { orphans[id] = now; setTimeout(persist, 0); } } else await dropFile(id); }
  }
   
  const TAB = 'delsol-vault-tab:' + randId();
  const othersOpen = async () => { try { const q = await navigator.locks.query(); return (q.held || []).some((l) => l.name.startsWith('delsol-vault-tab:') && l.name !== TAB); } catch { return true; } };
   
  function orphanCheck(now) {
    if (broken) return [];
    const used = new Set(); loaded.forEach((d) => refIds(JSON.stringify(d)).forEach((x) => used.add(x)));
    const out = [], next = {};
    files.forEach((f, id) => { if (used.has(id)) return; const t = orphans[id] || now; if (now - t >= ORPHAN_MS) { out.push(id); if (syncOn()) next[id] = t; } else next[id] = t; });  
    orphans = next; return out;
  }

   
   
  async function takeClashes() {
    const out = [];
    if (!clashes.size || (navigator.locks && !holding)) return out;
    for (const [id, c] of [...clashes]) {
      if (!(await VaultStore.has(id))) { clashes.delete(id); continue; }  
      const x = c.data || {}, mineD = x.data || {}, key = mineD.k;
      if (!key) { out.push(c); continue; }
      const kind = kindOf(key);
      if (waiting.has(key) || editing(key)) continue;
      let cur = null, del = false;
      try { cur = await VaultStore.read(x.of); } catch (e) { if (e && e.code === 'deleted') del = true; else if (!(e && e.code === 'missing')) continue; }
      const j = { key, type: x.type, data: mineD, json: JSON.stringify(mineD), base: cur ? cur.rev : 0 };
      if (del) { resolve(j, { code: 'deleted' }, mineD.v); out.push(c); continue; }  
      if (!cur || !cur.data) { out.push(c); continue; }
      if (cur.data.k !== key) { out.push(c); continue; }
      if (kind === 'settings') { setSaved(key, cur); applyTo(U(), DB.notifs, key, (mineD.t || 0) > (cur.data.t || 0) ? mineD.v : cur.data.v); mark(kind); out.push(c); continue; }  
      let mv = mineD.v;
      if (kind === 'progress' || kind === 'care') { const m = memOne(key); if (m) mv = mergeVal(kind, m.data.v, mv).v; }  
       
       
      const s0 = saved.get(key), memV = clone((memOne(key) || { data: {} }).data.v), J = (v) => JSON.stringify(v), base = s0 ? JSON.parse(s0.json).v : null;
      const third = (ENTITY.includes(kind) || kind === 'message') && memV != null && J(memV) !== J(base) && J(memV) !== J(cur.data.v) && J(memV) !== J(mineD.v);
      if (third && ENTITY.includes(kind)) {
        const onCur = s0 && s0.rev === cur.rev; setSaved(key, cur);
        const add = [mineD.v]; if (!onCur && J(cur.data.v) !== J(base)) add.push(cur.data.v);
        const seen = new Set([J(memV)]); add.forEach((v) => { if (v != null && !seen.has(J(v))) { seen.add(J(v)); addCopy(kind, v); } });
        out.device = true; mark(kind); out.push(c); continue;
      }
      const r = resolve(j, { code: 'conflict', current: cur }, mv); if (r && r.clash) out.device = true;
      if (third && kind === 'message') { setAlt(U().demo, memV.text); out.device = true; }
      mark(kind); out.push(c);
    }
    return out;
  }

   
  function userRecords() {
    const u = U(), d = u.demo;
    return u.spreads.length + d.lnotes.length + (d.ideas || []).length + Object.values(d.drafts || {}).filter((x) => x && String(x).trim()).length + [...drafts.values()].filter((x) => x && String(x).trim()).length;
  }

   
  const LOCAL_KINDS = ['draft', 'pre', 'migrated', 'broken', 'orphans'];
   
  function syncRefs() { const out = new Set(); saved.forEach((v, key) => { if (!LOCAL_KINDS.includes(kindOf(key))) refIds(v.json).forEach((x) => out.add(x)); }); return out; }
   
  async function syncClean({ unreadable }) {
    if (broken || unreadable || !ready || stopped) return;
    const now = Date.now(), stale = Object.entries(orphans).filter(([, t]) => now - t >= ORPHAN_MS).map(([id]) => id);
    if (!stale.length) return;
    await withLock(async (locked) => { if (locked) { holding = true; try { await dropUnused(stale, true); } finally { holding = false; } } });
    let changed = false; stale.forEach((id) => { if (!files.has(id)) { delete orphans[id]; changed = true; } });
    if (changed) persist();
  }

   
   
  function rollback(fails) {
    const u = U(), now = collect(), vj = (data) => data ? JSON.stringify(data.v) : null;
    fails = fails.filter((f) => vj(now.has(f.key) ? now.get(f.key).data : null) === (f.del ? null : vj(f.data)));
    if (!fails.length) return false;
     
    fails.forEach((f) => { const s = saved.get(f.key); if (!s && fromOld.has(f.key) && migrate === 'pending') return; applyTo(u, DB.notifs, f.key, s ? JSON.parse(s.json).v : null); });
    try { if (typeof refresh === 'function') refresh(); if (typeof renderTabs === 'function') renderTabs(); } catch {   }
    return true;
  }
  let say0 = null;
  const say = (m) => (say0 || toast)(m);

   
   
  function onFail(fn) { guards.push(fn); setTimeout(() => { guards = guards.filter((g) => g !== fn); }, 0); }
   
   
  const current = () => pend ? pend.quiet : lastQuiet;
   
  const idle = () => busy ? new Promise((ok) => waiters.push(ok)) : Promise.resolve();

   
   
   
   
  let stopped = false, muted = false, pulling = 0;
  const waiting = new Map();  
  let resetting = false;  
  function stopNow() { if (stopped) return; stopped = true; if (!resetting) setTimeout(() => location.reload(), 30); }
  const keyOfId = (id) => { for (const [k, v] of saved) if (v.id === id) return k; return null; };
  const $$ = (id) => document.getElementById(id);
   
  const chatNow = () => (typeof chatS !== 'undefined' ? chatS : null), editNow = () => (typeof editId !== 'undefined' ? editId : null), neNow = () => (typeof ne !== 'undefined' ? ne : null);
  function editing(key) {
    const a = document.activeElement, kind = kindOf(key), id = key.split(':').slice(1).join(':');
    const typing = !!a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && /^(text|search|)$/.test(a.type || '')) || a.isContentEditable);
    if (kind === 'spread') { const f = $$('fdlg'), v = $$('vdlg'), cs = chatNow();
      return (!!f && !f.hidden && String(editNow()) === id) || (!!v && !v.hidden && !!cs && String(cs.id) === id && typing && v.contains(a)); }
    if (kind === 'note') { const n = neNow(); return (typing && !!a.closest && !!a.closest(`[data-n="${CSS.escape(id)}"]`)) || (!!n && String(n.id) === id); }
    if (kind === 'message') return typing && a.id === 'msgText';
    return false;
  }
   
  function memOne(key) {
    const kind = kindOf(key), id = key.split(':').slice(1).join(':'), u = U(), d = u.demo, f = (a) => { const x = (a || []).find((y) => String(y.id) === id); return x ? { data: { v: clone(x) } } : null; };
    if (kind === 'spread') return f(u.spreads); if (kind === 'note') return f(d.lnotes); if (kind === 'idea') return f(d.ideas); if (kind === 'notice') return f(DB.notifs.filter((n) => n.to === ME));
    if (kind === 'draft') { const [src, ...k] = key.split(':').slice(1), dk = k.join(':'), v = src === 'd' ? d.drafts[dk] : drafts.get(dk); return { data: { v: v === undefined ? null : clone(v) } }; }
    return collect().get(key) || null;
  }
  const clashFor = (key) => { for (const c of clashes.values()) if (c && c.data && c.data.data && c.data.data.k === key) return true; return false; };
  const clashFirst = (a, b) => (b.type === 'clash' || clashes.has(b.id)) - (a.type === 'clash' || clashes.has(a.id));
  function applyRemote(key, rec) {
    const kind = kindOf(key), s = saved.get(key);
    if (s && s.rev >= rec.rev) return;  
    if (SINGLE.includes(kind) && key !== (slot[kind] || kind)) { if (!rec.deleted) { mergeIn(kind, (memOne(slot[kind] || kind) || { data: {} }).data.v, rec.data.v); persist(); } mark(kind); return; }
    if (editing(key)) { waiting.set(key, rec); return; }  
    if (SYNC_ONE.includes(kind) && !rec.deleted && key === (slot[kind] || kind) && untouched(kind)) { setSaved(key, rec); takeDefault(kind, key, rec.data.v); return; }  
    if (clashFor(key)) { setTimeout(persist, 0); return; }  
    const mine = memOne(key), mv = mine ? mine.data.v : null, sv = s ? JSON.parse(s.json).v : null;
    const dirty = JSON.stringify(mv) !== JSON.stringify(sv);
    if (rec.deleted) {
      if (dirty && mv != null) return;  
      applyTo(U(), DB.notifs, key, null); saved.delete(key); gone.add(rec.id); mark(kind); return;
    }
    if (ENTITY.includes(kind)) {
      if (dirty) return;  
      setSaved(key, rec); applyTo(U(), DB.notifs, key, rec.data.v); mark(kind); return;
    }
    setSaved(key, rec);
    if (kind === 'migrated' || kind === 'broken' || kind === 'orphans') { mergeIn(kind, mv, rec.data.v); persist(); return; }  
     
    if (!dirty) { applyTo(U(), DB.notifs, key, rec.data.v); mark(key === 'draft:d:' + ALT ? 'message' : kind);
      if (kind === 'draft') document.dispatchEvent(new CustomEvent('vault:draft', { detail: { key, v: rec.data.v } }));  
      return; }
    mergeIn(kind, mv, rec.data.v, key); mark(key === 'draft:d:' + ALT ? 'message' : kind); persist();  
  }
  async function pull(list) {  
    if (!ready || stopped) return;
    pulling++;
    try {
      const recs = [];
      for (const id of list) {
        try { const r = await VaultStore.read(id); recs.push(r); }
        catch (e) { if (e && e.code === 'deleted') recs.push({ id, rev: e.rev, deleted: true }); }
      }
      let gotClash = false;
      recs.sort(clashFirst);  
      for (const r of recs) {
        if (r.type === 'clash' || clashes.has(r.id)) { if (r.deleted) clashes.delete(r.id); else { clashes.set(r.id, r); gotClash = true; } continue; }
        if (FILE_TYPES.includes(r.type) || (r.deleted && files.has(r.id))) { if (r.deleted) files.delete(r.id); else files.set(r.id, { rev: r.rev, type: r.type }); continue; }  
        const key = r.deleted ? keyOfId(r.id) : r.data && r.data.k; if (!key) continue;
        applyRemote(key, r);
      }
      if (gotClash) setTimeout(persist, 0);
    } finally { pulling--; }
  }
  let pullIds = new Set(), pullT = 0;
  function pullSoon(id) { pullIds.add(id); if (!pullT) pullT = setTimeout(() => { pullT = 0; const l = [...pullIds]; pullIds = new Set(); chain = chain.then(() => pull(l)).catch(() => false); }, 30); }
   
  async function resync() {
    if (!ready || stopped) return;
    pulling++;
    try {
      const all = await VaultStore.readAll({ lazy: FILE_TYPES }), have = new Set();
      files.clear(); all.files.forEach((f) => files.set(f.id, { rev: f.rev, type: f.type }));
      all.records.slice().sort(clashFirst).forEach((r) => { if (r.type === 'clash') { if (!clashes.has(r.id)) { clashes.set(r.id, r); setTimeout(persist, 0); } return; } const key = r.data && r.data.k; if (!key) return; have.add(r.id); const s = saved.get(key); if (!s || s.rev < r.rev) applyRemote(key, r); });
      all.deleted.forEach((r) => { const key = keyOfId(r.id); if (key && saved.get(key).rev < r.rev) applyRemote(key, { id: r.id, rev: r.rev, deleted: true }); });
    } catch {   } finally { pulling--; }
  }
  const resyncSoon = () => { chain = chain.then(resync).catch(() => false); };
   
  function flushWaiting() {
    if (later.size && !typingIn() && !menuOpen()) { const l = [...later]; later.clear(); l.forEach(mark); }
    if (!waiting.size || [...waiting.keys()].every(editing)) return;
    chain = chain.then(() => { [...waiting].forEach(([key, rec]) => { if (editing(key)) return; waiting.delete(key); applyRemote(key, rec); }); }).catch(() => false);  
  }
   
  let marks = new Set(), drawT = 0;
  const later = new Set();  
  const typingIn = () => { const a = document.activeElement; return !!a && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT' || a.isContentEditable) ? a : null; };
  function mark(kind) { marks.add(kind); if (!drawT) drawT = setTimeout(redraw, 40); }
   
  const menuOpen = () => [$$('umenu'), $$('npanel')].some((m) => m && !m.hidden);
  function redraw() {
    drawT = 0; const k = marks; marks = new Set(); if (!ready) return;
    if (menuOpen()) { k.forEach((x) => later.add(x)); return; }
    const y = window.scrollY, th = $$('thread'), thY = th ? th.scrollTop : null, act = document.activeElement;
    const lesson = !!$$('v-lesson') && !$$('v-lesson').hidden;  
    try {
      if (k.has('spread')) { U().spreads.sort((a, b) => a.id - b.id); try { sidN = Math.max(sidN, ...U().spreads.map((x) => x.id)); } catch {   } }
      if (['spread', 'care', 'settings', 'notice', 'idea', 'progress'].some((x) => k.has(x)) && !lesson && typeof refresh === 'function') refresh();
      if (typeof renderTabs === 'function') renderTabs();
      const v = $$('vdlg'), cs = chatNow();
      if (k.has('spread') && v && !v.hidden && cs && typeof renderChat === 'function') { if (v.contains(typingIn())) later.add('spread'); else renderChat(); }
      const t = typingIn();
      if (k.has('note') && typeof notesSync === 'function') { if (t && t.closest && t.closest('.nk, #notesDock, #jLec, #nedlg')) later.add('note'); else notesSync(); }
      if (k.has('message') && $$('v-secrets') && !$$('v-secrets').hidden && typeof renderSecrets === 'function') { if (t && t.id === 'msgText') later.add('message'); else renderSecrets(); }
    } catch {   }
    if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
    const th2 = $$('thread'); if (th2 && thY != null) th2.scrollTop = thY;
    if (act && act.isConnected && document.activeElement !== act && act.focus) act.focus({ preventScroll: true });
  }
  function listen() {
    VaultStore.subscribe((ev) => {
      if (muted) return;
      if (ev.kind === 'wipe' || ev.kind === 'closed') { if (ready) stopNow(); return; }  
      if (ev.kind === 'change' && ev.id) pullSoon(ev.id);
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) resyncSoon(); });
     
    addEventListener('pageshow', (e) => { if (!e.persisted) return; document.documentElement.classList.add('vw'); VaultStore.open().then((v) => { if (!v) location.reload(); else { document.documentElement.classList.remove('vw'); resyncSoon(); } }, () => location.reload()); });
    document.addEventListener('focusout', () => setTimeout(flushWaiting, 0));
    setInterval(flushWaiting, 700);  
  }

   
  const DRAFTS = {
    getItem: (k) => drafts.has(k) ? drafts.get(k) : null,
    setItem: (k, v) => { drafts.set(k, String(v)); persist(); },
    removeItem: (k) => { if (drafts.delete(k)) persist(); },
  };

   
  async function finishMigration() {
    if (migrate !== 'pending') return;
    if (!(await persist())) return;
    const all = await VaultStore.readAll(), by = new Map(all.records.map((r) => [r.id, r]));
    const same = [...saved].every(([, s]) => { const r = by.get(s.id); return r && JSON.stringify(r.data) === s.json; });
    if (!same) return;
    migrate = 'none'; if (!(await persist())) { migrate = 'pending'; return; }
    dropOld(); migrate = 'done';
  }

   
  function runScripts() {
    const list = [...document.querySelectorAll('script[type="text/x-vault"]')];
    return new Promise((ok, no) => {
      if (!list.length) return ok();
      list.forEach((old, i) => {
        const s = document.createElement('script'); s.src = old.getAttribute('src'); s.async = false;
        if (i === list.length - 1) s.onload = () => ok(); s.onerror = () => no(new Error('script'));
        old.replaceWith(s);
      });
    });
  }
   
  const ALT = 'msg-alt';  
  const filled = (m) => !!m && (!!String(m.text || '').trim() || (m.status && m.status !== 'draft'));
  function merge(kind, list) {  
    if (list.length === 1 && kind !== 'migrated' && kind !== 'broken') return list[0].v;  
    const vs = list.map((x) => x.v).filter(Boolean), last = vs[vs.length - 1];
    if (kind === 'progress') return vs.reduce((m, v) => mergeProg(m, v), null);  
    if (kind === 'care') return vs.reduce((m, v) => mergeCare(m, v), null);
    if (kind === 'message') {  
      const keep = [...list].reverse().find((x) => msgSent(x.v)) || [...list].reverse().find((x) => filled(x.v)) || list[list.length - 1];
      list.forEach((x) => { if (x !== keep && msgText(x.v) && x.v.text !== keep.v.text) loaded.set('draft:d:' + ALT, { k: 'draft:d:' + ALT, v: x.v.text }); });
      return keep.v;
    }
    if (kind === 'migrated') return { at: vs.map((v) => v.at).filter(Boolean).sort()[0] || null };
    if (kind === 'broken') return { ids: [...new Set(vs.flatMap((v) => v.ids || []))] };
    if (kind === 'orphans') { const o = {}; vs.forEach((v) => Object.entries(v.ids || {}).forEach(([id, t]) => { o[id] = Math.min(o[id] || t, t); })); return { ids: o }; }
    return last;  
  }
  async function singles(errIds, old) {
    for (const kind of SINGLE) {
      const list = [], bad = new Set(); let free = -1;
      for (let n = 0; n < SLOTS; n++) {
        const key = slotKey(kind, n), id = await hid(key);
        if (loaded.has(key)) { const d = loaded.get(key); list.push({ v: d.v, t: d.t || 0 }); loaded.delete(key); }
        if (errIds.has(id)) bad.add(n);
        if (free < 0 && !errIds.has(id) && !gone.has(id)) free = n;
      }
      if (old && old.has(kind)) list.unshift({ v: old.get(kind).v, t: 0 });  
      slot[kind] = slotKey(kind, free < 0 ? SLOTS : free);
      if (!list.length) continue;
      list.sort((x, y) => x.t - y.t);
      const v = merge(kind, list), t = list[list.length - 1].t;
      if (kind === 'migrated') marked = v.at || new Date().toISOString();
      else if (kind === 'broken') v.ids.forEach((x) => brokenIds.add(x));
      else if (kind === 'orphans') orphans = { ...(v.ids || {}) };
      else loaded.set(slot[kind], { k: slot[kind], v, t });
    }
  }

  async function start() {
     
    if (typeof VaultStore === 'undefined' || typeof VaultCrypto === 'undefined' || typeof D_WORDS === 'undefined') { fail(MSG.offline); return; }
    let timer = setTimeout(fail, WAIT);  
    const link = typeof VaultLink !== 'undefined' ? VaultLink.take() : null;  
    try {
      if (!KEEP_OLD) try { indexedDB.deleteDatabase('dm-chat-video'); } catch {   }  
      let v = await VaultStore.open();
       
      if (v) { const w = await VaultStore.wipeState();
        if (w) { const alive = Date.now() - w.at < 60000 ? await VaultStore.wipeAlive() : false;
          if (alive) { clearTimeout(timer); await VaultStore.wipeWait(); timer = setTimeout(fail, WAIT); v = await VaultStore.open(); if (v && await VaultStore.wipeState()) await VaultStore.clearWipe(); }
          else await VaultStore.clearWipe(); } }
       
      let first = null;
      if (!v) {
        clearTimeout(timer);
        if (typeof VaultGate === 'undefined') { fail(MSG.offline); return; }
        if (typeof VaultLink !== 'undefined') VaultLink.onCode((c) => VaultGate.link(c));  
        first = await VaultGate.start(link);
        timer = setTimeout(fail, WAIT);
      }
      const ws = await VaultStore.writeSecret();
      hkey = await crypto.subtle.importKey('raw', enc.encode(ws), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      if (typeof VaultSync !== 'undefined') await VaultSync.init();  
      const all = await VaultStore.readAll({ lazy: FILE_TYPES });  
      broken = all.errors.length;
      all.files.forEach((f) => files.set(f.id, { rev: f.rev, type: f.type }));
      const errIds = new Set(all.errors.map((e) => e.id));
      all.records.forEach((r) => { if (r.type === 'clash') { clashes.set(r.id, r); return; } const key = r.data && r.data.k; if (!key) return; ids.set(key, r.id); saved.set(key, { id: r.id, rev: r.rev, type: r.type, json: JSON.stringify(r.data) }); loaded.set(key, r.data); });
      all.deleted.forEach((r) => gone.add(r.id));
       
      let marker = false; for (let n = 0; n < SLOTS && !marker; n++) marker = loaded.has(slotKey('migrated', n));
      let old = null;
      if (!marker) {
        old = readOld();
        if (!old) migrate = 'none';
        else {
          migrate = 'pending';
           
          for (const [key, data] of old) { if (SINGLE.includes(kindOf(key))) continue; const id = await hid(key); if (!loaded.has(key) && !gone.has(id) && !errIds.has(id)) { loaded.set(key, data); fromOld.add(key); } }
        }
      }
      await singles(errIds, old);
       
      const touched = new Set();
      for (const kind of SYNC_ONE) {
        const pk = PRE + kind; if (!loaded.has(pk)) continue;
        const pre = loaded.get(pk), real = loaded.get(slot[kind]); loaded.delete(pk); touched.add(kind);
        if (!real) { loaded.set(slot[kind], { k: slot[kind], v: pre.v, t: pre.t }); continue; }
        const m = kind === 'settings' ? { v: (pre.t || 0) >= (real.t || 0) ? pre.v : real.v } : mergeVal(kind, pre.v, real.v);
        loaded.set(slot[kind], { k: slot[kind], v: m.v, t: Math.max(pre.t || 0, real.t || 0) });
        if (m.alt) loaded.set('draft:d:' + ALT, { k: 'draft:d:' + ALT, v: [loaded.has('draft:d:' + ALT) ? loaded.get('draft:d:' + ALT).v : '', m.alt].filter(Boolean).join('\n\n') });
      }
      if (gated()) SYNC_ONE.forEach((k) => { if (!touched.has(k)) defaults.add(k); });
      const fresh = all.errors.filter((e) => !brokenIds.has(e.id)); fresh.forEach((e) => brokenIds.add(e.id));
      const stale = orphanCheck(Date.now());
      if (failed) return;
      clearTimeout(timer);
      try { await runScripts(); } catch { fail(MSG.offline); return; }
      if (failed) return;
      defaults.forEach((k) => { bootJson[k] = singleJson(k); });
      ready = true;
      document.documentElement.classList.remove('vw');
      document.dispatchEvent(new Event('vault:ready'));
      if (fresh.length) say(MSG.broken);
       
      const sameLink = (c) => { if (c) VaultStore.showPhrase().then((mine) => { if (mine !== c) say(MSG.otherLink); }, () => {}); };
      sameLink(link);
      if (typeof VaultLink !== 'undefined') VaultLink.onCode(sameLink);
      VaultFiles.watch(); listen();
      if (navigator.locks) navigator.locks.request(TAB, () => new Promise(() => {})).catch(() => {});
      persist().then(() => stale.length && !syncOn() && withLock((locked) => locked && dropUnused(stale, true))).then(finishMigration);
      if (typeof VaultSync !== 'undefined') { VaultSync.onFull(() => persist()); VaultSync.hooks({ refs: syncRefs, afterPull: syncClean }); VaultSync.start(); }
       
      if (typeof VaultGate !== 'undefined') VaultGate.after({
        getName: () => U().name || '',
        setName: (n) => { U().name = n; return persist(); },
        userRecords,
        settle: () => { resyncSoon(); return chain; },  
        done: () => { if (typeof showView === 'function') showView('home'); },
      }, first);  
    } catch { clearTimeout(timer); fail(); }
  }

   
  async function reset() { await idle(); resetting = true; stopped = true; try { await VaultStore.wipe({ force: true }); return true; } catch { stopped = false; return false;   } finally { resetting = false; } }
   
  const draftCount = () => { const full = (v) => v != null && String(v).trim() !== ''; return Object.values((U().demo && U().demo.drafts) || {}).filter(full).length + [...drafts.values()].filter(full).length; };

   
  function absorb(kind, v) {
    if (!SYNC_ONE.includes(kind) || v == null) return false;
    const before = singleJson(kind), m = mergeVal(kind, clone(singleVal(kind)), clone(v));
    applyTo(U(), DB.notifs, kind, m.v); if (m.alt) setAlt(U().demo, m.alt);
    return singleJson(kind) !== before || !!m.alt;
  }
  return { MSG, start, fill, persist, absorb, mediaIn, onFail, idle, reset, drafts: draftCount, DRAFTS, isReady: () => ready, setSay: (f) => { say0 = f; },
    current, saving: () => pend ? pend.p : last, busy: () => busy > 0, keys: () => [...saved.keys()], saved: (key) => saved.has(key) ? JSON.parse(saved.get(key).json).v : undefined, migration: () => migrate, broken: () => broken, mergeProg,
    sync: () => ({ busy, pulling, waiting: waiting.size, drawing: !!drawT, pending: pullIds.size + (pullT ? 1 : 0) }), mute: (m) => { muted = !!m; }, resync: () => { resyncSoon(); return chain; },
    holdRefs: (f) => { held = f; }, files: () => [...files.keys()], orphans: () => ({ ...orphans }), clashes: () => clashes.size };
})();


const VaultFiles = (() => {
  const PH = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  const urls = new Map(), loading = new Map(), targets = new WeakMap();
  const parse = (ref) => { const m = /^vf:([0-9a-f]{32}):([a-z]+\/[a-z0-9.+-]+)$/.exec(ref || ''); return m && { id: m[1], mime: m[2] }; };
  async function bytes(ref) {
    const f = parse(ref); if (!f) throw new Error('ссылка');
    let r; try { r = await VaultStore.read(f.id); }
    catch (e) { if (!(e && e.code === 'missing' && typeof VaultSync !== 'undefined' && VaultSync.on())) throw e; await VaultSync.need(f.id); r = await VaultStore.read(f.id); }  
    return { data: r.data, mime: f.mime };
  }
  function blob(ref) {
    if (urls.has(ref)) return Promise.resolve(urls.get(ref));
    if (!loading.has(ref)) loading.set(ref, bytes(ref).then(({ data, mime }) => { const u = URL.createObjectURL(new Blob([data], { type: mime })); urls.set(ref, u); return u; }).finally(() => loading.delete(ref)));
    return loading.get(ref);
  }
  const url = (ref, whole) => (!whole && urls.has(ref) ? urls.get(ref) : PH + '#vf:' + ref);
  const label = (t) => Object.assign(document.createElement('span'), { className: 'vid-miss', textContent: t });
  function miss(el) {
    if (el.tagName === 'IMG') { el.replaceWith(label('Фото не открылось')); return; }
    const box = el.closest('.vmsg'); if (box) { box.replaceWith(label('Запись не открылась')); return; }
    el.hidden = true; el.removeAttribute('src'); if (!(el.nextElementSibling && el.nextElementSibling.dataset.vfMiss)) { const l = label('Запись не открылась'); l.dataset.vfMiss = '1'; el.after(l); }
  }
  const refOf = (el) => { const s = el.getAttribute('src'); if (s && s.includes('#vf:')) return s.split('#vf:')[1];
    const k = el.dataset && el.dataset.vk, raw = k && typeof VSRC !== 'undefined' && VSRC.get(k); return typeof raw === 'string' && raw.startsWith('vf:') && !s ? raw : null; };
  function show(el) {
    const ref = refOf(el); if (!ref) return;
    blob(ref).then((u) => { if (refOf(el) !== ref) return; el.src = u; const l = el.nextElementSibling; if (l && l.dataset.vfMiss) { l.remove(); el.hidden = false; } }, () => { if (el.isConnected) miss(el); });
  }
  let io = null, t = 0, sw = 0;
  function scan() {
    t = 0;
    document.querySelectorAll('[src*="#vf:"], audio[data-vk]:not([src])').forEach((el) => {
      const ref = refOf(el); if (!ref || el._vf === ref) return; el._vf = ref;
      const tg = el.tagName === 'AUDIO' ? (el.closest('.vmsg') || el.parentElement || el) : el;
      if (!targets.has(tg)) targets.set(tg, new Set()); targets.get(tg).add(el); io.observe(tg);
    });
    if (!sw) sw = setTimeout(sweep, 1000);
  }
  function sweep() {  
    sw = 0; const used = new Set([...document.querySelectorAll('[src^="blob:"]')].map((e) => e.getAttribute('src')));
    urls.forEach((u, ref) => { if (!used.has(u)) { URL.revokeObjectURL(u); urls.delete(ref); } });
  }
  function watch() {
    io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target); const set = targets.get(e.target); targets.delete(e.target); if (set) set.forEach((el) => { el._vf = null; if (el.isConnected) show(el); }); }), { rootMargin: '300px' });
    new MutationObserver(() => { if (!t) t = setTimeout(scan, 0); }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
    scan();
  }
   
  async function embed(h) {
    const refs = [...new Set([...h.matchAll(/#vf:(vf:[0-9a-f]{32}:[a-z]+\/[a-z0-9.+-]+)/g)].map((m) => m[1]))];
    for (const ref of refs) {
      let d = PH; try { const { data, mime } = await bytes(ref); let bin = ''; for (let i = 0; i < data.length; i += 0x8000) bin += String.fromCharCode.apply(null, data.subarray(i, i + 0x8000)); d = `data:${mime};base64,${btoa(bin)}`; } catch {   }
      h = h.split(PH + '#vf:' + ref).join(d);
    }
    return h;
  }
  return { url, blob, miss, watch, embed, bytes, open: () => urls.size };
})();
const DRAFTS = VaultBoot.DRAFTS;
VaultBoot.start();
