"""Bundle the local, buildless site as one portable HTML file."""
from base64 import b64encode
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parent
site = root / 'site'
out = Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'WOO.html'
mime = {'.png': 'image/png', '.wav': 'audio/wav', '.mp3': 'audio/mpeg'}

def inline_asset(match):
    path = site / match[1]
    content = b64encode(path.read_bytes()).decode('ascii')
    return f'data:{mime[path.suffix]};base64,{content}'

html = (site / 'index.html').read_text(encoding='utf8')
html = re.sub(r'<link rel="preload"[^>]*>', '', html)
html = re.sub(r'<link rel="stylesheet"[^>]*>',
              lambda _: '<style>' + (site / 'style.css').read_text(encoding='utf8') + '</style>', html)
html = re.sub(r'<script src="(\w+\.js)[^"]*"></script>',
              lambda m: '<script>\n' + (site / m[1]).read_text(encoding='utf8') + '\n</script>', html)
html = re.sub(r'([\w-]+\.(?:png|mp3|wav))(?:\?v=\d+)?', inline_asset, html)
assert '<script src=' not in html
for suffix, kind in mime.items():
    assert html.count('data:' + kind + ';base64,') == len(list(site.glob('*'+suffix))), kind
out.write_bytes(html.encode('utf8'))
print(f'Built {out} ({out.stat().st_size:,} bytes)')
