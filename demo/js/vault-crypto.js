const VaultCrypto = (() => {
  const VERSION = 1;                
  const ENT = 16;                   
  const WORDS = 12;                 
  const IV = 12;                    
  const SALT = 'delsol-vault';
  const LABEL = { id: 'delsol/v1/vault-id', key: 'delsol/v1/enc-key', write: 'delsol/v1/write-secret' };
  const enc = new TextEncoder(), dec = new TextDecoder('utf-8', { fatal: true });
  const subtle = () => { if (!globalThis.crypto || !crypto.subtle) throw new VaultError('crypto', 'Шифрование недоступно: нужен защищённый адрес (https)'); return crypto.subtle; };

  class VaultError extends Error {
    constructor(code, message, extra) { super(message); this.name = 'VaultError'; this.code = code; Object.assign(this, extra); }
  }

  let index = null;  
  const list = () => {
    if (typeof D_WORDS === 'undefined' || D_WORDS.length !== 2048) throw new VaultError('words', 'Список слов не подключён');
    if (!index) { index = new Map(); D_WORDS.forEach((w, i) => index.set(w, i)); }
    return D_WORDS;
  };
  const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  const bytes = (data) => {
    if (typeof data === 'string') return enc.encode(data);
    if (data instanceof Uint8Array) return data;
    if (data instanceof ArrayBuffer) return new Uint8Array(data);
    if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    throw new VaultError('data', 'Шифруется только текст или двоичные данные');
  };

   
  async function check(ent) { return new Uint8Array(await subtle().digest('SHA-256', ent))[0] >> 4; }

   
  async function toPhrase(ent) {
    ent = bytes(ent); if (ent.length !== ENT) throw new VaultError('entropy', 'Нужно ровно 16 байт');
    const words = list(), cs = await check(ent);
    let bits = 0n; for (const b of ent) bits = (bits << 8n) | BigInt(b);
    bits = (bits << 4n) | BigInt(cs);
    const out = [];
    for (let i = WORDS - 1; i >= 0; i--) out.push(words[Number((bits >> BigInt(i * 11)) & 2047n)]);
    return out.join(' ');
  }

   
  async function newPhrase() { return toPhrase(crypto.getRandomValues(new Uint8Array(ENT))); }

   
  const split = (text) => String(text ?? '').toLowerCase().replace(/ё/g, 'е').split(/[\s,.;]+/u).filter(Boolean);

   
  async function fromPhrase(text) {
    list(); const w = split(text);
    if (w.length !== WORDS) throw new VaultError('count', `Нужно 12 слов, а введено ${w.length}`, { count: w.length });
    let bits = 0n;
    for (let i = 0; i < WORDS; i++) {
      const n = index.get(w[i]);
      if (n === undefined) throw new VaultError('word', `Слова №${i + 1} нет в списке`, { position: i + 1 });
      bits = (bits << 11n) | BigInt(n);
    }
    const cs = Number(bits & 15n); bits >>= 4n;
    const ent = new Uint8Array(ENT);
    for (let i = ENT - 1; i >= 0; i--) { ent[i] = Number(bits & 255n); bits >>= 8n; }
    if (await check(ent) !== cs) throw new VaultError('checksum', 'Фраза не сходится: проверьте порядок и написание слов');
    return ent;
  }

   
  async function derive(input) {
    const ent = typeof input === 'string' ? await fromPhrase(input) : bytes(input);
    if (ent.length !== ENT) throw new VaultError('entropy', 'Нужно ровно 16 байт');
    const s = subtle(), base = await s.importKey('raw', ent, 'HKDF', false, ['deriveBits', 'deriveKey']);
    const hkdf = (label) => ({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode(SALT), info: enc.encode(label) });
    const [id, write, key] = await Promise.all([
      s.deriveBits(hkdf(LABEL.id), base, 128),
      s.deriveBits(hkdf(LABEL.write), base, 256),
      s.deriveKey(hkdf(LABEL.key), base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']),
    ]);
    return { vaultId: hex(new Uint8Array(id)), writeSecret: hex(new Uint8Array(write)), key };
  }

   
  const aad = (type, id) => {
    if (typeof type !== 'string' || !type || typeof id !== 'string' || !id) throw new VaultError('record', 'Нужны тип и id записи');
    return enc.encode(JSON.stringify(['delsol-vault', VERSION, type, id]));
  };

   
  async function encrypt(key, type, id, data) {
    const iv = crypto.getRandomValues(new Uint8Array(IV));
    const ct = new Uint8Array(await subtle().encrypt({ name: 'AES-GCM', iv, additionalData: aad(type, id) }, key, bytes(data)));
    const out = new Uint8Array(1 + IV + ct.length);
    out[0] = VERSION; out.set(iv, 1); out.set(ct, 1 + IV);
    return out;
  }

   
  async function decrypt(key, type, id, blob) {
    blob = bytes(blob); const a = aad(type, id);
    if (blob.length < 1 + IV + 16) throw new VaultError('format', 'Запись повреждена: слишком короткая');
    if (blob[0] !== VERSION) throw new VaultError('version', `Неизвестная версия записи: ${blob[0]}`);
    try {
      return new Uint8Array(await subtle().decrypt({ name: 'AES-GCM', iv: blob.subarray(1, 1 + IV), additionalData: a }, key, blob.subarray(1 + IV)));
    } catch { throw new VaultError('decrypt', 'Не удалось расшифровать: другой ключ или запись повреждена'); }
  }

  async function decryptText(key, type, id, blob) {
    const b = await decrypt(key, type, id, blob);
    try { return dec.decode(b); } catch { throw new VaultError('format', 'Запись не текстовая'); }
  }

  return Object.freeze({ VERSION, VaultError, newPhrase, toPhrase, fromPhrase, split, derive, encrypt, decrypt, decryptText });
})();
