// Bilim Defterim: ders saatine göre sınıf, konu ve deftere yazılacak kazanım. Saatler Türkiye saatidir (UTC+3).
// PLAN.o: kod -> [konu, kazanım, derste anlatılacaklar]. PLAN[plan][hafta]: Fen için 4 ders saatinin kodları, ötekiler için haftanın kodları. Hafta 15 = 28 Aralık 2026.
const PLAN = /*PLAN*/;
// Kazanım metinleri, 64 KB sınırı için sıkıştırılmış: her Kiril harfi TABLO'daki bir parçanın yerini tutar. Metni elle değiştirme; kaynağı depodaki plan.json ve anlat.json.
const TABLO = /*TABLO*/.split("|");
const ac = s => s.replace(/[\u0410-\u052f]/g, c => ac(TABLO[c.charCodeAt(0) - 0x410]));
PLAN.o = JSON.parse(ac(/*METIN*/));
const DERS = { B6: ["6-B", "Fen Bilimleri", "fen6"], D6: ["6-D", "Fen Bilimleri", "fen6"], F7: ["7-F", "Fen Bilimleri", "fen7"], C8: ["8-C", "Fen Bilimleri", "fen8"], D8: ["8-D", "Fen Bilimleri", "fen8"], AH: ["8-D", "Ahlak ve Yurttaşlık II", "ahlak"], TY: ["8-C", "Temel Yaşam Becerileri I", "tyb"], RH: ["8-C", "Rehberlik", "reh"], DK: ["DYK", "DYK Fen Bilimleri", "dyk"] };
// Haftalık program: gün (1 Pazartesi) -> ders saati -> ders. 8 ve 9, DYK saatleri.
const PROG = { 1: { 2: "D6", 3: "AH", 4: "F7", 5: "F7", 6: "C8", 7: "C8" }, 2: { 1: "D6", 2: "D6", 3: "B6", 4: "B6", 5: "D8", 6: "D8", 7: "RH" }, 4: { 2: "B6", 3: "B6", 5: "AH", 6: "TY", 7: "TY" }, 5: { 1: "C8", 2: "C8", 3: "F7", 4: "F7", 5: "D6", 6: "D8", 7: "D8", 8: "DK", 9: "DK" } };
const ZIL = [510, 560, 620, 670, 720, 800, 850, 900, 945], sure = p => (p > 7 ? 45 : 40);   // başlangıç, gece yarısından dakika
const DAY = 86400000, BAS = Date.UTC(2026, 8, 14) / DAY, gun = (y, m, d) => Date.UTC(y, m - 1, d) / DAY;
const TATIL = [[gun(2027, 1, 1), gun(2027, 1, 1)], [gun(2027, 1, 25), gun(2027, 2, 5)], [gun(2027, 3, 8), gun(2027, 3, 12)], [gun(2027, 4, 23), gun(2027, 4, 23)], [gun(2027, 5, 17), gun(2027, 5, 19)]], SON = gun(2027, 6, 25);
const GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const AY = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const tatil = d => TATIL.some(([a, b]) => d >= a && d <= b), saat = m => String(Math.floor(m / 60)).padStart(2, "0") + "." + String(m % 60).padStart(2, "0");
const HAFTA = [1, 2, 4, 5].flatMap(g => Object.entries(PROG[g]).map(([p, c]) => ({ g, p: +p, c })));
const sira = l => HAFTA.filter(x => x.c === l.c).findIndex(x => x.g === l.g && x.p === l.p);   // haftadaki kaçıncı saat
const slot = (l, w) => { const plan = DERS[l.c][2], n = sira(l); if (plan === "dyk") { const h = w < 37 ? PLAN.fen8[w] : null; return h ? [...new Set(h.slice(n * 2, n * 2 + 2))].filter(k => k !== "*") : []; } const h = PLAN[plan]?.[w]; return !h ? [] : plan.startsWith("fen") ? [h[Math.min(n, 3)]] : h; };
// Tatile denk gelen saatin kazanımı, o sınıfın sonraki hafta ilk dersinde "Geçen haftadan" diye anılır
const eksik = (c, w) => { if (!DERS[c][2].startsWith("fen") || !PLAN[DERS[c][2]][w]) return []; const a = HAFTA.filter(x => x.c === c), off = x => tatil(BAS + w * 7 + x.g - 1), kal = a.filter(x => !off(x)).flatMap(x => slot(x, w)); return kal.length ? [...new Set(a.filter(off).flatMap(x => slot(x, w)))].filter(k => k !== "*" && !kal.includes(k)) : []; };
const ders = (l, w) => {
  const [sinif, ad, plan] = DERS[l.c], d = BAS + w * 7 + l.g - 1, kod = slot(l, w).filter(k => k !== "*"), bilgi = kod.map(k => PLAN.o[k]);
  const reh = plan === "reh" ? PLAN.reh[new Date(d * DAY).getUTCMonth() + 1] : null;
  const konu = w > 39 ? "Sosyal etkinlik" : reh ? "Sınıf rehberliği" : bilgi.length ? [...new Set(bilgi.map(b => b[0]))].join(", ") : plan === "dyk" ? "Kurs planındaki konu" : "Okul temelli planlama";
  const yaz = w > 39 ? "Yıl sonu etkinlik programını yaz." : reh ?? (bilgi.length ? kod.map((k, i) => (k === "Şenlik" ? "" : k + ". ") + bilgi[i][1]).join(" ") : plan === "dyk" ? "Kurs planındaki konuyu yaz." : "Zümre kararıyla belirlenen etkinliği yaz.");
  return { id: d + "-" + l.p, c: l.c, d, p: l.p, a: ZIL[l.p - 1], b: ZIL[l.p - 1] + sure(l.p), sinif, ad, konu, yaz, kod: w > 39 ? [] : kod, adim: w > 39 ? [] : reh ? PLAN.rehAdim[new Date(d * DAY).getUTCMonth() + 1] ?? [] : bilgi.flatMap(b => b[2]), ek: sira(l) === 0 ? eksik(l.c, w - 1) : [] };
};
const gunun = d => { const g = new Date(d * DAY).getUTCDay(), w = Math.floor((d - BAS) / 7); return w < 15 || d > SON || tatil(d) || !PROG[g] ? [] : HAFTA.filter(l => l.g === g).map(l => ders(l, w)); };
const simdi = now => { const t = now + 3 * 3600000, d = Math.floor(t / DAY); return { d, m: Math.floor((t - d * DAY) / 60000) }; };
const siradaki = now => { const { d, m } = simdi(now); for (let i = Math.max(d, gun(2026, 12, 28)); i <= SON; i++) { const l = gunun(i).find(x => i > d || x.b > m); if (l) return l; } return null; };

