# 3Ddit

Modelador 3D por gestos para móvil, tableta y PC. Convierte un dibujo vectorial en un sólido trazando líneas y círculos con el dedo. Por Eloi A.A. · [Eloiaasoft](https://eloiaa-hub.github.io/)

**Abrir:** https://eloiaa-hub.github.io/3Ddit/

| Gesto | Resultado |
|---|---|
| Línea vertical u horizontal que atraviesa el dibujo | Eje de revolución |
| Círculo cerrado, después del eje | Revolución completa |
| Círculo abierto, después del eje | Revolución abierta, con el ángulo trazado |
| Línea inclinada desde el dibujo plano hacia fuera | Extrusión, según la longitud del trazo |
| Línea diagonal alrededor del 3D ya hecho | Tira de esa zona como si fuera barro: hacia fuera la saca, hacia la pieza la hunde |
| Línea horizontal o vertical fuera del dibujo | A la derecha agranda, a la izquierda reduce |
| Toque en una pieza | La quita o la vuelve a poner |

Dos dedos giran y amplían la vista. Tres dedos la desplazan.

- **Modo dibujo:** líneas, arcos, círculos, rectángulos, polígonos y mano alzada, con el dedo.
- **Entrada:** SVG, DXF e imágenes en blanco y negro (PNG, JPG).
- **Salida:** STL y OBJ, en milímetros y con Z hacia arriba.

Sin internet: descarga la carpeta y abre `index.html`. Necesita `vendor.js` al lado.

## Desarrollo

`index.html` tiene todo el programa. `vendor.js` reúne [three.js](https://threejs.org) 0.180.0 y [polygon-clipping](https://github.com/mfogel/polygon-clipping) 0.15.7, ambas con licencia MIT. Para rehacerlo:

```
npm i three@0.180.0 polygon-clipping@0.15.7 esbuild
npx esbuild herramientas/vendor.src.js --bundle --minify --format=iife --global-name=V3 --outfile=vendor.js
```
