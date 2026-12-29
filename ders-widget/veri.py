"""Defter Doldur sayfa metinlerinden (d6/d7/d8.txt) ve öğretmenin onaylı planlarından plan.json üretir.
Kullanım: python3 veri.py <metin klasörü> <çıktı>"""
import json, re, sys
src, out = sys.argv[1:3]
ILK = 15  # 28 Aralık 2026 haftası (0 = 14 Eylül 2026)
plan = {}

def baslik(t):
    kucuk = lambda x: x.replace('I', 'ı').replace('İ', 'i').lower()
    return ' '.join(kucuk(w) if w == 'VE' else w[0] + kucuk(w[1:]) for w in t.split())

def bolum(b, bas, *son):
    if bas not in b: return ''
    t = b.split(bas, 1)[1]
    for s in son: t = t.split('\n' + s, 1)[0]
    return t.strip()

SON = ('Sosyal-Duygusal', 'Okur Yazarlık', 'Öğretim Teknikleri', 'Değerler', 'Ölçme', 'Etkinlik', 'Zenginleştirme', 'Destekleme', 'Giriş Yap', 'Farklılaştırma', 'Öğrenme-Öğretme')
for n in '678':
    kod = r'(?:FB\.%s\.\d+\.\d+|F\.8\.\d+\.\d+\.\d+)' % n
    bl = open(f'{src}/d{n}.txt').read().replace('ﬂ', 'fl').replace('ﬁ', 'fi').split('Ders Saati\n')[1:]
    surec = {}
    haftalar = {}
    for i, b in enumerate(bl):
        s = bolum(b, 'Süreç Bileşenleri', *SON)
        for m in re.finditer(r'(%s)\.?\s*(.*?)(?=%s|\Z)' % (kod, kod), s, re.S):
            t = re.sub(r'\s+', ' ', m[2]).strip()
            ad = [x.strip() for x in re.split(r'(?:^|\s)(?:a|b|c|ç|d|e|f)[).] (?=[A-ZÇĞİÖŞÜ])', t) if x.strip()]
            if ad and m[1] not in surec: surec[m[1]] = ad
    for i, b in enumerate(bl):
        if i < ILK: continue
        saat = b.split('\n')[0]
        kaz = bolum(b, 'Öğrenme Çıktısı (Kazanımlar)', 'Süreç Bileşenleri', *SON)
        cik = {m[1]: re.sub(r'\s+', ' ', m[2]).strip() for m in re.finditer(r'(%s)\.?\s*(?=[A-ZÇĞİÖŞÜ])(.*?)(?=\n%s|\Z)' % (kod, kod), kaz, re.S)}
        kodlar = list(dict.fromkeys(re.findall(kod, bolum(b, 'Öğrenme Çıktısı Kodları', 'Öğrenme Çıktısı (Kaz'))))
        if not kodlar: continue
        assert set(kodlar) == set(cik), (n, i, kodlar, cik)
        konu = [re.sub(r'^8\.\d\.\d\.\s*', '', k) for k in bolum(b, 'Konu (İçerik Çerçevesi)', 'Öğrenme Çıktısı').split('\n')]
        ham = bolum(b, 'Konu (İçerik Çerçevesi)', 'Öğrenme Çıktısı').split('\n')
        unite = bolum(b, 'Ünite/Tema/Öğrenme Alanı', 'Konu (').split('\n')
        # Okul temelli planlama '*' saatlerle gösteriliyor; ünite/konu adından çıkar
        otp = lambda l: [x for x in l if 'temelli' not in x.lower().replace('temelli̇', 'temelli')]
        konu, ham = otp(konu), otp(ham)
        unite = re.sub(r'\n(?!\d+\.? ?ÜN)', ' ', '\n'.join(otp(unite))).split('\n')
        def sec(j, k):
            if n == '8':
                for h, kk in zip(ham, konu):
                    if h.startswith(k[2:7]): return kk
            return konu[j] if len(konu) == len(kodlar) else ' / '.join(konu)
        def usec(j, k):
            if len(unite) == 1: return unite[0]
            u = k.split('.')[2]
            nos = list(dict.fromkeys(x.split('.')[2] for x in kodlar))
            return unite[nos.index(u)] if len(unite) == len(nos) else ' / '.join(unite)
        no = [x.replace('(', '').replace(')', '') for x in saat.split('+')]
        dag = []
        for j, x in enumerate(no):
            dag += ['*' if '*' in x else (kodlar[j] if len([y for y in no if '*' not in y]) == len(kodlar) else None)] * int(x.strip('*'))
        assert len(dag) == 4 and None not in dag, (n, i, saat, kodlar)
        haftalar[i] = {'dag': dag, 'sinav': '2. Sınav' in kaz or '1. Sınav' in kaz,
                       'k': {k: {'t': cik[k].replace('Elektirik', 'Elektrik'), 'konu': sec(j, k), 'unite': k.split('.')[2] + '. ünite: ' + baslik(re.sub(r'^\d*\.?\s*ÜNİTE:?\s*', '', usec(j, k))), 's': surec.get(k, [])} for j, k in enumerate(kodlar)}}
    plan['fen' + n] = haftalar

