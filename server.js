// Gezi Takip — öğretmen ile öğrenciler arasında numarasız mesajlaşma ve canlı konum.
// Bağımlılık yok: sadece Node.js (18+) gerekir.  Çalıştırma:  node server.js
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');
const PUBLIC = path.join(__dirname, 'public');

// ---------- Durum ----------
let state = { tripCode: null, adminKey: null, students: {}, messages: [] };
try { state = Object.assign(state, JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))); } catch (_) {}
if (process.env.ADMIN_KEY) state.adminKey = process.env.ADMIN_KEY;
if (!state.adminKey) state.adminKey = crypto.randomBytes(5).toString('hex');

// Gezi kodu: kısa, elle yazılabilir (karışan 0/O, 1/I gibi harfler yok). Örn: K7M3P
const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const TR = { 'ç': 'C', 'Ç': 'C', 'ğ': 'G', 'Ğ': 'G', 'ı': 'I', 'İ': 'I', 'ö': 'O', 'Ö': 'O', 'ş': 'S', 'Ş': 'S', 'ü': 'U', 'Ü': 'U' };
const normCode = (c) => String(c || '').replace(/[çÇğĞıİöÖşŞüÜ]/g, ch => TR[ch]).trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
const codeFrom = (bytes) => Array.from(bytes.subarray(0, 5), b => ALPH[b % ALPH.length]).join('');
// Gezi kodu HİÇ DEĞİŞMEZ (basılı karekod/afiş hep çalışsın diye):
// TRIP_CODE ortam değişkeni varsa o, yoksa öğretmen şifresinden türetilen sabit kod.
const envCode = normCode(process.env.TRIP_CODE);
if (process.env.TRIP_CODE && !/^[A-Z0-9]{3,12}$/.test(envCode))
  console.warn(`UYARI: TRIP_CODE "${process.env.TRIP_CODE}" geçersiz (3-12 harf/rakam olmalı); şifreden türetilen kod kullanılıyor.`);
state.tripCode = /^[A-Z0-9]{3,12}$/.test(envCode) ? envCode
  : codeFrom(crypto.createHmac('sha256', state.adminKey).update('gezi-kodu').digest());

let dirty = true;
function save() {
  if (!dirty) return;
  dirty = false;
  fs.writeFile(DATA_FILE, JSON.stringify(state), () => {});
}
setInterval(save, 5000);

const MAX_MESSAGES = 2000;
const failed = new Map();   // ip -> { n, ts }  (yanlış kod denemelerini sınırlamak için)
setInterval(() => failed.clear(), 60 * 60000);
const rid = (n = 8) => crypto.randomBytes(n).toString('hex');
const eq = (a, b) => {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
const clean = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);

// ---------- SSE bağlantıları ----------
const teacherClients = new Set();          // res
const studentClients = new Map();          // id -> Set(res)

function sse(res, event, data) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}
function publicStudent(s) {
  const { secret, ...rest } = s;
  rest.online = (studentClients.get(s.id) || new Set()).size > 0;
  return rest;
}
function toTeachers(event, data) { for (const r of teacherClients) sse(r, event, data); }
function toStudent(id, event, data) { for (const r of studentClients.get(id) || []) sse(r, event, data); }
function toAllStudents(event, data) { for (const set of studentClients.values()) for (const r of set) sse(r, event, data); }

function addMessage(m) {
  m.id = rid(6);
  m.ts = Date.now();
  state.messages.push(m);
  if (state.messages.length > MAX_MESSAGES) state.messages.splice(0, state.messages.length - MAX_MESSAGES);
  dirty = true;
  toTeachers('message', m);
  if (m.from === 'teacher') {
    if (m.to === 'all') toAllStudents('message', m); else toStudent(m.to, 'message', m);
  } else {
    toStudent(m.from, 'message', m); // öğrencinin kendi ekranına geri yansıt
  }
  return m;
}
function messagesFor(id) {
  return state.messages.filter(m => m.to === 'all' || m.to === id || m.from === id);
}

setInterval(() => {   // canlı bağlantıları açık tut (proxy zaman aşımlarına karşı)
  for (const r of teacherClients) r.write(': ping\n\n');
  for (const set of studentClients.values()) for (const r of set) r.write(': ping\n\n');
}, 20000);

