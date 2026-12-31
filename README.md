# 3Ddit

Modelador 3D por gestos para móvil, tableta y PC. Convierte un dibujo vectorial en un sólido trazando líneas y círculos con el dedo. Por Eloi A.A. · [Eloiaasoft](https://eloiaa-hub.github.io/)

**Abrir:** https://eloiaa-hub.github.io/3Ddit/

**Con el dibujo plano**

| Gesto | Resultado |
|---|---|
| Línea vertical u horizontal que atraviesa el dibujo | Eje de revolución |
| Círculo cerrado o abierto, después del eje | Revolución completa o abierta |
| Línea inclinada desde el dibujo hacia fuera | Extrusión, según la longitud del trazo |
| Línea horizontal o vertical fuera del dibujo | A la derecha agranda, a la izquierda reduce |
| Toque en una pieza | La quita o la vuelve a poner |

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
| Mantener pulsado y trazar una línea | Los dos | Corta la pieza |
| Doble toque en una cara | Los dos | La vacía y la deja abierta por ahí |

«Añadir figura» suma o resta un segundo dibujo sobre una cara o en el plano central.

Dos dedos giran y amplían la vista. Tres dedos la desplazan.

- **Modo dibujo:** líneas, arcos, círculos, rectángulos, polígonos y mano alzada, con el dedo.
- **Entrada:** SVG, DXF e imágenes en blanco y negro (PNG, JPG).
- **Proyectos:** se guardan en el navegador o en un archivo `.3ddit` editable.
- **Salida:** STL y OBJ, en milímetros y con Z hacia arriba.

Sin internet: descarga la carpeta y abre `index.html`. Necesita `vendor.js`, `manifold.js` y `solidos.js` al lado.

## Desarrollo

`index.html` tiene la interfaz y los gestos. `solidos.js` tiene las operaciones sobre la malla. Las librerías van empaquetadas:

- `vendor.js`: [three.js](https://threejs.org) 0.180.0 y [polygon-clipping](https://github.com/mfogel/polygon-clipping) 0.15.7 (MIT).
- `manifold.js`: [Manifold](https://github.com/elalish/manifold) 3.3.2 (Apache 2.0), para cortes y uniones exactas.

```
npm i three@0.180.0 polygon-clipping@0.15.7 manifold-3d@3.3.2 esbuild
npx esbuild herramientas/vendor.src.js --bundle --minify --format=iife --global-name=V3 --outfile=vendor.js
npx esbuild herramientas/manifold.src.js --bundle --minify --format=iife --global-name=MF --loader:.wasm=binary '--define:import.meta.url="http://localhost/"' --external:module --external:node:module --platform=browser --outfile=manifold.js
```
