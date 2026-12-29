"""sablon.html + plan.json -> index.html"""
import os
d = os.path.dirname(os.path.abspath(__file__))
o = lambda f: open(os.path.join(d, f), encoding='utf-8').read()
open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(o('sablon.html').replace('/*PLAN*/', o('plan.json').replace('<', '\\u003c')))