// ---------- Yardımcılar ----------
function json(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > 20000) { reject(new Error('too big')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}
function auth(body) {
  const s = state.students[body.id];
  return s && eq(s.secret, body.secret) ? s : null;
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
function serveFile(res, file) {
  fs.readFile(path.join(PUBLIC, file), (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Bulunamadı'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
}
function openStream(req, res) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.write('retry: 3000\n\n');
}

// ---------- Sunucu ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  try {
    // Sayfalar
    if (req.method === 'GET' && (p === '/' || p === '/index.html')) return serveFile(res, 'student.html');
    if (req.method === 'GET' && (p === '/ogretmen' || p === '/ogretmen/')) return serveFile(res, 'teacher.html');
    if (req.method === 'GET' && p === '/sw.js') return serveFile(res, 'sw.js');
    if (req.method === 'GET' && /^\/vendor\/(images\/)?[\w.-]+$/.test(p)) return serveFile(res, p.slice(1));
    if (req.method === 'GET' && p === '/health') return json(res, 200, { ok: true });
    // Kısa bağlantı: site.com/K7M3P  → öğrenci sayfası (kodu sayfa adresten okur)
    if (req.method === 'GET' && /^\/[^/.]{3,60}\/?$/.test(p)) return serveFile(res, 'student.html');

    // ----- Öğrenci API -----
    if (req.method === 'POST' && p === '/api/join') {
      const b = await readBody(req);
      const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
      const f = failed.get(ip);
      if (f && f.n >= 30 && Date.now() - f.ts < 10 * 60000) return json(res, 429, { error: 'Çok fazla yanlış deneme. 10 dakika sonra tekrar deneyin.' });
      if (!eq(normCode(b.t), state.tripCode)) {
        failed.set(ip, { n: (f && Date.now() - f.ts < 10 * 60000 ? f.n : 0) + 1, ts: Date.now() });
        return json(res, 403, { error: 'Gezi kodu yanlış. Öğretmeninize tekrar sorun.' });
      }
      const name = clean(b.name, 40);
      if (name.length < 2) return json(res, 400, { error: 'Lütfen adınızı ve soyadınızı yazın.' });
      // Aynı cihaz tekrar giriyorsa eski kaydı kullan
      let s = auth(b);
      if (!s) {
        s = { id: rid(6), secret: rid(16), name, joinedAt: Date.now() };
        state.students[s.id] = s;
      }
      s.name = name;
      s.lastSeen = Date.now();
      dirty = true;
      toTeachers('student', publicStudent(s));
      return json(res, 200, { id: s.id, secret: s.secret, name: s.name });
    }
    if (req.method === 'POST' && p === '/api/loc') {
      const b = await readBody(req);
      const s = auth(b);
      if (!s) return json(res, 401, { error: 'Oturum bulunamadı' });
      const lat = num(b.lat), lng = num(b.lng);
      if (lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        s.lat = lat; s.lng = lng; s.acc = num(b.acc); s.locTs = Date.now();
      }
      if (b.locError) s.locError = clean(b.locError, 120); else if (lat !== null) delete s.locError;
      if (num(b.battery) !== null) s.battery = Math.round(b.battery * 100);
      if (typeof b.charging === 'boolean') s.charging = b.charging;
      s.visible = b.visible !== false;
      s.lastSeen = Date.now();
      dirty = true;
      toTeachers('student', publicStudent(s));
      return json(res, 200, { ok: true });
    }
    if (req.method === 'POST' && p === '/api/msg') {
      const b = await readBody(req);
      const s = auth(b);
      if (!s) return json(res, 401, { error: 'Oturum bulunamadı' });
      const text = clean(b.text, 500);
      if (!text && !b.sos) return json(res, 400, { error: 'Boş mesaj' });
      s.lastSeen = Date.now();
      const m = addMessage({ from: s.id, to: 'teacher', name: s.name, text: text || 'YARDIM!', sos: !!b.sos,
        lat: s.lat, lng: s.lng });
      return json(res, 200, m);
    }
    if (req.method === 'POST' && p === '/api/leave') {
      const b = await readBody(req);
      const s = auth(b);
      if (s) { s.left = true; s.lastSeen = Date.now(); dirty = true; toTeachers('student', publicStudent(s)); }
      return json(res, 200, { ok: true });
    }
    if (req.method === 'GET' && p === '/api/stream') {
      const s = auth({ id: url.searchParams.get('id'), secret: url.searchParams.get('secret') });
      if (!s) return json(res, 401, { error: 'Oturum bulunamadı' });
      openStream(req, res);
      if (!studentClients.has(s.id)) studentClients.set(s.id, new Set());
      studentClients.get(s.id).add(res);
      delete s.left;
      sse(res, 'history', messagesFor(s.id));
      toTeachers('student', publicStudent(s));
      req.on('close', () => {
        const set = studentClients.get(s.id);
        if (set) set.delete(res);
        // Öğrenci silinmişse (veya gezi bitirildiyse) öğretmene tekrar gösterme
        if (state.students[s.id]) toTeachers('student', publicStudent(s));
      });
      return;
    }

    // ----- Öğretmen API -----
    if (p.startsWith('/api/admin/')) {
      const key = req.method === 'GET' ? url.searchParams.get('key') : (req.headers['x-admin-key'] || '');
      if (!eq(key, state.adminKey)) return json(res, 401, { error: 'Şifre yanlış' });

      if (req.method === 'POST' && p === '/api/admin/check') return json(res, 200, { ok: true });
      if (req.method === 'GET' && p === '/api/admin/stream') {
        openStream(req, res);
        teacherClients.add(res);
        sse(res, 'init', {
          tripCode: state.tripCode,
          students: Object.values(state.students).map(publicStudent),
          messages: state.messages,
        });
        req.on('close', () => teacherClients.delete(res));
        return;
      }
      if (req.method === 'POST' && p === '/api/admin/send') {
        const b = await readBody(req);
        const text = clean(b.text, 500);
        if (!text) return json(res, 400, { error: 'Boş mesaj' });
        const to = b.to === 'all' ? 'all' : (state.students[b.to] ? b.to : null);
        if (!to) return json(res, 400, { error: 'Öğrenci bulunamadı' });
        return json(res, 200, addMessage({ from: 'teacher', to, text }));
      }
      if (req.method === 'POST' && p === '/api/admin/remove') {
        const b = await readBody(req);
        const s = state.students[b.id];
        if (s) {
          delete state.students[b.id];
          state.messages = state.messages.filter(m => m.from !== b.id && m.to !== b.id);
          toStudent(b.id, 'removed', {});
          for (const r of studentClients.get(b.id) || []) r.end();
          studentClients.delete(b.id);
          dirty = true;
        }
        return json(res, 200, { ok: true });
      }
      if (req.method === 'POST' && p === '/api/admin/reset') {
        // Geziyi bitir: tüm öğrenci/konum/mesaj verisini sil. Gezi kodu ve karekod AYNI kalır.
        toAllStudents('removed', {});
        for (const set of studentClients.values()) for (const r of set) r.end();
        studentClients.clear();
        state.students = {};
        state.messages = [];
        dirty = true; save();
        for (const r of teacherClients) r.end();
        teacherClients.clear();
        return json(res, 200, { ok: true });
      }
    }
    res.writeHead(404); res.end('Bulunamadı');
  } catch (e) {
    json(res, 400, { error: 'Geçersiz istek' });
  }
});

server.listen(PORT, () => {
  console.log('==============================================');
  console.log(` Gezi Takip çalışıyor: http://localhost:${PORT}`);
  console.log(` Öğretmen paneli:     /ogretmen`);
  console.log(` Öğretmen şifresi:    ${state.adminKey}${process.env.ADMIN_KEY ? ' (ADMIN_KEY)' : ''}`);
  console.log(` Öğrenci bağlantısı:  http://localhost:${PORT}/${state.tripCode}`);
  console.log('==============================================');
});
process.on('SIGTERM', () => { dirty = true; save(); setTimeout(() => process.exit(0), 300); });
// Beklenmedik bir hata gezinin ortasında sunucuyu durdurmasın
process.on('uncaughtException', (e) => console.error('Hata (sunucu çalışmaya devam ediyor):', e));
