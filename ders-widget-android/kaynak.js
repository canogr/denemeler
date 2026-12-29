// Ders ve defter: ders saatine göre sınıf, konu ve deftere yazılacak kazanım. Saatler Türkiye saatidir (UTC+3).
// PLAN.o: kod -> [konu, kazanım, derste anlatılacaklar]. PLAN[plan][hafta]: Fen için 4 ders saatinin kodları, ötekiler için haftanın kodları. Hafta 15 = 28 Aralık 2026.
const PLAN = /*PLAN*/;
const DERS = { B6: ["6-B", "Fen Bilimleri", "fen6"], D6: ["6-D", "Fen Bilimleri", "fen6"], F7: ["7-F", "Fen Bilimleri", "fen7"], C8: ["8-C", "Fen Bilimleri", "fen8"], D8: ["8-D", "Fen Bilimleri", "fen8"], AH: ["8-D", "Ahlak", "ahlak"], TY: ["8-C", "Temel Yaşam", "tyb"], RH: ["8-C", "Rehberlik", "reh"], DK: ["DYK", "8. sınıf Fen", "dyk"] };
// Haftalık program: gün (1 Pazartesi) -> ders saati -> ders. 8 ve 9, DYK saatleri.
const PROG = { 1: { 2: "D6", 3: "AH", 4: "F7", 5: "F7", 6: "C8", 7: "C8" }, 2: { 1: "D6", 2: "D6", 3: "B6", 4: "B6", 5: "D8", 6: "D8", 7: "RH" }, 4: { 2: "B6", 3: "B6", 5: "AH", 6: "TY", 7: "TY" }, 5: { 1: "C8", 2: "C8", 3: "F7", 4: "F7", 5: "D6", 6: "D8", 7: "D8", 8: "DK", 9: "DK" } };
const ZIL = [510, 560, 620, 670, 720, 800, 850, 900, 945], sure = p => (p > 7 ? 45 : 40);   // başlangıç, gece yarısından dakika
const DAY = 86400000, BAS = Date.UTC(2026, 8, 14) / DAY, gun = (y, m, d) => Date.UTC(y, m - 1, d) / DAY;
const TATIL = [[gun(2027, 1, 1), gun(2027, 1, 1)], [gun(2027, 1, 25), gun(2027, 2, 5)], [gun(2027, 3, 8), gun(2027, 3, 12)], [gun(2027, 4, 23), gun(2027, 4, 23)], [gun(2027, 5, 17), gun(2027, 5, 19)]], SON = gun(2027, 6, 25);
const GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const AY = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const tatil = d => TATIL.some(([a, b]) => d >= a && d <= b), saat = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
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
  return { id: d + "-" + l.p, d, p: l.p, a: ZIL[l.p - 1], b: ZIL[l.p - 1] + sure(l.p), sinif, ad, konu, yaz, kod: w > 39 ? [] : kod, adim: bilgi.flatMap(b => b[2]), ek: sira(l) === 0 ? eksik(l.c, w - 1) : [] };
};
const gunun = d => { const g = new Date(d * DAY).getUTCDay(), w = Math.floor((d - BAS) / 7); return w < 15 || d > SON || tatil(d) || !PROG[g] ? [] : HAFTA.filter(l => l.g === g).map(l => ders(l, w)); };
const simdi = now => { const t = now + 3 * 3600000, d = Math.floor(t / DAY); return { d, m: Math.floor((t - d * DAY) / 60000) }; };
const siradaki = now => { const { d, m } = simdi(now); for (let i = Math.max(d, gun(2026, 12, 28)); i <= SON; i++) { const l = gunun(i).find(x => i > d || x.b > m); if (l) return l; } return null; };