const KG = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"], tar = d => new Date(d * DAY), kisa = d => tar(d).getUTCDate() + " " + AY[tar(d).getUTCMonth()] + " " + KG[tar(d).getUTCDay()], nokta = d => String(tar(d).getUTCDate()).padStart(2, "0") + "." + String(tar(d).getUTCMonth() + 1).padStart(2, "0");
// SINAVLAR. grup -> [ad, kısa ad, açıklama, dersler]. DYK (DK) hiçbir grupta yok, sayaca girmez.
const GRUP = { T: ["Tüm sınıflar", "Tümü", "Ortak sınav", ["B6", "D6", "F7", "C8", "D8"]], S: ["Seçmeli dersler", "Seçmeli", "Ahlak, Temel Yaşam", ["AH", "TY"]], 6: ["6. sınıflar", "6. sınıf", "6-B, 6-D", ["B6", "D6"]], 7: ["7. sınıflar", "7. sınıf", "7-F", ["F7"]], 8: ["8. sınıflar", "8. sınıf", "8-C, 8-D", ["C8", "D8"]] };
const bitti = (d, p, t) => d < t.d || (d === t.d && ZIL[p - 1] + sure(p) <= t.m);
const acik = (s, t) => s.sinavlar.filter(e => !bitti(e.d, e.p, t)).sort((a, b) => a.d - b.d || a.p - b.p);
const ayniSinif = (e, c) => c !== "DK" && (e.g === "S" ? GRUP.S[3].includes(c) : GRUP[e.g][3].some(x => DERS[x][0] === DERS[c][0]));   // o saatte bu sınıf sınavda mı
const isgal = (list, c, d, p) => list.find(e => e.d === d && e.p === p && ayniSinif(e, c));
// Sınav saatine kadar o dersten kalan saat: bitenler, tatiller ve sınav saati sayılmaz; başka bir sınava giden saat de sayılmaz
const kalanDers = (list, c, e, t) => { let n = 0; for (let d = t.d; d <= Math.min(e.d, SON); d++) if (!tatil(d)) for (const x of HAFTA) if (x.c === c && x.g === tar(d).getUTCDay() && !bitti(d, x.p, t) && (d < e.d || x.p < e.p) && !isgal(list, c, d, x.p)) n++; return n; };
const durum = (e, n, t) => (e.d === t.d && t.m >= ZIL[e.p - 1] ? "(SINAV ŞİMDİ!)" : n ? "(Sınava " + n + " ders kaldı!)" : "(Sıradaki ders sınav!)");
const uyari = (s, l, t) => { const list = acik(s, t), bu = isgal(list, l.c, l.d, l.p), e = bu ?? list.find(x => GRUP[x.g][3].includes(l.c)); return e ? durum(e, bu ? 0 : kalanDers(list, l.c, e, t), t) : null; };

const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically, gap = Arrangement.spacedBy, SR = { fontFamily: FontFamily.Serif };
const K = { ground: P("#FFF8E8", "#12261B"), ink: P("#153D29", "#F6ECD9"), soft: P("#5A5140", "#C9BBA0"), box: P("#F3E2C5", "#24402F"), line: P("#9A7B4F", "#A58A5A"), green: P("#153D29", "#2F6B4A"), copper: P("#A64B19", "#F0A878"), gold: P("#B8935A", "#8A7346"), red: P("#B3261E", "#FF9A8C"), pale: P("#CDBB9A", "#6B6A52"), sec: P("#153D29", "#F0A878"), onSec: P("#FFFFFF", "#12261B") }, WHITE = Color.White;
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 28 ? { lineHeight: size * 1.3 } : {}), ...more });
const R = n => RoundedCornerShape(n);
const pill = (text, onClick, m = M, high = 40, more) => Button(m.height(high), { onClick, shape: R(12), colors: ButtonDefaults.buttonColors({ containerColor: K.green, contentColor: WHITE }), contentPadding: PaddingValues({ horizontal: 8 }), ...more }, say(text, 15, SemiBold));
const quiet = (text, onClick, m = M, high = 40, ink = K.ink) => OutlinedButton(m.height(high), { onClick, shape: R(12), border: BorderStroke(1, K.line), colors: ButtonDefaults.outlinedButtonColors({ contentColor: ink }), contentPadding: PaddingValues({ horizontal: 8 }) }, say(text, 15, SemiBold));
const tick = (done, ring, says) => Box((done ? M.size(20).background(K.green, R(5)) : M.size(20).border(1.5, ring, R(5))).semantics({ contentDescription: says }), { contentAlignment: Alignment.Center }, done ? Icon("check", M.size(14), { tint: WHITE, bold: true }) : null);
const ikon = (name, says, onClick, tint = K.copper) => Box(M.size(36).clip(R(10)).clickable(onClick), { contentAlignment: Alignment.Center }, Icon(name, M.size(20), { tint, contentDescription: says }));
const levha = (text, m, size) => Box(m.background(K.green, R(16)), { contentAlignment: Alignment.Center }, say(text, size, Bold, WHITE, M, SR));
// Bir metnin bu genişlikte kaç satır tuttuğu (kelime kelime, biraz paylı)
const satir = (text, size, room, k = 0.58) => { const c = room / (size * k); let n = 1, x = 0; for (const w of String(text).split(" ")) { if (x && x + w.length > c) { n++; x = 0; } x += w.length + 1; if (w.length > c) n++; } return n; };