A = {'2.2.1': ('Ahlaki İlke ve Davranışlar', 'Ahlaki ilke ve davranışların birey ve toplum açısından önemini sorgulayabilme', ['Ahlaki ilke ve davranışların önemine yönelik merak ettiği konuları tanımlar.', 'Bu konularda sorular sorar.', 'Bilgi toplar.', 'Topladığı bilgilerin doğruluğunu değerlendirir.', 'Birey ve toplum açısından önemine yönelik çıkarım yapar.']),
 '2.2.2': ('Olayları Ortak Fayda Temelinde Çözümleme', 'Günlük yaşamda karşılaştığı bir sorunu ortak fayda temelinde çözebilme', ['Günlük yaşamda karşılaştığı sorunu tanımlar.', 'Sorunun nedenlerini ve sonuçlarını özetler.', 'Gözlem ve deneyimlerine dayanarak çözüm yolları ile ilgili tahminlerde bulunur.', 'Ortak fayda temelinde farklı çözüm yollarıyla ilgili akıl yürütür.', 'Ortaya koyulan farklı çözüm yollarını değerlendirir.']),
 '2.3.1': ('Ortak Yaşamda Gerekli Olan Kurallar', 'Toplumsal yaşam için gerekli ihtiyaçları ve bunların karşılanmasına yönelik faaliyetleri özetleyebilme', ['Ortak yaşamın ortaya çıkardığı temel gereksinimleri belirler.', 'Bu gereksinimlerin karşılanmasına katkıda bulunan devlet kurumları ile STK’leri alanlarına göre sınıflandırır.', 'Yardımlaşma ve dayanışmanın önemini örnekler üzerinden yorumlar.']),
 '2.3.2': ('Topluma Hizmet', 'Vatandaş olarak topluma hizmet çalışmalarına katkıda bulunabilme', ['Çevresinde katkıda bulunabileceği topluma hizmet çalışmalarını sorgular.', 'Grup üyeleriyle etkili iletişim kurar.', 'Grup üyeleriyle görev paylaşımı yapar.', 'Topluma hizmet çalışmalarıyla ilgili fikirler üretir.', 'Fikirlerini grup içinde tartışır ve müzakere eder.', 'Uygulanabilir bulduğu fikirlerden birini gerçekleştirmek için harekete geçer.']),
 '2.4.1': ('Sorunlar ve Çözümler', 'Yakın çevresindeki ortak sorunların çözümüne ve toplumsal gereksinimlerin karşılanmasına yönelik fikir üretebilme', ['Yakın çevresinde karşılaştığı toplumsal sorunları ve ihtiyaçları gözlemleyerek fark eder.', 'Daha önce uygulanmış çözüm yollarını inceler.', 'Etkin rol alabileceği özgün fikirler geliştirir.']),
 '2.4.2': ('Vatandaşlıkla İlgili Güncel Konular', 'Vatandaşlıkla ilgili güncel konulara ilişkin kanıta dayalı ürün oluşturabilme', ['Kanıtları inceleyerek vatandaşlıkla ilgili güncel bir konuya ilişkin çıkarımda bulunur.', 'Kendi düşüncelerini yansıtan bir ürün oluşturur.', 'Oluşturduğu ürünü paylaşır.'])}
