# 3Ddit

Modelador 3D por gestos para móvil, tableta y PC. Convierte un dibujo vectorial en un sólido trazando líneas y círculos con el dedo. Por Eloi A.A. · [Eloiaasoft](https://eloiaa-hub.github.io/)

**Presentación:** [español](https://eloiaa-hub.github.io/3Ddit/) · [valencià](https://eloiaa-hub.github.io/3Ddit/index-va.html)
**Programa:** https://eloiaa-hub.github.io/3Ddit/3Ddit.html (el botón ES · VA cambia el idioma)
**Manual animado:** [español](https://eloiaa-hub.github.io/3Ddit/manual/) · [valencià](https://eloiaa-hub.github.io/3Ddit/manual/index-va.html)

**Con el dibujo plano**

| Gesto | Resultado |
|---|---|
| Tocar dos puntos | Eje de revolución: la recta que los une, con cualquier inclinación |
| Círculo cerrado o abierto, después del eje | Revolución completa o abierta |
| Línea recta desde dentro del dibujo hacia fuera | Extrusión, según la longitud del trazo |
| Línea horizontal o vertical fuera del dibujo | A la derecha agranda, a la izquierda reduce |
| Mantener pulsada una pieza | La quita o la vuelve a poner |

**Con el 3D hecho**

| Gesto | Modo | Resultado |
|---|---|---|
| Trazo recto fuera de la pieza | Forma | Alejándose agranda, acercándose reduce |
| Círculo | Forma | Cambia el ángulo de giro de la revolución |
| Tocar la pieza y estirar | Deformar | Saca o hunde esa zona, como barro |
| Zigzag sobre la pieza | Deformar | La alisa |
| Arco fuera de la pieza | Deformar | La dobla |
| Espiral de más de una vuelta | Deformar | La retuerce |
| V o U junto a un canto | Deformar | Lo bisela o lo redondea |
| Tocar una cara | Ejes | La apoya en el suelo |
| Arrastrar o hacer un círculo | Ejes | Gira la pieza 90° hacia ese lado |
| Mantener pulsado y trazar una línea | Forma y Deformar | Corta la pieza |
| Doble toque en una cara | Forma y Deformar | La vacía y la deja abierta por ahí |

«Añadir figura» suma o resta un segundo dibujo sobre una cara o en el plano central.

Dos dedos giran y amplían la vista. Tres dedos la desplazan.

- **Modo dibujo:** líneas, arcos, círculos, rectángulos, polígonos y mano alzada, con el dedo.
- **Entrada:** SVG, DXF e imágenes en blanco y negro (PNG, JPG).
- **Proyectos:** se guardan en el navegador o en un archivo `.3ddit` editable.
- **Salida:** STL y OBJ, en milímetros, con la base en Z = 0. El modo «Ejes» decide qué lado queda arriba.

Sin internet: descarga la carpeta y abre `index.html` o `3Ddit.html`. Necesita las carpetas `css`, `js`, `lib` y `manual`.

## Desarrollo

| Archivo | Contenido |
|---|---|
| `js/idioma.js` | Textos en valenciano y cambio de idioma |
| `js/solidos.js` | Operaciones sobre la malla |
| `js/dibujo.js` | Polígonos, importación y ejemplos |
| `js/pieza.js` | Estado, historial y construcción del sólido |
| `js/escena.js` | Escena, cámara y ejes de la pieza |
| `js/gestos.js` | Gestos sobre el dibujo y sobre el 3D |
| `js/lapiz.js` | Modo dibujo |
| `js/entrada.js` | Dedos, ratón y demostraciones |
| `js/interfaz.js` | Botones, proyectos, exportación y arranque |

Son guiones clásicos y se cargan en ese orden, así que funcionan también sin servidor. Al publicar un cambio, sube el número `?v=` de `3Ddit.html` y de `herramientas/paginas.py`. Las librerías van empaquetadas en `lib`:

- `vendor.js`: [three.js](https://threejs.org) 0.180.0 y [polygon-clipping](https://github.com/mfogel/polygon-clipping) 0.15.7 (MIT).
- `manifold.js`: [Manifold](https://github.com/elalish/manifold) 3.3.2 (Apache 2.0), para cortes y uniones exactas.

```
npm i three@0.180.0 polygon-clipping@0.15.7 manifold-3d@3.3.2 esbuild
npx esbuild herramientas/vendor.src.js --bundle --minify --format=iife --global-name=V3 --outfile=lib/vendor.js
npx esbuild herramientas/manifold.src.js --bundle --minify --format=iife --global-name=MF --loader:.wasm=binary '--define:import.meta.url="http://localhost/"' --external:module --external:node:module --platform=browser --outfile=lib/manifold.js
```

Los textos nuevos del programa se escriben en español y se añaden a `js/idioma.js`. La presentación y el manual salen de `herramientas/paginas.py`, con los dos idiomas juntos. Las imágenes se graban con la propia aplicación (hace falta Playwright y Pillow):

```
node herramientas/manual.src.js /tmp/es && python3 herramientas/manual.py /tmp/es
IDIOMA=va node herramientas/manual.src.js /tmp/va && python3 herramientas/manual.py /tmp/va va
node herramientas/portada.src.js /tmp/portada
python3 herramientas/paginas.py
```