// Konuya göre çizim: [dolgu, ana çizgi, ince tarama], 64 x 64
const CIZIM = {
  ayna: ["M16 24C16 13 23 4 32 4C41 4 48 13 48 24C48 35 41 44 32 44C23 44 16 35 16 24Z", "M16 24C16 13 23 4 32 4C41 4 48 13 48 24C48 35 41 44 32 44C23 44 16 35 16 24ZM32 44V55M20 60C20 56 26 55 32 55C38 55 44 56 44 60Z", "M20 24C20 15 25 8 32 8C39 8 44 15 44 24C44 33 39 40 32 40C25 40 20 33 20 24ZM25 25L35 13M27 32L40 17M33 35L41 26"],
  ampul: ["M25 41C25 33 16 30 16 20C16 11 23 4 32 4C41 4 48 11 48 20C48 30 39 33 39 41Z", "M25 41C25 33 16 30 16 20C16 11 23 4 32 4C41 4 48 11 48 20C48 30 39 33 39 41ZM25 46H39M26 51H38M29 56H35", "M29 41L26 24L30 28L32 22L34 28L38 24L35 41M21 19C21 14 24 10 28 9M4 20H10M54 20H60M9 6L13 10M55 6L51 10"],
  dna: ["", "M20 4C20 20 44 18 44 32C44 46 20 44 20 60M44 4C44 20 20 18 20 32C20 46 44 44 44 60", "M21 8H43M25 13H39M24 26H40M20 32H44M24 38H40M25 51H39M21 56H43"],
  teleskop: ["M10 27L46 8L52 20L16 38Z", "M10 27L46 8L52 20L16 38ZM46 6L53 3L60 17L53 21ZM10 28L4 31L8 38L14 35M32 31L18 60M32 31V60M32 31L46 60", "M20 23L26 33M23 21L29 31M38 14L43 24M25 46H39M6 8H10M8 6V10M20 6H24M22 4V8"],
  dinamometre: ["M23 14H41V42H23Z", "M23 14H41V42H23ZM32 14V10M28 6C28 1 36 1 36 6C36 11 28 11 28 6ZM32 42V49C39 49 40 60 32 60C28 60 26 57 26 54", "M27 18H37M27 22H33M27 26H37M27 30H33M27 34H37M27 38H33"],
  kalp: ["M32 58C10 42 7 30 10 21C13 11 26 11 32 20C38 11 51 11 54 21C57 30 54 42 32 58Z", "M32 58C10 42 7 30 10 21C13 11 26 11 32 20C38 11 51 11 54 21C57 30 54 42 32 58ZM27 14V4M37 14V4", "M15 26C16 20 20 18 24 19M42 44L50 30M37 49L49 27M33 52L46 28M20 36L28 34L32 42L36 28"],
  erlenmayer: ["M20 38H44L52 52C54 56 52 59 48 59H16C12 59 10 56 12 52Z", "M25 5H39M28 5V22L12 52C10 56 12 59 16 59H48C52 59 54 56 52 52L36 22V5M20 38H44", "M28 46H31M37 51H40M24 53H27M33 44H35M41 46L45 54M31 10H36M31 14H34M31 18H36"],
  yaprak: ["M12 54C6 26 26 8 57 7C57 38 40 58 12 54Z", "M12 54C6 26 26 8 57 7C57 38 40 58 12 54ZM5 61L46 18", "M19 47L18 31M27 38L27 20M36 28L37 14M19 47L35 47M27 38L46 37M36 28L53 25"],
  mercek: ["M6 25C6 14 15 6 25 6C36 6 44 15 44 25C44 36 36 44 25 44C14 44 6 36 6 25Z", "M6 25C6 14 15 6 25 6C36 6 44 15 44 25C44 36 36 44 25 44C14 44 6 36 6 25ZM37 41L41 37L59 55L55 59Z", "M10 25C10 16 17 10 25 10C34 10 40 17 40 25C40 34 34 40 25 40C16 40 10 34 10 25ZM17 27L28 15M20 33L34 19"],
  termometre: ["M27 38V22H37V38C46 44 43 60 32 60C21 60 18 44 27 38Z", "M27 38V9C27 2 37 2 37 9V38C46 44 43 60 32 60C21 60 18 44 27 38Z", "M32 20V46M42 10H49M42 16H46M42 22H49M42 28H46M42 34H49M27 50C27 53 29 55 31 55"],
  prizma: ["M32 10L55 50H9Z", "M32 10L55 50H9Z", "M2 40L21 29M43 29L62 32M45 33L62 39M47 37L62 46M21 29L43 29M21 29L45 33M21 29L47 37"],
  akciger: ["M27 21C14 18 6 40 8 54C9 61 25 58 27 50ZM37 21C50 18 58 40 56 54C55 61 39 58 37 50Z", "M27 21C14 18 6 40 8 54C9 61 25 58 27 50ZM37 21C50 18 58 40 56 54C55 61 39 58 37 50ZM30 4V22L22 32M34 4V22L42 32", "M29 8H35M29 12H35M29 16H35M22 32L15 38M22 32L21 44M42 32L49 38M42 32L43 44"],
  bobrek: ["M26 14C15 6 6 18 8 31C10 44 23 46 26 39C28 34 20 31 21 26C22 21 31 20 26 14ZM38 14C49 6 58 18 56 31C54 44 41 46 38 39C36 34 44 31 43 26C42 21 33 20 38 14Z", "M26 14C15 6 6 18 8 31C10 44 23 46 26 39C28 34 20 31 21 26C22 21 31 20 26 14ZM38 14C49 6 58 18 56 31C54 44 41 46 38 39C36 34 44 31 43 26C42 21 33 20 38 14ZM21 27C32 28 29 44 29 60M43 27C32 28 35 44 35 60", "M12 22L18 20M12 28L18 27M13 34L19 32M52 22L46 20M52 28L46 27M51 34L45 32"],
  terazi: ["M4 38H22C21 46 5 46 4 38ZM42 38H60C59 46 43 46 42 38Z", "M32 7V56M20 59H44M12 16H52M4 38H22C21 46 5 46 4 38ZM42 38H60C59 46 43 46 42 38Z", "M13 16L4 38M13 16L22 38M51 16L42 38M51 16L60 38M28 12H36"],
  kitap: ["M32 16C24 10 12 10 5 13V51C12 48 24 48 32 54C40 48 52 48 59 51V13C52 10 40 10 32 16Z", "M32 16C24 10 12 10 5 13V51C12 48 24 48 32 54C40 48 52 48 59 51V13C52 10 40 10 32 16ZM32 16V54", "M11 20C17 19 22 20 27 23M11 27C17 26 22 27 27 30M11 34C17 33 22 34 27 37M53 20C47 19 42 20 37 23M53 27C47 26 42 27 37 30M53 34C47 33 42 34 37 37"],
};
const ESLE = [[/Ayna/, "ayna"], [/Mercek|Kırıl/, "mercek"], [/Işı[ğk]/, "prizma"], [/Elektri/, "ampul"], [/Genetik|DNA|Kalıt/, "dna"], [/Uzay|Güneş|Gezegen|Tutulma/, "teleskop"], [/Kuvvet|Makine|Basınç|Hareket/, "dinamometre"], [/Dolaşım|Kalp|Kan/, "kalp"], [/Solunum/, "akciger"], [/Boşaltım/, "bobrek"], [/Çevre|Besin|Ekosistem|Sürdür|Enerji Dön|Biyoçeşit/, "yaprak"], [/Isı|Hâl|Genleşme/, "termometre"], [/Kimya|Asit|Madde|Karışım|Yoğunluk/, "erlenmayer"]];
const cizim = (l, size) => { const c = CIZIM[l.c === "AH" ? "terazi" : l.c === "TY" || l.c === "RH" ? "kitap" : ESLE.find(([r]) => r.test(l.konu))?.[1] ?? "kitap"]; return Canvas(M.size(size), { viewport: [64, 64] }, d => { if (c[0]) d.drawPath({ path: Path(c[0]), color: K.box }); d.drawPath({ path: Path(c[2]), color: K.gold, style: Stroke({ width: 1, cap: StrokeCap.Round }) }); d.drawPath({ path: Path(c[1]), color: K.copper, style: Stroke({ width: 1.75, cap: StrokeCap.Round, join: StrokeJoin.Round }) }); }); };

