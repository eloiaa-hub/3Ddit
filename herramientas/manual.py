# Convierte los fotogramas de manual.src.js en animaciones WebP: python3 herramientas/manual.py carpeta [va]
import sys, pathlib
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
sal = pathlib.Path(__file__).parent.parent / 'manual' / 'img' / ('va' if sys.argv[2:] == ['va'] else '')
def una(d):
    f = [Image.open(x).convert('RGB') for x in sorted(d.glob('*.png'))]
    dur = [70] * len(f); dur[0] = 600; dur[-1] = 1800
    f[0].save(sal / f'{d.name}.webp', save_all=True, append_images=f[1:], duration=dur, loop=0, quality=62, method=4, minimize_size=False, kmax=40)
    f[int((d / 'poster.txt').read_text())].save(sal / f'{d.name}-fija.webp', quality=70)
    return d.name, len(f), (sal / f'{d.name}.webp').stat().st_size // 1024
if __name__ == '__main__':
    sal.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor() as p:
        for r in p.map(una, sorted(x for x in pathlib.Path(sys.argv[1]).iterdir() if x.is_dir())): print(*r, 'KB')