TEMA = {'2': '2. tema: Toplumsal Yaşamda Ahlak ve Değerler', '3': '3. tema: Birlikte Yaşamak ve Sorumluluklarımız', '4': '4. tema: Vatandaşlık Bilinci ve Toplumsal Sorumluluk'}
AH = {15: ['2.2.1'], 16: ['2.2.2'], 17: ['2.2.2'], 21: ['2.2.2'], 22: ['2.2.2'], 23: ['2.3.1'], 24: ['2.3.1'], 26: ['2.3.1'], 27: ['2.3.2'], 28: ['2.3.2'], 29: ['2.3.2'], 30: ['2.3.2'], 31: ['2.3.2', '2.4.1'], 32: ['2.4.1'], 33: ['2.4.1'], 34: ['2.4.1'], 35: ['2.4.2'], 36: ['2.4.2'], 37: ['2.4.2'], 38: ['2.4.2']}
plan['ahlak'] = {w: {'k': {'AVE.' + c: {'t': A[c][1], 'konu': A[c][0], 'unite': TEMA[c[2]], 's': A[c][2]} for c in cs}} for w, cs in AH.items()}

U = {'3': '3. ünite: Öğrenmeyi Öğrenme', '4': '4. ünite: Problem Çözme ve Karar Verme', '5': '5. ünite: Eleştirel Düşünme'}
T = {15: [('3.1', 'Öğrenme stratejilerini ayırt eder.', ['Dikkat, tekrar, anlamlandırma, yürütücü biliş ve duyuşsal stratejilere değinilir.'])],
 16: [('3.2', 'Kendine uygun öğrenme stratejisini seçer.', [])], 17: [('3.3', 'Kendine uygun öğrenme stratejilerini test eder.', [])], 18: [('3.4', 'Çalışma ve öğrenme taktiklerini etkin olarak kullanır.', [])],
 21: [('3.5', 'Öğrendiği yeni bilgi ile önceki bilgilerini ilişkilendirir.', [])], 22: [('3.6', 'İhtiyaç duyduğu bilgiye ulaşmanın yollarını sunar.', ['İslam dininin ilk emrinin “Oku” olduğu vurgulanıp bilgiye verdiği önem belirtilir.'])],
 23: [('3.7', 'Ulaştığı bilgileri günlük hayatta kullanır.', ['Güncel haberleri takip etmenin günlük hayattaki etkisine değinilir.', 'Harita okuma, fiyat karşılaştırması yapma ve toplu taşımayı kullanma becerilerinin önemi üzerinde durulur.'])],
 24: [('3.8', 'Bilginin doğruluğunu teyit etmede bilgi iletişim teknolojilerinin önemini tartışır.', ['Doğru bilgiye ulaşma şekilleri üzerinde durulur.', 'Genel ağdaki her bilginin doğru olmadığı, resmî kaynaklardan bilgi edinmenin önemi üzerinde durulur.', 'Doğru bilginin hayata etkileriyle ilgili ayet, hadis, atasözü ve vecizeler üzerinde durulur.'])],
 26: [('3.9', 'Bilgi iletişim teknolojilerini kullanarak problemlere farklı çözümler üretir.', [])], 27: [('3.10', 'Kendi öğrenme şeklini keşfeder.', ['Öğrenme şeklinin kişiden kişiye farklılık gösterdiği üzerinde durulur, öğrencilerin kendi öğrenme şekillerini keşfetmeleri desteklenir.'])],
 28: [('4.1', 'Günlük yaşam içinde karşılaşılan problemleri tanımlar.', [])], 29: [('4.2', 'Günlük yaşamda karşılaşılan problemlere ilişkin bilgi toplar.', []), ('4.3', 'Günlük yaşamda karşılaşılan problemlere yönelik alternatif çözüm yolları belirler.', [])],
 30: [('4.4', 'Problemlere bulduğu çözümlerin avantaj ve dezavantajlarını değerlendirir.', []), ('4.5', 'Problemlere bulduğu çözümlere karar verme sürecinde dikkat edilmesi gereken unsurları belirler.', [])],
 31: [('4.6', 'Problemlere bulduğu çözümlere yönelik karar verme sürecindeki riskleri, sonuçları bakımından değerlendirir.', [])],
 32: [('4.7', 'Çözüm yolları arasından uygun çözümü seçer.', []), ('4.8', 'Problem çözümüne yönelik karar verme sürecinde ön yargı ve yanılgıları ayırt eder.', [])], 33: [('4.9', 'Problem çözümüne yönelik alınan kararların olası sonuçlarını fark eder.', [])],
 34: [('5.1', 'Farklı düşünme biçimlerini örneklerle açıklar.', ['Analitik, bütünleştirmeci, eleştirel, empatik düşünme biçimleri üzerinde durulur.'])], 35: [('5.2', 'Düşünmeyi etkileyen bilişsel ön yargıları fark eder.', [])], 36: [('5.3', 'Eleştirel düşünmeyi tanımlar.', [])],
 37: [('5.4', 'Eleştirel düşünmenin önemini tartışır.', ['İslam dininin eleştirel düşünmeye verdiği değer, akletme, tefekkür gibi kavramlar üzerinden açıklanır.', 'Türk İslam tarihinden konu ile ilgili örneklere yer verilir.'])], 38: [('5.5', 'Eleştirel düşünmenin temel ilke ve yöntemlerini açıklar.', [])], 39: [('5.6', 'Eleştirel düşünmede akıl yürütme yöntemlerini kullanır.', ['Tümdengelim, tümevarım gibi yöntemler ele alınır.'])]}