const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically, gap = Arrangement.spacedBy;
const K = { ground: P("#A5DDFE", "#012A3E"), ink: P("#012333", "#E5F4FE"), soft: P("#204E66", "#A5C0CF"), box: P("#7DCFFE", "#003A54"), line: P("#5E8DA7", "#587787"), accent: P("#024E6E", "#85D2FE"), onAccent: P("#FFFFFF", "#012A3E"), track: P("#83B6D3", "#3A5D6E") };
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const pill = (text, onClick, fill, ink, m = M, high = 40) => Button(m.height(high), { onClick, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: fill, contentColor: ink }), contentPadding: PaddingValues({ horizontal: 14 }) }, say(text, 15, SemiBold));
const quiet = (text, onClick, m = M, high = 40) => OutlinedButton(m.height(high), { onClick, shape: CircleShape, border: BorderStroke(1, K.line), colors: ButtonDefaults.outlinedButtonColors({ contentColor: K.ink }), contentPadding: PaddingValues({ horizontal: 14 }) }, say(text, 15, SemiBold));
const tick = (done, ring, fill, mark, says) => Box((done ? M.size(22).background(fill, CircleShape) : M.size(22).border(2, ring, CircleShape)).semantics({ contentDescription: says }), { contentAlignment: Alignment.Center }, done ? Icon("check", M.size(14), { tint: mark, bold: true }) : null);
const plate = (K, word, value, m = M, size = 34) => Column(m.background(K.accent, RoundedCornerShape(16)).padding(14), { verticalArrangement: Arrangement.SpaceBetween }, say(word, 15, SemiBold, K.onAccent), say(value, size, Bold, K.onAccent, M.padding({ top: 4 })));
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));

// Bir metnin bu genişlikte kaç satır tuttuğu (kelime kelime, biraz paylı)
const satir = (text, size, room) => { const c = room / (size * 0.58); let n = 1, x = 0; for (const w of String(text).split(" ")) { if (x && x + w.length > c) { n++; x = 0; } x += w.length + 1; if (w.length > c) n++; } return n; };

