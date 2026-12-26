const VaultLink = (() => {
  const P = '#k=', A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let raw = null, on = null;
  const grab = () => { try { const h = location.hash; if (!h.startsWith(P)) return false; raw = h.slice(P.length); history.replaceState(history.state, '', location.pathname + location.search); return true; } catch { raw = null; return false; } };
  grab();
   
  addEventListener('hashchange', () => { if (grab() && on) on(take()); });
  function encode(phrase) {
    const ws = String(phrase).split(' '); if (ws.length !== 12) throw new Error('phrase');
    let bits = ''; for (const w of ws) { const n = D_WORDS.indexOf(w); if (n < 0) throw new Error('word'); bits += n.toString(2).padStart(11, '0'); }
    let out = ''; for (let i = 0; i < 132; i += 6) out += A[parseInt(bits.slice(i, i + 6), 2)];
    return out;
  }
  function decode(s) {
    if (!/^[A-Za-z0-9_-]{22}$/.test(s)) return null;
    let bits = ''; for (const c of s) bits += A.indexOf(c).toString(2).padStart(6, '0');
    const ws = []; for (let i = 0; i < 132; i += 11) ws.push(D_WORDS[parseInt(bits.slice(i, i + 11), 2)]);
    return ws.every(Boolean) ? ws.join(' ') : null;
  }
   
  const url = (phrase) => location.origin + location.pathname + P + encode(phrase);
   
  function take() { if (raw === null) return null; const r = raw; raw = null; try { return decode(r) || ''; } catch { return ''; } }
   
  const onCode = (fn) => { on = fn; };
  return Object.freeze({ url, take, onCode });
})();
