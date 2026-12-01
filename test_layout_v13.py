from pathlib import Path
from lxml import html
import re,json
p=Path('output/tempo_adrien_v2');s=(p/'Le_tempo_Adrien.html').read_text();r=html.fromstring(s)
ids=r.xpath('//@id');assert len(ids)==len(set(ids))
assert not r.xpath('//video')
assert not re.search(r'__[A-Z_]+__',s)
world=r.get_element_by_id('officeWorld');assert world.get('aria-hidden')=='true';assert world.xpath('./img')[0].get('src').startswith('data:image/webp;base64,')
assert r.get_element_by_id('mute').getparent().getparent().get('id')=='play'
assert r.get_element_by_id('score').getparent().getparent().getparent().get('id')=='play'
css=(p/'style.css').read_text();assert css.count('{')==css.count('}')
# Desktop, tablet portrait/landscape and compact phone: match the fullscreen CSS sizing.
def bounds(w,h):
 if w>h and h<=620:return w*.59,h-98
 if (w<=600 and h>=621) or (w<=850 and h>=w):return w*1.16,max(h,568 if h<=740 else 720)-(285 if h<=740 else 335)-(103 if h<=740 else 105)
 if w<=1000:return w*.92,h-263
 if w<=1250:return w*.76,h-171
 return min(w*.72,1120),max(h,660)-175
for w,h in [(320,568),(390,844),(844,390),(768,1024),(1024,768),(1180,820),(1440,900),(1920,1080)]:
 width,height=bounds(w,h);native=round(900*height/width);assert native>=280,(w,h,native)
 # No control button narrower than a comfortable touch target on supported touch layouts.
 keyswidth=width*.74444
 keywidth=keyswidth/5-6
 assert keywidth>=44 or w>=1001,(w,h,keywidth)
 print(f'{w}x{h}: track {width:.0f}x{height:.0f}, logical canvas 900x{native}, controls {keywidth:.1f}px')
# Intro lane cues still lie on their proper perspective centre lines.
for e in r.xpath('//*[@data-hero-lane]'):
 lane=int(e.get('data-hero-lane'));y=float(e.get('cy'));expected=220+(lane-2)*21.6+([93,157,220,283,347][lane]-(220+(lane-2)*21.6))*(y-15)/205
 assert abs(float(e.get('cx'))-expected)<.001
print('DOM hierarchy, unique IDs, embedded room, no stock video, floating actions and cue alignment verified.')