const ACIK_KAL = 20 * 60000;   // sınav ekranı bu süre dokunulmazsa kendiliğinden kapanır
const git = (ctx, e) => { ctx.state.ekran = { ...ctx.state.ekran, [ctx.size]: e ? { ...e, t: ctx.now } : null }; };
const acikEkran = ctx => { const e = ctx.state.ekran?.[ctx.size]; return e && ctx.now - e.t < ACIK_KAL ? e : null; };
const pzt = t => { const g = tar(t.d).getUTCDay(); return t.d - ((g + 6) % 7) + (g === 6 || g === 0 ? 7 : 0); };   // bu haftanın, hafta sonuysa gelecek haftanın pazartesisi

const SINAV_ISI = ["sinavlar", "adim", "form", "hafta", "kapat", "kaydet", "liste", "sec", "sil", "geriAl", "anlat"];
widget = {
  initialState: { yazildi: [], sinavlar: [], sno: 1, ekran: {}, silinen: null },
  refreshMinutes: 60,
  leftOut: { small: SINAV_ISI, tall: SINAV_ISI },   // sınav ekranı geniş ve büyük boyda
  actions: {
    yaz(ctx, a) { const s = ctx.state, rest = s.yazildi.filter(id => id !== a.id); s.yazildi = a.value ? [...rest, a.id].slice(-60) : rest; },
    sinavlar(ctx) { ctx.state.silinen = null; git(ctx, acik(ctx.state, simdi(ctx.now)).length ? { v: "liste" } : { v: "form", s: "g", id: null, g: null, d: null, p: null, h: 0 }); },
    kapat(ctx) { git(ctx, null); },
    anlat(ctx) { git(ctx, { v: "anlat" }); },
    liste(ctx) { git(ctx, { v: "liste" }); },
    form(ctx, a) { const e = ctx.state.sinavlar.find(x => x.id === a?.id); ctx.state.silinen = null; git(ctx, { v: "form", s: e ? "d" : "g", id: e?.id ?? null, g: e?.g ?? null, d: e?.d ?? null, p: e?.p ?? null, h: e ? Math.max(0, Math.floor((e.d - pzt(simdi(ctx.now))) / 7)) : 0 }); },
    adim(ctx, a) { const e = acikEkran(ctx); if (e) git(ctx, { ...e, s: a.s }); },
    hafta(ctx, a) { const e = acikEkran(ctx); if (e) git(ctx, { ...e, h: a.h }); },
    sec(ctx, a) { const e = acikEkran(ctx); if (!e) return; const n = { ...e, [a.k]: a.x }; n.s = a.k === "g" && n.d === null ? "d" : a.k === "d" && n.p === null ? "p" : a.k; if (n.d !== null && n.p !== null && bitti(n.d, n.p, simdi(ctx.now))) n.p = null; git(ctx, n); },
    kaydet(ctx) { const s = ctx.state, e = acikEkran(ctx), t = simdi(ctx.now); if (!e || !e.g || e.d === null || e.p === null || bitti(e.d, e.p, t)) return; const id = e.id ?? s.sno++; s.sinavlar = [...acik(s, t).filter(x => x.id !== id), { id, g: e.g, d: e.d, p: e.p }].slice(-60); git(ctx, { v: "liste" }); },
    sil(ctx, a) { const s = ctx.state; s.silinen = s.sinavlar.find(x => x.id === a.id) ?? null; s.sinavlar = s.sinavlar.filter(x => x.id !== a.id); git(ctx, { v: "liste" }); },
    geriAl(ctx) { const s = ctx.state; if (s.silinen) s.sinavlar = [...s.sinavlar, s.silinen]; s.silinen = null; git(ctx, { v: "liste" }); },
  },
  timeline(ctx) {   // her dersin ve sınavın başı ve sonu, gün dönümü, açık kalan ekranın kapanışı
    const { d } = simdi(ctx.now), out = [], ek = (at) => { if (at > ctx.now && !out.some(e => e.at === at)) out.push({ at, state: {} }); };
    for (let i = d; i <= d + 5 && out.length < 18; i++) for (const m of [0, ...gunun(i).flatMap(l => [l.a, l.b]), ...ctx.state.sinavlar.filter(e => e.d === i).flatMap(e => [ZIL[e.p - 1], ZIL[e.p - 1] + 40])]) ek(i * DAY + m * 60000 - 3 * 3600000 + 1000);
    for (const e of Object.values(ctx.state.ekran ?? {})) if (e) ek(e.t + ACIK_KAL);
    return out.sort((a, b) => a.at - b.at).slice(0, 20);
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = W < 150 || H < 180 ? 14 : 16, oda = W - 2 * E, yuk = H - 2 * E, fs = ctx.fontScale, t = simdi(ctx.now), s = ctx.state, l = siradaki(ctx.now);
    const root = (...parts) => Surface({ color: K.ground, contentColor: K.ink }, Box(M.fillMaxSize().padding(5).border(1, K.gold, R(18)).padding(E - 5), Column(M.fillMaxSize(), parts)));
    const izin = f === "large" || (f === "wide" && H >= 180 && W >= 310), ekran = izin ? acikEkran(ctx) : null;
    if (ekran && ekran.v !== "anlat") return root(ekran.v === "liste" ? listeEkrani(ctx, oda, yuk, t) : formEkrani(ctx, ekran, oda, yuk, t));
    if (!l) return root(say("Ders yılı bitti", 20, Bold, K.ink, M, { maxLines: 2, ...SR }), Spacer(M.weight(1)), say("İyi tatiller", 15, Medium, K.soft));
    if (ekran?.v === "anlat") return root(anlatEkrani(l, f === "large", fs));
    const on = l.d === t.d && t.m >= l.a, hal = on ? "Şu an" : l.d === t.d ? "Sıradaki" : l.d === t.d + 1 ? "Yarın" : l.d > t.d + 6 ? kisa(l.d).slice(0, -4) : GUN[tar(l.d).getUTCDay()];
    const y = id => s.yazildi.includes(id), done = y(l.id), act = action("yaz", { id: l.id, value: !done }), btn = (m, high) => (done ? quiet("Geri al", act, m, high) : pill("Yazdım", act, m, high));
    const kodlar = l.kod.length && l.kod[0] !== "Şenlik" ? l.kod.join(", ") : l.ad, kisaKod = l.kod[0] ?? l.ad, uy = uyari(s, l, t), takvim = ikon("calendar", "Sınav takvimi", action("sinavlar"));
    const uyN = room => (uy ? satir(uy, 13, room / fs, room < 160 ? 0.62 : 0.57) : 0), uyar = (room, m = M) => (uy ? say(uy, 13, Bold, K.red, m, { maxLines: Math.max(2, uyN(room)) }) : null);
    const zaman = on ? "Şu an, " + saat(l.a) + "-" + saat(l.b) : kisa(l.d) + ", " + saat(l.a), ks = (text, size, room) => satir(text, size, room / fs, 0.62);
    const serit = Row(M.fillMaxWidth().background(K.green, R(14)).padding({ horizontal: W < 150 ? 8 : 12, vertical: H < 180 ? 4 : 6 }), { verticalAlignment: middle }, say(l.sinif, W < 150 || H < 180 ? 20 : 28, Bold, WHITE, M.weight(1), SR), Column({ horizontalAlignment: Alignment.End, verticalArrangement: gap(4) }, oda >= 134 * fs && hal.length < 9 ? say(hal, 13, Medium, WHITE) : null, oda >= 104 * fs ? say(saat(l.a), 13, SemiBold, WHITE) : null));
    const metin = (room, yer) => { const n = satir(l.yaz, 13, room / fs, room < 130 ? 0.64 : 0.54), k = satir(kodlar, 13, room / fs); return n * 17 * fs <= yer ? [l.yaz, n] : k * 17 * fs <= yer && kodlar !== l.konu ? [kodlar, k] : [null, 0]; };
    if (f === "small") {
      const bh = H < 180 ? 36 : 40, room = yuk - bh - 8 - (W < 150 || H < 180 ? 34 : 52) * Math.min(fs, 1.2) - uyN(oda) * 17 * fs, kn = ks(l.konu, 15, oda), sigar = kn * 19.5 * fs <= room, kalan = room - (sigar ? kn : 1) * 19.5 * fs - 4;
      return root(serit, Column(M.weight(1).padding({ vertical: 4 }), { verticalArrangement: Arrangement.Center }, say(sigar ? l.konu : kisaKod, 15, SemiBold, K.ink, M, { maxLines: Math.max(kn, 2), ...SR }), uyar(oda), sigar && kodlar !== l.konu && kalan >= satir(kodlar, 13, oda / fs) * 17 * fs ? say(kodlar, 13, Medium, K.soft, M.padding({ top: 4 }), { maxLines: 3 }) : null), btn(M.fillMaxWidth(), bh));
    }
    if (f === "wide") {
      if (H < 160) { const yer = oda - 160, k1 = ks(l.konu, 15, yer) < 2 ? l.konu : kisaKod, z1 = Math.max(...k1.split(" ").map(w => w.length)) * 9.3 * fs > yer ? 13 : 15; return root(Row(M.fillMaxSize(), { verticalAlignment: middle, horizontalArrangement: gap(10) }, say(l.sinif, 28, Bold, K.ink, M, SR), Column(M.weight(1), { verticalArrangement: gap(4) }, say(k1, z1, SemiBold, K.ink, M, { maxLines: 2, ...SR }), uy && uyN(yer) < 2 ? uyar(yer) : say(oda > 290 * fs ? hal + " " + saat(l.a) : hal, 13, Medium, K.soft)), btn(M.width(80)))); }
      const sag = izin ? 58 : 0, yer = oda - 88 - 12 - (sag ? sag + 8 : 0), kp = ks(l.konu, 17, yer) < 3 && yuk > 140 ? 17 : 15, kn = ks(l.konu, kp, yer), bos = yuk - uyN(yer) * 17 * fs - (sag ? 34 : 25) * fs, sigar = kn * kp * 1.3 * fs <= bos, [yazi, yn] = metin(yer, bos - (sigar ? kn : 1) * kp * 1.3 * fs - 8);
      return root(Row(M.fillMaxSize(), { horizontalArrangement: gap(12) }, Column(M.width(88).fillMaxHeight(), levha(l.sinif, M.fillMaxWidth().weight(1), 28), Spacer(M.height(8)), btn(M.fillMaxWidth())),
        Column(M.weight(1).fillMaxHeight(), say(sigar ? l.konu : kisaKod, kp, SemiBold, K.ink, M, { maxLines: 4, ...SR }), uyar(yer), Box(M.weight(1).padding({ vertical: 4 }), yazi ? say(yazi, 13, Normal, K.soft, M, { maxLines: yn + 1 }) : null), Row(M.fillMaxWidth(), { verticalAlignment: middle }, say(yer < 195 * fs ? (yer > 110 * fs && !sag ? hal + " " + saat(l.a) : sag ? (on ? "Şu an" : kisa(l.d).slice(0, -4) + ", " + saat(l.a)) : saat(l.a)) : zaman, 13, SemiBold, K.copper, M.weight(1)), sag && l.adim.length ? quiet("Anlat", action("anlat"), M.width(68), 32) : null)),
        sag ? Column(M.width(sag).fillMaxHeight(), { horizontalAlignment: Alignment.End, verticalArrangement: Arrangement.SpaceBetween }, takvim, cizim(l, 56)) : null));
    }
    const gunL = gunun(l.d).filter(x => l.d !== t.d || x.b > t.m);   // günün kalan dersleri
    if (f === "tall") {   // dar ve yüksek
      const kp = W < 150 ? 15 : 17, konu = Math.max(...l.konu.split(" ").map(w => w.length)) * kp * 0.62 * fs <= oda ? l.konu : kisaKod, kn = ks(konu, kp, oda), bos = yuk - 40 - 52 - 10 - 16 - (kn * kp * 1.3 + uyN(oda) * 17) * fs, [yazi, yn] = metin(oda, bos), h = bos - yn * 17 * fs - 8, dort = h >= 38 * Math.min(gunL.length, 4) * fs + (W < 150 ? 44 : 0), son = gunL.find(x => x.p > l.p), kutu = !dort && son && h >= 70 * fs, bosluk = dort ? 0 : h - (kutu ? 74 * fs : 0), ilk = l.adim.find(a => satir(a, 13, oda / fs, W < 150 ? 0.62 : 0.54) * 17 * fs + (W < 150 ? 44 : 26) * fs <= bosluk), k = Math.max(1, Math.min(gunL.length, Math.floor(h / (38 * fs))));
      return root(serit, say(konu, kp, SemiBold, K.ink, M.padding({ top: 10 }), { maxLines: 5, ...SR }), uyar(oda), Column((dort ? M : M.weight(1)).padding({ vertical: 8 }), yazi ? say(yazi, 13, Normal, K.soft, M, { maxLines: yn + 2 }) : null, ilk && yazi ? [say("Derste anlat", 13, Bold, K.ink, M.padding({ top: 8, bottom: 2 }), SR), say(ilk, 13, Normal, K.soft, M, { maxLines: 9 })] : null),
        dort ? [LazyColumn(M.weight(1), items(gunL, { key: x => x.id }, x => Row(M.fillMaxWidth().fillParentMaxHeight(1 / k).toggleable(y(x.id), action("yaz", { id: x.id })), { verticalAlignment: middle, horizontalArrangement: gap(8) }, tick(y(x.id), K.line, y(x.id) ? "Deftere yazıldı" : "Deftere yazılmadı"), say(x.sinif, 13, x.id === l.id ? Bold : Medium, K.ink, M.weight(1)), oda >= 116 * fs ? say(saat(x.a), 13, Medium, K.soft, M, { fontFeatureSettings: "tnum" }) : null))), Spacer(M.height(8))] : null,
        kutu ? [Column(M.fillMaxWidth().background(K.box, R(14)).padding({ horizontal: 12, vertical: 10 }), { verticalArrangement: gap(4) }, say("Sonra" + (oda >= 116 * fs ? " " + saat(son.a) : ""), 13, Medium, K.soft), say(son.sinif, 13, SemiBold, K.ink)), Spacer(M.height(8))] : null, btn(M.fillMaxWidth()));
    }
    // Büyük: üst bölüm, deftere yaz, derste anlat, kalan dersler
    const dar = oda < 290, lw = dar ? 64 : 76, sag = dar ? 36 : 60, mid = oda - lw - sag - (dar ? 14 : 22), kp = [20, 17, 15].find((z, i) => ks(l.konu, z, mid) <= [2, 2, 3][i] && Math.max(...l.konu.split(" ").map(w => w.length)) * z * 0.62 * fs <= mid), konu = kp ? l.konu : kisaKod, kz = kp ?? 15, kn = ks(konu, kz, mid), adN = dar && yuk < 270 ? 0 : satir(l.ad, 13, mid / fs), zy = dar ? kisa(l.d).slice(0, -4) + " " + saat(l.a) : zaman, zN = satir(zy, 13, mid / fs);
    const ust = Math.max(dar ? 64 : 88, (kn * kz * 1.3 + (adN + zN + uyN(mid)) * 17 + 6) * fs), ek = l.ek.length ? "Geçen haftadan: " + l.ek.join(", ") : null, ekN = ek ? satir(ek, 13, (oda - 24) / fs) : 0;
    const kol = oda >= 260 ? 2 : 1, sat = Math.ceil(gunL.length / kol), enAz = Math.min(sat, kol === 2 ? 2 : 4), P1 = 38 * Math.min(fs, 1.3), listeH = n => n * P1 + 23 * fs, SK = 0.53;
    let bos = yuk - ust - 16; const alcak = dar && yuk < 270 && uy, basY = ((alcak ? 18 : 42) + ekN * 17) * fs, tn = satir(l.yaz, 13, (oda - 24) / fs, SK), tam = tn * 17 * fs + basY + (kol === 2 ? listeH(1) : 44) <= bos, yazi = tam ? l.yaz : kodlar, yn = tam ? tn : satir(kodlar, 13, (oda - 24) / fs, SK);
    bos -= basY + yn * 17 * fs;
    let ah = 32 * fs, adimlar = []; for (const a of l.adim) { const h = satir(a, 13, (oda - 28) / fs, SK) * 17 * fs + 4; if (ah + h + listeH(enAz) > bos) break; ah += h; adimlar.push(a); }
    const anlatVar = adimlar.length || (l.adim.length && 42 * fs + listeH(1) <= bos); if (anlatVar) bos -= adimlar.length ? ah : 42 * fs;
    const lis = bos >= listeH(1), k = Math.max(1, Math.min(sat, Math.floor((bos - 23 * fs) / P1)));
    return root(Row(M.fillMaxWidth().height(ust), { horizontalArrangement: gap(dar ? 7 : 11) }, levha(l.sinif, M.size(lw), dar ? 20 : 28),
        Column(M.weight(1), adN ? say(l.ad, 13, SemiBold, K.copper, M, { maxLines: adN + 1 }) : null, say(konu, kz, Bold, K.ink, M.padding({ vertical: 2 }), { maxLines: kn + 1, ...SR }), uyar(mid), say(zy, 13, Medium, K.soft, M, { maxLines: zN + 1 })),
        Column(M.width(sag), { horizontalAlignment: Alignment.End }, takvim, dar ? null : cizim(l, 52))),
      Column(M.fillMaxWidth().padding({ vertical: 8 }), Column(M.fillMaxWidth().background(K.box, R(14)).padding({ horizontal: 12, vertical: 8 }), { verticalArrangement: gap(4) }, alcak ? null : Row({ verticalAlignment: middle, horizontalArrangement: gap(6) }, Icon("edit", M.size(16), { tint: K.copper }), say("Deftere yaz", 15, Bold, K.ink, M, SR)), say(yazi, 13, Medium, K.ink, M, { maxLines: yn + 2 }), ek ? say(ek, 13, SemiBold, K.copper, M, { maxLines: ekN + 1 }) : null)),
      anlatVar ? Column(M.fillMaxWidth().padding({ bottom: 8 }).clickable(action("anlat")), { verticalArrangement: gap(4) }, Row(adimlar.length ? M.fillMaxWidth() : M.fillMaxWidth().height(34), { verticalAlignment: middle }, say("Derste anlat", 15, Bold, K.ink, M.weight(1), SR), adimlar.length < l.adim.length ? say("Tümü: " + l.adim.length, 13, SemiBold, K.copper) : null, Icon("caretRight", M.size(16), { tint: K.copper })), adimlar.map((a, i) => adimSatiri(a, i, fs))) : null,
      lis ? [say("Kalan dersler", 15, Bold, K.ink, M.padding({ bottom: 4 }), SR), LazyVerticalGrid(M.weight(1), { columns: GridCells.Fixed(kol) }, items(gunL, { key: x => x.id }, x => { const lit = x.id === l.id, d = y(x.id);
        return Row(M.fillMaxWidth().fillParentMaxHeight(1 / k).toggleable(d, action("yaz", { id: x.id })), { verticalAlignment: middle, horizontalArrangement: gap(8) }, tick(d, lit ? K.copper : K.line, d ? "Deftere yazıldı" : "Deftere yazılmadı"), Column(M.weight(1), say(saat(x.a) + "  " + x.sinif, 13, lit ? Bold : SemiBold, lit ? K.copper : K.ink), say(KISA[x.c], 13, Normal, K.soft))); }))] : [Spacer(M.weight(1)), btn(M.fillMaxWidth())]);
  },
  // Samsung kilit ekranı
  lockScreen: {
    circular: ctx => { const l = siradaki(ctx.now); return Box(M.fillMaxSize().padding(8).semantics({ contentDescription: l ? "Ders, " + l.sinif + ", " + saat(l.a) : "Ders yılı bitti" }), { contentAlignment: Alignment.Center }, Column({ horizontalAlignment: Alignment.CenterHorizontally }, say(l ? l.sinif : "Bitti", 17, Bold, WHITE), say(l ? saat(l.a) : "Dersler", 11, Medium, WHITE))); },
    rectangular: ctx => { const l = siradaki(ctx.now); return Column(M.fillMaxSize().padding({ horizontal: 18, vertical: 8 }), { verticalArrangement: Arrangement.Center }, say(l ? l.sinif + " " + saat(l.a) : "Ders yılı bitti", ctx.width < 150 ? 14 : 17, Bold, WHITE), l ? say(ctx.width < 150 && KISA[l.c].length > 14 ? "Ahlak" : KISA[l.c], 12, Medium, WHITE) : null); },
  },
};
const KISA = { B6: "Fen Bilimleri", D6: "Fen Bilimleri", F7: "Fen Bilimleri", C8: "Fen Bilimleri", D8: "Fen Bilimleri", AH: "Ahlak ve Yurttaşlık", TY: "Temel Yaşam", RH: "Rehberlik", DK: "DYK Fen" };