widget = {
  initialState: { yazildi: [] },
  refreshMinutes: 60,
  actions: {
    yaz(ctx, a) { const s = ctx.state, rest = s.yazildi.filter(id => id !== a.id); s.yazildi = a.value ? [...rest, a.id].slice(-60) : rest; },
  },
  timeline(ctx) {   // her dersin başı ve sonu, bir de gün dönümü
    const { d } = simdi(ctx.now), out = [];
    for (let i = d; i <= d + 5 && out.length < 24; i++) for (const m of [0, ...gunun(i).flatMap(l => [l.a, l.b])]) { const at = i * DAY + m * 60000 - 3 * 3600000 + 1000; if (at > ctx.now && out.length < 24 && !out.some(e => e.at === at)) out.push({ at, state: {} }); }
    return out;
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), l = siradaki(ctx.now), t = simdi(ctx.now), fs = ctx.fontScale;
    const root = (...parts) => Surface({ color: K.ground, contentColor: K.ink }, Column(M.fillMaxSize().padding(E), parts));
    if (!l) return root(say("Ders yılı bitti", 20, Bold, K.ink, M, { maxLines: 2 }), Spacer(M.weight(1)), say("İyi tatiller", 15, Medium, K.soft));
    const on = l.d === t.d && t.m >= l.a, var_ = l.d === t.d ? "Sıradaki" : l.d === t.d + 1 ? "Yarın" : l.d > t.d + 6 ? new Date(l.d * DAY).getUTCDate() + " " + AY[new Date(l.d * DAY).getUTCMonth()] : GUN[new Date(l.d * DAY).getUTCDay()], hal = on ? "Şu an" : var_;
    const y = id => ctx.state.yazildi.includes(id), done = y(l.id), act = action("yaz", { id: l.id, value: !done });
    const zaman = on ? "Şu an, " + saat(l.b) + " bitiyor" : hal + " " + saat(l.a);
    const btn = (m, high) => (done ? quiet("Geri al", act, m, high) : pill("Yazdım", act, K.accent, K.onAccent, m, high));
    // Sınıf kapısındaki levha: sınıfın adı ve saati
    const levha = m => plate(K, saat(l.a), l.sinif, m);
    const oda0 = W - 2 * E;
    const serit = Row(M.fillMaxWidth().background(K.accent, RoundedCornerShape(16)).padding({ horizontal: W < 150 ? 8 : 12, vertical: 6 }), { verticalAlignment: middle }, say(l.sinif, W < 150 ? 20 : 28, Bold, K.onAccent, M.weight(1)), Column({ horizontalAlignment: Alignment.End, verticalArrangement: gap(4) }, W - 2 * E >= 128 * fs && hal.length < 9 ? say(hal, 13, Medium, K.onAccent) : null, oda0 >= 104 * fs ? say(saat(l.a), 13, SemiBold, K.onAccent) : null));
    const kodlar = l.kod.length && l.kod[0] !== "Şenlik" ? l.kod.join(", ") : l.ad;
    const oda = W - 2 * E;
    if (f === "small") {
      const bh = H < 180 ? 36 : 40, room = H - 2 * E - bh - 12 - (W < 150 && H < 200 ? 36 : 52) * Math.min(fs, 1.2), n = Math.max(1, Math.floor(room / (19.5 * fs))), kn = satir(l.konu, 15, oda / fs), sigar = kn <= n;
      return root(serit, Column(M.weight(1).padding({ vertical: 6 }), { verticalArrangement: Arrangement.Center }, say(sigar ? l.konu : l.kod[0] ?? l.ad, 15, SemiBold, K.ink, M, { maxLines: Math.max(kn, 2) }), sigar && l.konu !== kodlar && room - kn * 19.5 * fs > 24 * fs * satir(kodlar, 13, oda / fs) ? say(kodlar, 13, Medium, K.soft, M.padding({ top: 4 }), { maxLines: 3 }) : null), btn(M.fillMaxWidth(), bh));
    }
    if (f === "wide") {
      if (H < 160) return root(Row(M.fillMaxSize(), { verticalAlignment: middle, horizontalArrangement: gap(12) }, say(l.sinif, 28, Bold, K.ink), Column(M.weight(1), { verticalArrangement: gap(4) }, say(satir(l.konu, 15, (oda - 172) / fs) < 2 ? l.konu : l.kod[0] ?? l.ad, 15, SemiBold, K.ink), say(oda > 290 * fs ? hal + " " + saat(l.a) : hal, 13, Medium, K.soft)), btn(M.width(92))));
      const lw = Math.max(88, Math.min(oda * 0.3, 128)), yer = oda - lw - 14, kn = satir(l.konu, 15, yer / fs), kalir = H - 2 * E - 40 - 12, sigar = kn * 19.5 * fs <= kalir, n = Math.floor((kalir - (sigar ? kn : 1) * 19.5 * fs) / (17 * fs)), yn = satir(l.yaz, 13, yer / fs), tn = yn <= n ? yn : satir(kodlar, 13, yer / fs);
      return root(Row(M.fillMaxSize(), { horizontalArrangement: gap(14) }, levha(M.width(lw).fillMaxHeight()),
        Column(M.weight(1).fillMaxHeight(), say(sigar ? l.konu : l.kod[0] ?? l.ad, 15, SemiBold, K.ink, M, { maxLines: 4 }), Box(M.weight(1).padding({ vertical: 6 }), tn <= n && sigar ? say(yn <= n ? l.yaz : kodlar, 13, Normal, K.soft, M, { maxLines: tn + 1 }) : null), Row(M.fillMaxWidth(), { verticalAlignment: middle, horizontalArrangement: gap(8) }, btn(yer < 205 * fs ? M.weight(1) : M.width(100)), yer < 205 * fs ? null : say(hal, 13, Medium, K.soft, M.weight(1))))));
    }
    const gunL = gunun(l.d);
    const liste = (h, genis) => { const k = Math.min(gunL.length, fits(h, 38, ctx)); return LazyColumn(M.weight(1), items(gunL, { key: x => x.id }, x => { const lit = x.id === l.id, d = y(x.id);
      return Row(M.fillMaxWidth().fillParentMaxHeight(1 / k).toggleable(d, action("yaz", { id: x.id })), { verticalAlignment: middle, horizontalArrangement: gap(8) }, tick(d, lit ? K.accent : K.line, K.accent, K.onAccent, d ? "Deftere yazıldı" : "Deftere yazılmadı"), say(x.sinif, 13, lit ? Bold : Medium, K.ink, M.widthIn({ min: 30 })), genis ? say(x.ad, 13, lit ? SemiBold : Normal, lit ? K.ink : K.soft, M.weight(1)) : null, oda >= 116 * fs ? say(saat(x.a), 13, Medium, K.soft, M, { fontFeatureSettings: "tnum" }) : null); })); };
    if (f === "tall") {   // dar ve yüksek: metin önde, altta sonraki dersler
      const kn = satir(l.konu, 17, oda / fs), kalir = H - 2 * E - 40 - 52 - 12 - 16 - kn * 22.5 * fs, yn = satir(l.yaz, 13, oda / fs), tam = yn * 17 * fs <= kalir, tn = tam ? yn : satir(kodlar, 13, oda / fs), h = kalir - tn * 17 * fs - 8, dort = h >= 38 * Math.min(gunL.length, 4) * fs, son = gunL.find(x => x.p > l.p), kutu = !dort && son && h >= 70 * fs;
      return root(serit, say(l.konu, 17, SemiBold, K.ink, M.padding({ top: 12 }), { maxLines: 5 }), Box((dort ? M : M.weight(1)).padding({ vertical: 8 }), say(tam ? l.yaz : kodlar, 13, Normal, K.soft, M, { maxLines: tn + 2 })),
        dort ? [liste(h, false), Spacer(M.height(8))] : null, kutu ? [Column(M.fillMaxWidth().background(K.box, RoundedCornerShape(16)).padding({ horizontal: 12, vertical: 10 }), { verticalArrangement: gap(4) }, say("Sonra" + (oda >= 116 * fs ? " " + saat(son.a) : ""), 13, Medium, K.soft), say(son.sinif, 13, SemiBold, K.ink)), Spacer(M.height(8))] : null, btn(M.fillMaxWidth()));
    }
    // Büyük: levha ve konu, deftere yazılacak metin, yer varsa derste anlatılacaklar, günün dersleri
    const by = oda - 126, ks = by < 100 ? 13 : by < 150 ? 15 : 17, kx = satir(l.konu, ks, by / fs) > 3 ? l.kod[0] ?? l.ad : l.konu, kn = satir(kx, ks, by / fs), ust = Math.max(92 * Math.min(fs, 1.3), (kn * 22.5 + (kn > 2 ? 0 : 24)) * fs), n = satir(l.yaz, 13, (oda - 28) / fs), tam = 17 * n * fs <= Math.min((H - 2 * E - ust) * 0.45, H - 2 * E - ust - 66 * fs - 48), yazi = tam ? l.yaz : kodlar;
    const metinH = (66 + 17 * (tam ? n : satir(kodlar, 13, (oda - 28) / fs)) + (l.ek.length ? 38 : 0)) * fs, adimH = l.adim.slice(0, 5).reduce((h, a) => h + 4 + 17 * satir(a, 13, oda / fs), 30) * fs, kalan = H - 2 * E - ust - metinH, anlat = l.adim.length && kalan - adimH >= 38 * Math.min(gunL.length, 4) * fs;
    return root(Row(M.fillMaxWidth().height(ust), { horizontalArrangement: gap(14) }, levha(M.width(112).fillMaxHeight()), Column(M.weight(1).fillMaxHeight(), { verticalArrangement: Arrangement.Center }, say(kx, ks, SemiBold, K.ink, M, { maxLines: 4 }), kn > 2 ? null : say(by < 170 * fs ? hal : zaman, 15, Medium, K.soft, M.padding({ top: 4 })))),
      Column(M.fillMaxWidth().padding({ vertical: 12 }), Column(M.fillMaxWidth().background(K.box, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 10 }), { verticalArrangement: gap(4) }, say("Deftere yaz", 13, SemiBold, K.ink), say(yazi, 13, Normal, K.ink, M, { maxLines: 12 }), l.ek.length ? say("Geçen haftadan: " + l.ek.join(", "), 13, SemiBold, K.ink, M, { maxLines: 2 }) : null)),
      anlat ? Column(M.fillMaxWidth().padding({ bottom: 12 }), { verticalArrangement: gap(4) }, say("Derste anlat", 13, SemiBold, K.ink), l.adim.slice(0, 5).map(a => say(a, 13, Normal, K.soft, M, { maxLines: 4 }))) : null,
      kalan >= 60 * fs ? liste(kalan - (anlat ? adimH : 0), true) : [Spacer(M.weight(1)), btn(M.fillMaxWidth())]);
  },
  // Samsung kilit ekranı
  lockScreen: {
    circular: ctx => { const l = siradaki(ctx.now); return Box(M.fillMaxSize().padding(8).semantics({ contentDescription: l ? "Ders, " + l.sinif + ", " + saat(l.a) : "Ders yılı bitti" }), { contentAlignment: Alignment.Center }, Column({ horizontalAlignment: Alignment.CenterHorizontally }, say(l ? l.sinif : "Bitti", 17, Bold, Color.White), say(l ? saat(l.a) : "Dersler", 11, Medium, Color.White))); },
    rectangular: ctx => { const l = siradaki(ctx.now); return Column(M.fillMaxSize().padding({ horizontal: 18, vertical: 8 }), { verticalArrangement: Arrangement.Center }, say(l ? l.sinif + " " + saat(l.a) : "Ders yılı bitti", ctx.width < 150 ? 14 : 17, Bold, Color.White), l ? say(l.ad, 12, Medium, Color.White) : null); },
  },
};
