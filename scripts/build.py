"""Bundle the Daric local edition into a portable HTML file."""
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'assets'
SOURCE = ROOT / 'src'


def read(path):
    return path.read_text(encoding='utf-8')


def data_uri(filename):
    path = ASSETS / filename
    mime = {'.webp': 'image/webp', '.svg': 'image/svg+xml', '.ttf': 'font/ttf'}[path.suffix]
    return f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode('ascii')


def json_source(name):
    value = read(ROOT / 'content' / name)
    json.loads(value)
    return value.replace('</', '<' + chr(92) + '/')


def build():
    config = json.loads(read(ASSETS / 'manifest.json'))['palace']
    rules = json_source('ruleset.v1.json')
    locale = json_source('fa-IR.json')
    tiles = json.loads(rules)['tiles']
    labels = json.loads(locale)
    if [tile['index'] for tile in tiles] != list(range(20)):
        raise ValueError('The board needs exactly 20 ordered locations')
    for tile in tiles:
        if tile['nameKey'] not in labels:
            raise ValueError(tile['nameKey'])
    for key in ('minis', 'paintings'):
        if len(config[key]) != 24:
            raise ValueError(f'Expected 20 tiles and four seats in {key}')

    html = read(SOURCE / 'index.html')
    styles = ''.join(read(SOURCE / name) for name in ['base.css', 'palace.css'])
    scripts = ''.join(read(SOURCE / name) for name in ['state.js', 'rules.js', 'board.js', 'ui.js'])
    values = {
        'CSS': styles,
        'JS': scripts,
        'F': data_uri(config['body']),
        'N': data_uri(config['display']),
        'garden': data_uri(config['background']),
        'tile': data_uri(config['pattern']),
        'coin': data_uri(config['coin']),
        'MINI': json.dumps([data_uri(name) for name in config['minis']]),
        'ART': json.dumps([data_uri(name) for name in config['paintings']]),
        'RULES': rules,
        'LOCALE': locale,
    }
    for key, value in values.items():
        html = html.replace('@' + key + '@', value)
    if re.search(r'@[a-zA-Z]+@', html):
        raise ValueError('Unresolved placeholder in HTML')
    license_text = read(ASSETS / 'fonts/LICENSE.txt').replace('--', '—')
    html = html.replace('</html>', '<!--' + license_text + '--></html>')
    output = ROOT / 'play/Daric-Palace-Play.html'
    output.parent.mkdir(exist_ok=True)
    temporary = output.with_suffix('.tmp')
    temporary.write_bytes(html.encode('utf-8'))
    temporary.replace(output)
    print('Built', output.name)


if __name__ == '__main__':
    build()
