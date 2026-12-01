from pathlib import Path
import json,base64
p=Path(__file__).resolve().parent
b='data:image/webp;base64,'+base64.b64encode((p/'bureau.webp').read_bytes()).decode()
audio={f.stem:'data:audio/mpeg;base64,'+base64.b64encode(f.read_bytes()).decode() for f in (p/'audio').glob('*.mp3')}
s=(p/'index.template.html').read_text(encoding='utf-8')
room='data:image/webp;base64,'+base64.b64encode((p/'open_space_equipe.webp').read_bytes()).decode()
values={'__ROOM__':room,'__INTEGRATION__':(p/'integration.json').read_text(encoding='utf-8'),'__PDF_VENDOR__':(p/'vendor/pdf-lib.min.js').read_text(encoding='utf-8'),'__PDF_EXPORT__':(p/'export_pdf.js').read_text(encoding='utf-8'),'__STYLE__':(p/'style.css').read_text(encoding='utf-8').replace('__BACKGROUND_CSS__',b),'__CONTENT__':(p/'content.json').read_text(encoding='utf-8'),'__AUDIO__':json.dumps(audio),'__BACKGROUND__':json.dumps(b),'__CUP__':json.dumps('data:image/webp;base64,'+base64.b64encode((p/'tasse.webp').read_bytes()).decode()),'__POT__':json.dumps('data:image/webp;base64,'+base64.b64encode((p/'pot.webp').read_bytes()).decode()),'__DESK__':(p/'desk_original.js').read_text(encoding='utf-8'),'__ENGINE__':(p/'engine.js').read_text(encoding='utf-8'),'__HISTORY__':(p/'score_history.js').read_text(encoding='utf-8'),'__APP__':(p/'app.js').read_text(encoding='utf-8')}
for k,v in values.items():s=s.replace(k,v)
(p/'Le_tempo_Adrien.html').write_text(s,encoding='utf-8')
print('Jeu reconstruit.')
