const VaultGate = (() => {
  const T = {
    hello: 'Добро пожаловать в Del’ Sol’ Tarot', first: 'Я здесь впервые', have: 'У меня уже есть фраза',
    nameH: 'Как вас называть?', name: 'Имя', nameHint: 'Любое имя, можно придумать. Оно нужно только вам и хранится в ваших записях.',
    nameErr: 'Введите имя. Можно придумать любое.',
    phraseH: 'Ваша личная фраза',
    phraseText: 'Это ключ к вашим записям на любом устройстве. Сохраните фразу в двух местах, например в менеджере паролей и на бумаге. Никому её не отправляйте, даже нам.',
    lose: 'Если вы потеряете фразу и доступ ко всем своим устройствам, восстановить записи не сможем даже мы.',
    share: 'Сохранить', download: 'Скачать', copy: 'Скопировать', copied: 'Скопировано', saved: 'Фраза сохранена',
    checkH: 'Проверим, что фраза у вас', ask: (n) => `Какое слово под номером ${n}?`, miss: 'Не совпало. Посмотрите фразу ещё раз.',
    next: 'Дальше', back: 'Назад', phrase: 'Фраза', show: 'Показать', hide: 'Скрыть', open: 'Открыть записи', opening: 'Открываем ваши записи…',
    count: (n) => `Нужно 12 слов, сейчас введено ${n}.`, bad: (n) => `Проверьте слово №${n}: такого нет в списке.`,
    sum: 'Фраза не сходится. Проверьте порядок слов.', notFound: 'Записи с такой фразой не нашли. Проверьте слова.',
    offline: 'Нет интернета. Чтобы открыть записи на новом устройстве, нужна связь.',
    failed: 'Страница не загрузилась. Проверьте интернет и обновите страницу.', server: 'Сервер не отвечает. Попробуйте через несколько минут.',
    erased: 'Все ваши записи удалены.', gone: 'Эти записи были удалены.', goneCopy: 'Скачать копию', goneNew: 'Начать заново',
    card: { title: 'Del’ Sol’ Tarot', sub: 'Моя личная фраза', foot: 'Никому не отправляйте эту фразу.' }, file: 'del-sol-tarot.png',
  };
  const FLAG = 'delsol-gate';  
  const syncOn = () => typeof VaultSync !== 'undefined' && VaultSync.on();
  const norm = (w) => String(w || '').toLowerCase().replace(/ё/g, 'е').trim();
  const clean = (v) => String(v || '').replace(/[^\p{L}]+/gu, ' ').trim();  
  let hostWait = null, watcher = null;  
  let box = null, host = null, phrase = '', pick = [], done = null, myName = '', made = false, lastAsk = -1;  

   
  function mount() {
    if (box) return box;
    box = document.createElement('div'); box.id = 'vaultGate';
    const logo = document.querySelector('.logo svg');
    box.innerHTML = `<div class="vg-in"><div class="vg-logo" aria-hidden="true"></div><div class="vg-body"></div></div>`;
    if (logo) box.querySelector('.vg-logo').appendChild(logo.cloneNode(true));
    document.body.appendChild(box);
    document.documentElement.classList.add('vgate');
    const lock = () => [...document.body.children].forEach((el) => { if (el !== box && !el.inert) el.inert = true; });
    lock(); watcher = new MutationObserver(lock); watcher.observe(document.body, { childList: true });
    return box;
  }
  function unmount() {
    if (!box) return;
    document.documentElement.classList.remove('vgate');
    if (watcher) { watcher.disconnect(); watcher = null; }
    [...document.body.children].forEach((el) => { el.inert = false; });
    box.remove(); box = null; phrase = ''; pick = [];
  }
  const body = () => mount().querySelector('.vg-body');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const $g = (id) => document.getElementById(id);
  function show(html, focus) {
    body().innerHTML = html;
    box.scrollTop = 0; window.scrollTo(0, 0);
    const f = focus && $g(focus); if (f) f.focus({ preventScroll: true });
  }
  const say = (id, text) => { const e = $g(id); if (!e) return; e.textContent = text || ''; e.hidden = !text; };

   
  function welcome(erased) {
    show(`${erased ? `<p class="vg-note" id="vgErased" role="status">${esc(T.erased)}</p>` : ''}<h1 class="vg-h" id="vgHello" tabindex="-1">${esc(T.hello)}</h1>
      <div class="vg-row vg-col"><button type="button" class="btn" id="vgFirst">${esc(T.first)}</button>${syncOn() ? `<button type="button" class="btn ghost" id="vgHave">${esc(T.have)}</button>` : ''}</div>`, 'vgHello');
    $g('vgFirst').onclick = () => steps({ name: '' });
    if ($g('vgHave')) $g('vgHave').onclick = () => enter();
  }

   
  async function canReplace() {
    if (!syncOn()) return false;
    if (!host) return !made;  
    try { if (VaultStore.confirmed() !== false) return false; if ((await VaultStore.syncState()).created) return false; return host.userRecords() === 0; } catch { return false; }
  }
   
   
  async function steps({ name, at = 1, miss = false }) {
    const link = (await canReplace()) ? `<p class="vg-alt"><button type="button" class="link" data-have>${esc(T.have)}</button></p>` : '';
    show(`<form id="vgNew" class="vg-form" novalidate autocomplete="on" aria-labelledby="vgH1">
      <section data-step="1" hidden>
        <h2 class="vg-h" id="vgH1" tabindex="-1">${esc(T.nameH)}</h2>
        <div class="fld vg-fld"><label for="vgName">${esc(T.name)}</label><input id="vgName" name="username" autocomplete="username" autocapitalize="words" spellcheck="false" maxlength="60" aria-describedby="vgNameHint vgNameErr" value="${esc(name || '')}"></div>
        <p class="vg-hint" id="vgNameHint">${esc(T.nameHint)}</p>
        <p class="vg-err" id="vgNameErr" role="alert" hidden></p>
        <div class="vg-row"><button type="submit" class="btn" id="vgNext">${esc(T.next)}</button></div>
      </section>
      <section data-step="2" hidden>
        <h2 class="vg-h" id="vgH2" tabindex="-1">${esc(T.phraseH)}</h2>
        <p class="vg-err" id="vgMiss" role="alert" tabindex="-1" hidden></p>
        <ol class="vg-words" id="vgWords" aria-label="${esc(T.phraseH)}"></ol>
        <p class="vg-text">${esc(T.phraseText)}</p>
        <p class="vg-warn" id="vgLose">${esc(T.lose)}</p>
        <div class="vg-cred">
          <div class="fld vg-fld"><label for="vgUser2">${esc(T.name)}</label><input id="vgUser2" name="username" autocomplete="username" readonly disabled></div>
          <div class="fld vg-fld"><label for="vgSecret">${esc(T.phrase)}</label><div class="vg-pw"><input id="vgSecret" name="password" type="password" data-pw="gate" autocomplete="new-password" autocapitalize="none" spellcheck="false" readonly disabled>
            <button type="button" class="vg-eye" id="vgEye2" aria-controls="vgSecret" aria-pressed="false">${esc(T.show)}</button></div></div>
        </div>
        <div class="vg-row vg-tools">${navigator.share ? `<button type="button" class="btn ghost" id="vgShare">${esc(T.share)}</button>` : ''}<button type="button" class="btn ghost" id="vgDown">${esc(T.download)}</button><button type="button" class="btn ghost" id="vgCopy">${esc(T.copy)}</button></div>
        <div class="vg-row"><button type="submit" class="btn" id="vgSaved">${esc(T.saved)}</button><button type="button" class="btn ghost" data-back="1">${esc(T.back)}</button></div>
      </section>
      ${link}
    </form>`);
    const form = $g('vgNew'); let step = 1;
    const go = async (n) => {
      if (n === 2 && !phrase) { phrase = await VaultStore.showPhrase(); }
       
      $g('vgName').disabled = n !== 1; $g('vgUser2').disabled = n !== 2; $g('vgSecret').disabled = n !== 2;
      if (n === 2) {
        $g('vgWords').innerHTML = phrase.split(' ').map((w, i) => `<li><span class="vg-n">${i + 1}</span><span class="vg-w">${esc(w)}</span></li>`).join('');
        $g('vgUser2').value = myName; $g('vgSecret').value = phrase;
      }
      step = n; form.setAttribute('aria-labelledby', 'vgH' + n);
      form.querySelectorAll('[data-step]').forEach((x) => { x.hidden = +x.dataset.step !== n; });
      box.scrollTop = 0; window.scrollTo(0, 0);
      (n === 1 ? $g('vgName') : $g('vgH2')).focus({ preventScroll: true });
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (step === 1) {
        const v = $g('vgName').value.trim();
        if (!v) { say('vgNameErr', T.nameErr); $g('vgName').setAttribute('aria-invalid', 'true'); $g('vgName').focus(); return; }
        say('vgNameErr', ''); $g('vgName').removeAttribute('aria-invalid'); $g('vgName').value = v;
        $g('vgNext').disabled = true;
        myName = v;
        try {
          if (!host) { if (!made) { const w = new Promise((ok) => { hostWait = ok; }); await VaultStore.create(); made = true; done && done({ created: true, name: v }); await w; } }  
          else await host.setName(v);
        }
        finally { $g('vgNext').disabled = false; }
        return go(2);
      }
      if (step === 2) check();  
    });
    const eye = $g('vgEye2'), sec = $g('vgSecret');
    eye.onclick = () => { const on = sec.type === 'password'; sec.type = on ? 'text' : 'password'; eye.textContent = on ? T.hide : T.show; eye.setAttribute('aria-pressed', String(on)); };
    form.querySelectorAll('[data-back]').forEach((b) => { b.onclick = () => go(+b.dataset.back); });
    $g('vgCopy').onclick = async () => { try { await navigator.clipboard.writeText(phrase); const b = $g('vgCopy'); b.textContent = T.copied; setTimeout(() => { if ($g('vgCopy')) $g('vgCopy').textContent = T.copy; }, 2500); } catch {   } };
    $g('vgDown').onclick = async () => { const blob = await cardPng(); const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = T.file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
    if ($g('vgShare')) $g('vgShare').onclick = async () => {
      try { const f = new File([await cardPng()], T.file, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: T.card.title }); else await navigator.share({ title: T.card.title, text: phrase }); }
      catch {   }
    };
    form.querySelectorAll('[data-have]').forEach((b) => { b.onclick = () => replace(); });
    if (!myName) myName = name || '';
    await go(at);
    if (miss) { say('vgMiss', T.miss); $g('vgMiss').focus(); }
  }
   
   
  const rnd = (n) => Math.floor(crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32 * n);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function choices(ws, right) {
    const own = new Set(ws), out = new Set();
    while (out.size < 5) { const w = D_WORDS[rnd(D_WORDS.length)]; if (!own.has(w)) out.add(w); }
    return shuffle([right, ...out]);
  }
  async function check() {
    const link = (await canReplace()) ? `<p class="vg-alt"><button type="button" class="link" data-have>${esc(T.have)}</button></p>` : '';
    let a; do { a = rnd(12); } while (a === lastAsk);  
    lastAsk = a; pick = [a];
    const ws = phrase.split(' ');
    const ask = (q) => {
      const n = pick[q], opts = choices(ws, ws[n]);
      show(`<div id="vgChk" class="vg-form">
        <h2 class="vg-h" id="vgH3" tabindex="-1">${esc(T.checkH)}</h2>
        <p class="vg-q" id="vgQ">${esc(T.ask(n + 1))}</p>
        <div class="vg-opts" id="vgOpts" role="radiogroup" aria-labelledby="vgQ">${opts.map((w, i) => `<button type="button" role="radio" class="vg-opt" aria-checked="false" tabindex="${i ? -1 : 0}" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>
        <div class="vg-row"><button type="button" class="btn ghost" id="vgBack3">${esc(T.back)}</button></div>
        ${link}
      </div>`);
      const list = [...$g('vgOpts').querySelectorAll('.vg-opt')];
      const move = (i) => { list.forEach((x, j) => { x.tabIndex = j === i ? 0 : -1; x.setAttribute('aria-checked', String(j === i)); }); list[i].focus(); };
      $g('vgOpts').addEventListener('keydown', (e) => {
        const i = list.indexOf(document.activeElement); if (i < 0) return;
        const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); move((i + k + list.length) % list.length); }
        else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); move(e.key === 'Home' ? 0 : list.length - 1); }
      });
       
      list.forEach((x) => { x.onclick = () => answer(q, x.dataset.w); });
      $g('vgBack3').onclick = () => steps({ name: myName, at: 2 });
      $g('vgChk').querySelectorAll('[data-have]').forEach((x) => { x.onclick = () => replace(); });
      list[0].focus({ preventScroll: true });
    };
    const answer = async (q, w) => {
      if (w !== ws[pick[q]]) return steps({ name: myName, at: 2, miss: true });
      await VaultStore.confirm();
      remember(myName, phrase);
      finish();
    };
    ask(0);
  }
   
  function remember(id, password) {
    try { if (typeof PasswordCredential === 'function' && navigator.credentials && navigator.credentials.store && id) navigator.credentials.store(new PasswordCredential({ id, password, name: id })).catch(() => {}); }
    catch {   }
  }
   
  async function replace() {
    if (!host) { if (!made) enter(); return; }
    if (!(await canReplace())) return;
    try { demoSession.setItem(FLAG, 'phrase'); } catch {   }
    try { await VaultStore.wipe({ force: true }); } catch { try { demoSession.removeItem(FLAG); } catch {   } return; }
    location.reload();
  }
  function finish() {
    unmount();
    if (host) host.done(); else if (done) done({});
  }

   
  function enter(given) {
    show(`<form id="vgOld" class="vg-form" novalidate autocomplete="on" aria-labelledby="vgOldH">
      <h2 class="vg-h" id="vgOldH" tabindex="-1">${esc(T.have)}</h2>
      <div class="fld vg-fld"><label for="vgUser">${esc(T.name)}</label><input id="vgUser" name="username" autocomplete="username" autocapitalize="words" spellcheck="false" maxlength="60"></div>
      <div class="fld vg-fld"><label for="vgPhrase">${esc(T.phrase)}</label>
        <div class="vg-pw"><input id="vgPhrase" name="password" type="password" data-pw="gate" autocomplete="current-password" autocapitalize="none" spellcheck="false"
          role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="vgSug" aria-describedby="vgOldErr">
        <button type="button" class="vg-eye" id="vgEye" aria-controls="vgPhrase" aria-pressed="false">${esc(T.show)}</button></div>
        <ul class="vg-sug" id="vgSug" role="listbox" aria-label="${esc(T.phrase)}" hidden></ul></div>
      <p class="vg-err" id="vgOldErr" role="alert" hidden></p>
      <p class="vg-wait" id="vgWait" role="status"></p>
      <div class="vg-row"><button type="submit" class="btn" id="vgOpen">${esc(T.open)}</button><button type="button" class="btn ghost" id="vgBack">${esc(T.back)}</button></div>
    </form>`, 'vgPhrase');
    const inp = $g('vgPhrase'), sug = $g('vgSug'); let act = -1, opts = [];
    if (given) { inp.value = given; $g('vgOpen').focus({ preventScroll: true }); }
    $g('vgEye').onclick = () => { const on = inp.type === 'password'; inp.type = on ? 'text' : 'password'; $g('vgEye').textContent = on ? T.hide : T.show; $g('vgEye').setAttribute('aria-pressed', String(on)); inp.focus(); };
    $g('vgBack').onclick = () => welcome();
     
    const token = () => { const v = inp.value, c = inp.selectionStart ?? v.length; const a = v.slice(0, c).search(/[^\s,.;]*$/), b = c + (v.slice(c).match(/^[^\s,.;]*/) || [''])[0].length; return { a, b, w: norm(v.slice(a, b)) }; };
    const close = () => { sug.hidden = true; sug.innerHTML = ''; opts = []; act = -1; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
    const paint = () => { sug.querySelectorAll('[role=option]').forEach((o, i) => { o.setAttribute('aria-selected', String(i === act)); }); if (act > -1) inp.setAttribute('aria-activedescendant', 'vgS' + act); else inp.removeAttribute('aria-activedescendant'); };
    const fill = () => {
      const t = token(); if (!t.w) return close();
      opts = D_WORDS.filter((w) => w.startsWith(t.w) && w !== t.w).slice(0, 6);
      if (!opts.length) return close();
      act = -1; sug.innerHTML = opts.map((w, i) => `<li role="option" id="vgS${i}" aria-selected="false">${esc(w)}</li>`).join(''); sug.hidden = false; inp.setAttribute('aria-expanded', 'true');
    };
    const take = (i) => { const t = token(), v = inp.value, tail = v.slice(t.b).replace(/^\s*/, ''); inp.value = v.slice(0, t.a) + opts[i] + ' ' + tail; const c = t.a + opts[i].length + 1; inp.setSelectionRange(c, c); close(); say('vgOldErr', ''); };
     
    inp.addEventListener('paste', (e) => {
      const t = e.clipboardData && e.clipboardData.getData('text'); if (t == null) return;
      e.preventDefault();
      const v = inp.value, a = inp.selectionStart ?? v.length, b = inp.selectionEnd ?? v.length;
      inp.value = clean(v.slice(0, a) + ' ' + t + ' ' + v.slice(b)); inp.setSelectionRange(inp.value.length, inp.value.length);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
    inp.addEventListener('input', () => {
      const v = inp.value;
      if (/[^\p{L} ]|^ | {2}/u.test(v)) { const end = (inp.selectionStart ?? v.length) === v.length, c = clean(v) + (/\s$/.test(v) && /\p{L}/u.test(v) ? ' ' : ''); inp.value = c; if (end) inp.setSelectionRange(c.length, c.length); }
      say('vgOldErr', ''); inp.removeAttribute('aria-invalid'); fill();
    });
    inp.addEventListener('keydown', (e) => {
      if (sug.hidden) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); act = (act + 1) % opts.length; paint(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); act = (act - 1 + opts.length) % opts.length; paint(); }
      else if ((e.key === 'Enter' || e.key === 'Tab') && act > -1) { e.preventDefault(); take(act); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
    });
    inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp) close(); }, 150));
    sug.addEventListener('mousedown', (e) => { const o = e.target.closest('[role=option]'); if (!o) return; e.preventDefault(); take(+o.id.slice(3)); inp.focus(); });
    $g('vgOld').addEventListener('submit', async (e) => {
      e.preventDefault(); close();
      inp.value = clean(inp.value);  
      const err = (t) => { say('vgOldErr', t); $g('vgWait').textContent = ''; inp.setAttribute('aria-invalid', 'true'); $g('vgOpen').disabled = false; inp.focus(); };
      try { await VaultCrypto.fromPhrase(inp.value); }
      catch (x) { return err(x.code === 'count' ? T.count(x.count) : x.code === 'word' ? T.bad(x.position) : T.sum); }
      $g('vgOpen').disabled = true; $g('vgWait').textContent = T.opening;
      const r = await VaultSync.probe(inp.value);
      if (r === 'not_found') return err(T.notFound);
      if (r === 'offline') return err(T.offline);
      if (r !== 'ok') return err(T.server);
      try { await VaultStore.openWithPhrase(inp.value); } catch { return err(T.failed); }
      opening(); if (done) done({ phrase: true });
    });
  }
   
  function opening(msg) {
    show(`<p class="vg-wait vg-big" id="vgOpening" role="status" tabindex="-1">${esc(T.opening)}</p><p class="vg-err" id="vgOpenErr" role="alert" hidden></p>
      <div class="vg-row" id="vgRetryRow" hidden><button type="button" class="btn" id="vgRetry">${esc(T.open)}</button></div>`, 'vgOpening');
    if (msg) fail(msg);
    $g('vgRetry').onclick = () => { say('vgOpenErr', ''); $g('vgRetryRow').hidden = true; $g('vgOpening').hidden = false; VaultSync.now(); };
  }
  function fail(msg) { if (!$g('vgOpenErr')) return; $g('vgOpening').hidden = true; say('vgOpenErr', msg); $g('vgRetryRow').hidden = false; $g('vgRetry').focus(); }

   
  async function cardPng() {
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const css = getComputedStyle(document.documentElement), v = (n, d) => (css.getPropertyValue(n) || '').trim() || d;
    const serif = v('--tp-serif', 'Georgia,serif'), sans = v('--tp-sans', 'system-ui,sans-serif');
    try { await document.fonts.load(`500 60px ${serif}`); await document.fonts.load(`400 40px ${sans}`); } catch {   }
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, v('--tp-bar1', '#7b2f3c')); bg.addColorStop(1, v('--tp-bar2', '#5b1f2d'));
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const gold = v('--tp-gold2', '#c9a050'), parch = v('--tp-parch', '#fdf3e6'), ink = v('--tp-ink', '#3a1428');
    g.strokeStyle = gold; g.lineWidth = 3; g.strokeRect(40, 40, W - 80, H - 80);
    const pg = g.createLinearGradient(0, 300, 0, 1150); pg.addColorStop(0, parch); pg.addColorStop(1, v('--tp-parch2', '#f6dfc4'));
    g.fillStyle = pg; const r = 28, x0 = 90, y0 = 330, w = W - 180, h = 760; g.beginPath(); g.roundRect ? g.roundRect(x0, y0, w, h, r) : g.rect(x0, y0, w, h); g.fill();
    g.textAlign = 'center'; g.fillStyle = gold; g.font = `500 64px ${serif}`; g.fillText(T.card.title, W / 2, 150);
    g.fillStyle = parch; g.font = `400 40px ${sans}`; g.fillText(T.card.sub, W / 2, 215);
    const name = myName || (host ? host.getName() : ''); if (name) { g.font = `italic 500 46px ${serif}`; g.fillStyle = gold; g.fillText(name, W / 2, 285); }
    const ws = phrase.split(' '); g.textAlign = 'left';
    ws.forEach((wd, i) => { const col = i < 6 ? 0 : 1, row = i % 6, x = x0 + 70 + col * (w / 2), y = y0 + 110 + row * 112;
      g.fillStyle = gold; g.font = `500 34px ${sans}`; g.fillText(String(i + 1).padStart(2, ' '), x, y);
      g.fillStyle = ink; g.font = `500 50px ${serif}`; g.fillText(wd, x + 64, y); });
    g.textAlign = 'center'; g.fillStyle = parch; g.font = `400 34px ${sans}`;
    g.fillText(new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }), W / 2, 1170);
    g.fillStyle = gold; g.font = `500 38px ${sans}`; g.fillText(T.card.foot, W / 2, 1250);
    return new Promise((ok) => c.toBlob(ok, 'image/png'));
  }

   
   
  function start(link) {
    return new Promise((ok) => {
      done = (r) => { done = null; ok(r); };
      mount();
      let flag = null; try { flag = demoSession.getItem(FLAG); demoSession.removeItem(FLAG); } catch { flag = null; }
       
      if (link && syncOn()) { VaultCrypto.fromPhrase(link).then(() => enter(link), () => welcome()); return; }
      if (flag === 'phrase' && syncOn()) enter(); else welcome(flag === 'erased');
    });
  }
   
  function link(c) {
    if (host || made || !box || !syncOn()) return;
    if (!c) { welcome(); return; }
    VaultCrypto.fromPhrase(c).then(() => enter(c), () => welcome());
  }
   
  function after(h, first) {
    host = h;
    if (first && first.created) { Promise.resolve(host.setName(first.name)).catch(() => {}).then(() => { if (hostWait) { hostWait(); hostWait = null; } }); return true; }  
    if (first && first.phrase || (syncOn() && VaultSync.gated())) {
      mount(); if (!$g('vgOpening')) opening();
       
      const off = VaultSync.onFull(() => { off(); document.removeEventListener('vault:sync', watch); Promise.resolve(host.settle ? host.settle() : null).catch(() => {}).then(() => { unmount(); host.done(); }); });
      const watch = (e) => { const d = e.detail || {}; if (d.status === 'offline') fail(T.offline); else if (d.status === 'error') fail(d.code === 'not_found' ? T.notFound : T.server); };
      document.addEventListener('vault:sync', watch);
      return true;
    }
    if (VaultStore.confirmed() !== true) { mount(); myName = host.getName(); steps({ name: myName }); return true; }
    return false;
  }
  

  function gone(h) {
    mount();
    show(`<h1 class="vg-h" id="vgGone" tabindex="-1">${esc(T.gone)}</h1>
      <div class="vg-row vg-col"><button type="button" class="btn" id="vgGoneCopy">${esc(T.goneCopy)}</button><button type="button" class="btn ghost" id="vgGoneNew">${esc(T.goneNew)}</button></div>`, 'vgGone');
    $g('vgGoneCopy').onclick = (e) => h.copy(e.currentTarget);
    $g('vgGoneNew').onclick = (e) => { e.currentTarget.disabled = true; h.restart(); };
  }
   
  const flag = (v) => { try { demoSession.setItem(FLAG, v); } catch {   } };
  return Object.freeze({ start, after, gone, flag, link, T });
})();
