"""Genera una versión de la web en un solo archivo HTML (CSS, JS e imágenes incrustados).

Uso, desde la carpeta padel/:
    python3 tools/build-single.py dist/matias-pereira-padel.html
"""
import base64
import mimetypes
import pathlib
import re
import sys

root = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else root / "dist" / "matias-pereira-padel.html")

html = (root / "index.html").read_text(encoding="utf-8")

css = (root / "css/styles.css").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="css/styles.css">', "<style>\n" + css + "\n</style>")

for src in re.findall(r'<script src="([^"]+)" defer></script>', html):
    code = (root / src).read_text(encoding="utf-8").replace("</script>", "<\\/script>")
    html = html.replace(f'<script src="{src}" defer></script>', "<script>\n" + code + "\n</script>")


def data_uri(match):
    attr, path = match.group(1), match.group(2)
    file = root / path
    if not file.exists():
        return match.group(0)
    mime = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
    return f'{attr}="data:{mime};base64,{base64.b64encode(file.read_bytes()).decode()}"'


# Imágenes y favicon (no el og:image, que debe ser una URL pública)
html = re.sub(r'(src|href)="(img/[^"]+\.(?:png|jpg|jpeg|svg|webp))"', data_uri, html)

# El enlace al aviso legal apunta a la web publicada cuando exista
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"{out} ({out.stat().st_size // 1024} KB)")