const adimSatiri = (a, i, fs, m = M, z = 13) => Row(m, { horizontalArrangement: gap(8) }, say(String(i + 1).padStart(2, "0"), z, Bold, K.copper, M.width((z + 7) * Math.max(1, fs * 0.9)), SR), say(a, z, Normal, K.ink, M.weight(1), { maxLines: 9 }));
const anlatEkrani = (l, high, fs) => [baslik(ikon("arrowLeft", "Geri", action("kapat"), K.ink), "Derste anlat", say(l.sinif, 17, Bold, K.copper, M, SR)), high ? [say(l.konu, 17, Bold, K.copper, M.padding({ top: 4 }), { maxLines: 3, ...SR }), Column(M.fillMaxWidth().padding({ top: 8 }).background(K.box, R(14)).padding(12), say(l.yaz, 13, Medium, K.ink, M, { maxLines: 8 }))] : null, Spacer(M.height(4)), LazyColumn(M.weight(1), high ? null : item({ key: "yaz" }, Row(M.fillMaxWidth().padding({ vertical: 6 }), { horizontalArrangement: gap(8) }, Icon("edit", M.size(20), { tint: K.copper }), say(l.yaz, 13, SemiBold, K.ink, M.weight(1), { maxLines: 9 }))), itemsIndexed(l.adim, { key: i => i }, (i, a) => adimSatiri(a, i, fs, M.fillMaxWidth().padding({ vertical: high ? 8 : 6 }), high ? 15 : 13)))];
const baslik = (sol, text, sag) => Row(M.fillMaxWidth().height(40), { verticalAlignment: middle, horizontalArrangement: gap(6) }, sol, say(text, 17, Bold, K.ink, M.weight(1), SR), sag);
function listeEkrani(ctx, oda, yuk, t) {
  const list = acik(ctx.state, t), dar = oda < 290, fs = ctx.fontScale, silindi = ctx.state.silinen;
  const alt = e => GRUP[e.g][3].map(c => [DERS[c][0] + (e.g === "S" && !dar ? " " + KISA[c].split(" ")[0] : ""), kalanDers(list, c, e, t)].join(" ")).join(", "), pitch = 60 * Math.min(fs, 1.3) + (dar ? 17 : 0), h = yuk - 48 - (silindi ? 44 : 0), k = Math.max(1, Math.min(Math.max(list.length, 1), Math.floor(h / pitch)));
  return [baslik(ikon("arrowLeft", "Geri", action("kapat"), K.ink), "Sınavlar", pill(dar ? "Ekle" : "Sınav ekle", action("form"), M, 36)), Spacer(M.height(8)),
    list.length ? LazyColumn(M.weight(1), items(list, { key: e => e.id }, e => Row(M.fillMaxWidth().fillParentMaxHeight(1 / k).clickable(action("form", { id: e.id })), { verticalAlignment: middle, horizontalArrangement: gap(8) },
      Column(M.weight(1), say(GRUP[e.g][0], 15, Bold, K.ink, M, SR), say(kisa(e.d) + ", " + e.p + ". ders " + saat(ZIL[e.p - 1]), 13, Medium, K.copper), say(e.d === t.d && t.m >= ZIL[e.p - 1] ? "Sınav şimdi" : "Kalan ders: " + alt(e), 13, Normal, K.soft, M, { maxLines: 2 })), Icon("edit", M.size(20), { tint: K.copper, contentDescription: "Düzenle" }))))
      : Column(M.weight(1).fillMaxWidth(), { verticalArrangement: Arrangement.Center, horizontalAlignment: Alignment.CenterHorizontally }, Icon("calendar", M.size(20), { tint: K.copper }), say("Kayıtlı sınav yok", 15, Medium, K.soft, M.padding({ top: 6 }))),
    silindi ? Row(M.fillMaxWidth().padding({ top: 8 }), { verticalAlignment: middle, horizontalArrangement: gap(8) }, say("Sınav silindi", 13, Medium, K.soft, M.weight(1)), quiet("Geri al", action("geriAl"), M.width(88), 36)) : null];
}
function formEkrani(ctx, e, oda, yuk, t) {
  const dar = oda < 290, high = ctx.size === "large", sb = high ? 36 : 32, fs = ctx.fontScale, hazir = e.g && e.d !== null && e.p !== null, bosluk = Spacer(M.height(high ? 8 : 6));
  const sekme = (k, ad, deger) => { const sec = e.s === k; return Box(M.weight(1).height(sb).background(sec ? K.sec : K.box, R(10)).selectable(sec, action("adim", { s: k })), { contentAlignment: Alignment.Center }, say(deger ?? ad, 13, sec || deger ? Bold : Medium, sec ? K.onSec : K.ink)); };
  const kutu = (m, k, x, a, b, kapali) => { const sec = e[k] === x; return Box((kapali ? m.border(1, K.pale, R(10)) : m.background(sec ? K.sec : K.box, R(10)).border(1, sec ? K.sec : K.gold, R(10))).selectable(sec, action("sec", { k, x }), { enabled: !kapali }), { contentAlignment: Alignment.Center }, Column({ horizontalAlignment: Alignment.CenterHorizontally }, say(a, 13, sec ? Bold : SemiBold, sec ? K.onSec : kapali ? K.soft : K.ink, M, { fontFeatureSettings: "tnum" }), b ? say(b, 13, Normal, sec ? K.onSec : K.soft) : null)); };
  const sira_ = (kids, m = M.weight(1)) => Row(m.fillMaxWidth(), { horizontalArrangement: gap(6) }, kids);
  let govde;
  if (e.s === "g") {
    const g = k => kutu(M.weight(1).fillMaxHeight(), "g", k, dar && k > 5 ? GRUP[k][1] : GRUP[k][0], GRUP[k][2]);
    govde = (dar ? [["T"], ["S"], ["6", "7", "8"]] : [["T", "S"], ["6", "7", "8"]]).map(r => sira_(r.map(g)));
  } else if (e.s === "p") {
    const n = dar ? 3 : 4, saatler = [1, 2, 3, 4, 5, 6, 7], rows = []; for (let i = 0; i < 7; i += n) rows.push(saatler.slice(i, i + n));
    govde = rows.map(r => sira_([...r.map(p => { const kapali = e.d !== null && bitti(e.d, p, t), iki = high; return kutu(M.weight(1).fillMaxHeight(), "p", p, iki ? p + ". ders" : p + "  " + saat(ZIL[p - 1]), iki ? saat(ZIL[p - 1]) : null, kapali); }), ...Array(n - r.length).fill(0).map(() => Spacer(M.weight(1)))]));
  } else {
    const n = high ? Math.max(1, Math.min(5, Math.floor((yuk - 150) / (40 * Math.min(fs, 1.2))))) : Math.max(1, Math.floor((yuk - 2 * sb - 12 - 17 * fs) / 36)), b0 = pzt(t), sonH = Math.floor((SON - b0) / 7), h = Math.min(e.h, sonH), haftalar = Array.from({ length: n }, (_, i) => b0 + (h + i) * 7);
    const geri = ikon("caretLeft", "Önceki haftalar", h > 0 ? action("hafta", { h: Math.max(0, h - n) }) : null, h > 0 ? K.copper : K.pale), ileri = ikon("caretRight", "Sonraki haftalar", h + n <= sonH ? action("hafta", { h: h + n }) : null, h + n <= sonH ? K.copper : K.pale);
    const izgara = [Row(M.fillMaxWidth(), { horizontalArrangement: gap(6) }, [1, 2, 3, 4, 5].map(g => say(KG[g], 13, Medium, K.soft, M.weight(1), { textAlign: TextAlign.Center }))), haftalar.map(b => sira_([0, 1, 2, 3, 4].map(i => (b + i > SON ? Spacer(M.weight(1)) : kutu(M.weight(1).fillMaxHeight(), "d", b + i, nokta(b + i), null, bitti(b + i, 7, t) || tatil(b + i))))))];
    govde = high ? [Row(M.fillMaxWidth(), { verticalAlignment: middle }, geri, say(kisa(haftalar[0]).slice(0, -4) + " - " + kisa(Math.min(SON, haftalar[n - 1] + 4)).slice(0, -4), 15, Bold, K.ink, M.weight(1), { textAlign: TextAlign.Center, ...SR }), ileri), izgara]
      : [Row(M.weight(1).fillMaxWidth(), { verticalAlignment: middle, horizontalArrangement: gap(4) }, geri, Column(M.weight(1).fillMaxHeight(), { verticalArrangement: gap(4) }, izgara), ileri)];
  }
  return [Row(M.fillMaxWidth(), { horizontalArrangement: gap(6) }, sekme("g", "Sınıf", e.g && GRUP[e.g][1]), sekme("d", "Tarih", e.d !== null ? (dar ? nokta(e.d) : kisa(e.d)) : null), sekme("p", "Saat", e.p !== null ? e.p + ". ders" : null)), bosluk,
    Column(M.weight(1).fillMaxWidth(), { verticalArrangement: gap(6) }, govde), bosluk,
    Row(M.fillMaxWidth(), { horizontalArrangement: gap(6) }, quiet("Vazgeç", action("liste"), M.weight(1), sb), e.id !== null ? quiet("Sil", action("sil", { id: e.id }), M.weight(1), sb, K.red) : null, pill("Kaydet", action("kaydet"), M.weight(1), sb, { enabled: !!hazir }))];
}
