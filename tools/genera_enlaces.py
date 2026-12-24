"""Genera la vista previa de WhatsApp: una imagen y una página de enlace por agencia.
Uso (desde la raíz del repo): python3 tools/genera_enlaces.py
Volver a ejecutarlo cada vez que cambie cliente.html. Requiere playwright y Pillow."""
import io, re, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image

R = pathlib.Path(__file__).resolve().parent.parent
BASE = 'https://coodinadorgenref-gc.github.io/TALLER-SERVICIO/'
TITULO = 'Taller de servicio'
DESC = 'Taller de motocicletas: servicios preventivos, servicios correctivos, reparación, diagnóstico. Revisa y autoriza tu orden en línea.'
SUB = 'Servicio y reparación de motocicletas.'
AGENCIAS = re.findall(r"'([^']+)'", re.search(r'AGENCIAS_TALLER=\[(.*?)\];', (R / 'js/data.js').read_text()).group(1))
NOMBRES = {'CARABELA V1': 'Carabela Valladolid'}
ACENTOS = {'Cancun': 'Cancún', 'Tizimin': 'Tizimín', 'Piste': 'Pisté', 'Uman': 'Umán'}

slug = lambda a: re.sub(r'[^a-z0-9]+', '-', a.lower()).strip('-')
nombre = lambda a: NOMBRES.get(a) or ' '.join(ACENTOS.get(p, p) for p in a.title().split())
logo = lambda a: 'bajaj' if 'BAJAJ' in a or 'PISTE MUEBLES' in a else 'suzuki' if 'SUZUKI' in a else 'vento' if 'VENTO' in a else 'carabela'

def pagina(plantilla, url, img):
    for prop, val in (('og:title', TITULO), ('og:description', DESC), ('og:url', url), ('og:image', img)):
        plantilla = re.sub(rf'(<meta property="{prop}" content=")[^"]*', lambda m: m.group(1) + val, plantilla)
    return re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + DESC, plantilla)

def lamina(titulo, marca):
    lg = f'<img src="{(R / f"img/og-logos/logo-{marca}.png").as_uri()}" style="position:absolute;left:72px;top:64px;max-width:460px;height:110px;object-fit:contain;object-position:left">' if marca else ''
    return f'''<meta charset="utf-8"><body style="margin:0;width:1200px;height:630px;background:#fff;font-family:Inter,'DejaVu Sans',sans-serif;overflow:hidden;position:relative;color:#0F172A">{lg}
<div style="position:absolute;left:72px;top:230px;width:580px;font-size:62px;line-height:1.1;font-weight:800">{titulo}</div>
<div style="position:absolute;left:72px;top:466px;width:520px;font-size:30px;line-height:1.35;color:#475569">{SUB}</div>
<div style="position:absolute;right:0;top:135px;width:500px;height:320px;overflow:hidden"><img src="{(R / 'img/moto.png').as_uri()}" style="position:absolute;width:740px;left:-8px;top:0"></div>
<div style="position:absolute;left:0;bottom:0;width:1200px;height:20px;background:#057857"></div>'''

base = (R / 'cliente.html').read_text()
tmp = R / 'tools/_lamina.html'
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={'width': 1200, 'height': 630})
    def foto(html, destino):
        tmp.write_text(html); g.goto(tmp.as_uri()); g.wait_for_load_state('networkidle')
        Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(R / destino, quality=90, optimize=True)
    foto(lamina(TITULO, None), 'img/og-taller.jpg')
    for a in AGENCIAS:
        s = slug(a)
        foto(lamina('Servicio de ' + nombre(a), logo(a)), f'img/og-{s}.jpg')
        (R / f'cliente-{s}.html').write_text(pagina(base, f'{BASE}cliente-{s}.html', f'{BASE}img/og-{s}.jpg'))
    b.close()
tmp.unlink()
# Página genérica (enlaces ya enviados) e inicio
(R / 'cliente.html').write_text(pagina(base, BASE + 'cliente.html', BASE + 'img/og-taller.jpg'))
(R / 'index.html').write_text(pagina((R / 'index.html').read_text(), BASE, BASE + 'img/og-taller.jpg'))
print(len(AGENCIAS), 'agencias')
