"""../ders-widget/plan.json + anlat.json + kaynak.js -> widget.js

Widget dosyası en çok 64 KB olabildiği için kazanım metinleri kayıpsız sıkıştırılır: sık geçen
parçaların yerini Kiril harfleri alır, widget açılırken geri yazılır (kaynak.js: PLAN.o)."""
import json, os, collections, hashlib
d = os.path.dirname(os.path.abspath(__file__))
oku = lambda n: json.load(open(os.path.join(d, n), encoding='utf-8'))
q, ek = oku('../ders-widget/plan.json'), oku('anlat.json')   # anlat: planda az açıklaması olan kazanımlara eklenen adımlar
o, p = {}, {'reh': q['reh'], 'rehAdim': ek['reh']}
for g in ('fen6', 'fen7', 'fen8', 'ahlak', 'tyb'):
    p[g] = {}
    for w, h in q[g].items():
        p[g][w] = h.get('dag') or list(h['k'])
        for k, v in h['k'].items(): o.setdefault(k, [v['konu'], v['t'], [x.replace(' .', '.') for x in v['s']] + ek.get(k, [])])

def sikistir(s, n=280):
    b, tablo = lambda x: len(x.encode()), []
    for i in range(n):
        say = collections.Counter(s[a:a + u] for u in range(2, 25) for a in range(len(s) - u))
        en, kaz = None, 8
        for x, c in say.items():
            k = (c * (b(x) - 2)) - b(x) - 1
            if k > kaz and '\n' not in x and '"' not in x and '\\' not in x:
                c = s.count(x); k = c * (b(x) - 2) - b(x) - 1
                if k > kaz: en, kaz = x, k
        if not en: break
        s = s.replace(en, chr(0x410 + i)); tablo.append(en)
    return s, tablo

ham = json.dumps(o, ensure_ascii=False, separators=(',', ':'))
assert not any(0x400 <= ord(c) < 0x530 or c in '`|' for c in ham)
onb, iz = os.path.join(d, '.sikisik.json'), hashlib.sha256(ham.encode()).hexdigest()   # metin değişmediyse tabloyu yeniden kurma
eski = json.load(open(onb, encoding='utf-8')) if os.path.exists(onb) else {}
if eski.get('iz') == iz: s, tablo = eski['s'], eski['tablo']
else:
    s, tablo = sikistir(ham)
    json.dump({'iz': iz, 's': s, 'tablo': tablo}, open(onb, 'w', encoding='utf-8'), ensure_ascii=False)
ac = s
for i in range(len(tablo) - 1, -1, -1): ac = ac.replace(chr(0x410 + i), tablo[i])
assert ac == ham and not any('|' in t or '`' in t for t in tablo)
esc = lambda x: x.replace('\\', '\\\\').replace('${', '\\${')
plan = json.dumps(p, ensure_ascii=False, separators=(',', ':'))
out = open(os.path.join(d, 'kaynak.js'), encoding='utf-8').read().replace('\n  ', '\n').replace('/*PLAN*/', plan).replace('/*TABLO*/', '`' + esc('|'.join(tablo)) + '`').replace('/*METIN*/', '`' + esc(s) + '`')
open(os.path.join(d, 'widget.js'), 'w', encoding='utf-8').write(out)
print(len(ham.encode()), '->', len(s.encode()) + len('|'.join(tablo).encode()), 'widget.js', len(out.encode()))
