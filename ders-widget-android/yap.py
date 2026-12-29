"""../ders-widget/plan.json + kaynak.js -> widget.js"""
import json, os
d = os.path.dirname(os.path.abspath(__file__))
q = json.load(open(os.path.join(d, '../ders-widget/plan.json'), encoding='utf-8'))
o, p = {}, {'reh': q['reh']}
for g in ('fen6', 'fen7', 'fen8', 'ahlak', 'tyb'):
    p[g] = {}
    for w, h in q[g].items():
        p[g][w] = h.get('dag') or list(h['k'])
        for k, v in h['k'].items(): o.setdefault(k, [v['konu'], v['t'], v['s']])
p['o'] = o
s = open(os.path.join(d, 'kaynak.js'), encoding='utf-8').read().replace('/*PLAN*/', json.dumps(p, ensure_ascii=False, separators=(',', ':')))
open(os.path.join(d, 'widget.js'), 'w', encoding='utf-8').write(s)
print(len(s))