plan['tyb'] = {w: {'k': {'TYB.1.' + c: {'t': t, 'konu': U[c[0]].split(': ')[1], 'unite': U[c[0]], 's': s} for c, t, s in l}} for w, l in T.items()}
plan['reh'] = {'12': 'Akran iletişimi, zorbalığı fark etme ve destek isteme yolları', '1': 'İlk dönem hedeflerinin gözden geçirilmesi ve dönem sonu rehberlik raporu', '2': 'İkinci dönem hedeflerinin belirlenmesi ve LGS hazırlık planının güncellenmesi', '3': 'Sınav kaygısıyla baş etme, zaman yönetimi ve deneme sonuçlarını değerlendirme', '4': 'Lise türlerini ve ilgi alanlarına uygun eğitim seçeneklerini tanıma', '5': 'LGS öncesi hazırlık, sağlıklı çalışma alışkanlıkları ve veli bilgilendirmesi', '6': 'Liseye geçiş ve tercih sürecine yönelik bilgilendirme, yıl sonu değerlendirmesi'}
SENLIK = {'t': 'Fen, Mühendislik ve Girişimcilik Uygulamaları', 'konu': 'Yıl Sonu Bilim Şenliği', 'unite': 'Fen, mühendislik ve girişimcilik', 's': []}
for w in (37, 38, 39): plan['fen8'][w] = {'dag': ['Şenlik'] * 4, 'sinav': False, 'k': {'Şenlik': SENLIK}}
# İki ünitelik haftalarda kaynak satırları karışık; ad, tek ünitelik haftalardan alınır
for g in ('fen6', 'fen7', 'fen8'):
    no = lambda k: k.split('.')[2]
    ad = {}
    for h in plan[g].values():
        if len({no(k) for k in h['k'] if '.' in k}) == 1:
            for k, v in h['k'].items(): ad[no(k)] = min(ad.get(no(k), v['unite']), v['unite'], key=len)
    for h in plan[g].values():
        for k, v in h['k'].items():
            if '.' in k: v['unite'] = ad[no(k)]
json.dump(plan, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
for g in ('fen6', 'fen7', 'fen8'):
    for w, h in plan[g].items():
        print(g, w, h['dag'], 'SINAV' if h['sinav'] else '')
        for k, v in h['k'].items(): print('   ', k, '|', v['unite'], '|', v['konu'], '|', v['t'][:50], '|', len(v['s']), (v['s'] or ['-'])[-1][:70])
