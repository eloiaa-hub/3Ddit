# Escribe la página de presentación y el manual en español y valenciano: python3 herramientas/paginas.py
import pathlib
from PIL import Image
raiz = pathlib.Path(__file__).parent.parent
WEB, V = 'https://eloiaa-hub.github.io/3Ddit/', 4

# ---- Manual: (apartado, título, texto, [(animación, título, texto, modo)]), con cada texto en (español, valenciano) ----
F, D, E, FD = ('Forma', 'Forma'), ('Deformar', 'Deformar'), ('Ejes', 'Eixos'), ('Forma o Deformar', 'Forma o Deformar')
MANUAL = [
 ('dibujar', ('Dibujar', 'Dibuixar'), ('Pulsa el lápiz, o «Nuevo» para empezar con el lienzo en blanco.', 'Prem el llapis, o «Nou» per a començar amb el llenç en blanc.'), [
  ('dibujar-figuras', ('Figuras cerradas', 'Figures tancades'), ('Traza un rectángulo, un círculo o un polígono sin levantar el dedo. Una figura dentro de otra abre un hueco. Al acabar, «Pasar a 3D».', 'Traça un rectangle, un cercle o un polígon sense alçar el dit. Una figura dins d’una altra obri un forat. En acabar, «Passar a 3D».'), None),
  ('dibujar-lineas', ('Líneas y arcos', 'Línies i arcs'), ('Empieza cada trazo donde acabó el anterior. Cuando el contorno se cierra, se rellena.', 'Comença cada traç on ha acabat l’anterior. Quan el contorn es tanca, s’ompli.'), None),
  ('quitar-pieza', ('Poner y quitar piezas', 'Posar i llevar peces'), ('Con el dibujo listo, mantén el dedo quieto sobre una pieza para quitarla o volver a ponerla.', 'Amb el dibuix preparat, mantín el dit quiet sobre una peça per a llevar-la o tornar a posar-la.'), None)]),
 ('dar-volumen', ('Dar volumen', 'Donar volum'), ('Con el dibujo plano, un trazo lo convierte en 3D.', 'Amb el dibuix pla, un traç el convertix en 3D.'), [
  ('extrusion', ('Extrusión', 'Extrusió'), ('Línea recta que empieza dentro del dibujo y sale hacia fuera. Cuanto más larga, más fondo.', 'Línia recta que comença dins del dibuix i ix cap a fora. Com més llarga, més fons.'), None),
  ('revolucion-eje', ('Revolución completa', 'Revolució completa'), ('Toca dos puntos: la recta que los une es el eje de giro. Después, un círculo cerrado.', 'Toca dos punts: la recta que els unix és l’eix de gir. Després, un cercle tancat.'), None),
  ('eje-inclinado', ('Eje inclinado', 'Eix inclinat'), ('Los dos puntos pueden ir en cualquier dirección. Cerca de una esquina, el toque va a la esquina exacta. Tocar otra vez el mismo punto lo quita.', 'Els dos punts poden anar en qualsevol direcció. Prop d’un cantó, el toc va al cantó exacte. Tocar una altra vegada el mateix punt el lleva.'), None),
  ('revolucion-abierta', ('Revolución abierta', 'Revolució oberta'), ('Con el eje puesto, deja el círculo sin cerrar. La pieza gira el mismo ángulo que traces.', 'Amb l’eix posat, deixa el cercle sense tancar. La peça gira el mateix angle que traces.'), None),
  ('escala-dibujo', ('Tamaño del dibujo', 'Grandària del dibuix'), ('Línea horizontal o vertical fuera del dibujo. A la derecha agranda y a la izquierda reduce.', 'Línia horitzontal o vertical fora del dibuix. A la dreta engrandix i a l’esquerra reduïx.'), None)]),
 ('forma', ('Forma', 'Forma'), ('Cambios que afectan a la pieza entera.', 'Canvis que afecten la peça sencera.'), [
  ('tamano', ('Tamaño', 'Grandària'), ('Recta fuera de la pieza. Si te alejas, se agranda. Si te acercas, se reduce.', 'Recta fora de la peça. Si t’allunyes, s’engrandix. Si t’acostes, es reduïx.'), F),
  ('circulo-3d', ('Ángulo de giro', 'Angle de gir'), ('En una pieza de revolución, un círculo cambia cuánto gira.', 'En una peça de revolució, un cercle canvia quant gira.'), F),
  ('cortar', ('Cortar', 'Tallar'), ('Mantén el dedo quieto un momento y, sin soltar, traza la línea. «El otro lado» te da el trozo contrario.', 'Mantín el dit quiet un moment i, sense soltar, traça la línia. «L’altre costat» et dona el tros contrari.'), FD),
  ('vaciar', ('Vaciar', 'Buidar'), ('Doble toque en la cara que quieras dejar abierta. Luego puedes ajustar la pared.', 'Doble toc en la cara que vulgues deixar oberta. Després pots ajustar la paret.'), FD)]),
 ('deformar', ('Deformar', 'Deformar'), ('La pieza se trabaja como si fuera barro. Pulsa antes el botón «Deformar».', 'La peça es treballa com si fora fang. Prem abans el botó «Deformar».'), [
  ('estirar-fuera', ('Estirar hacia fuera', 'Estirar cap a fora'), ('Toca la pieza y arrastra ese punto. «Zona» dice cuánta superficie se mueve con él.', 'Toca la peça i arrossega eixe punt. «Zona» diu quanta superfície es mou amb ell.'), D),
  ('estirar-dentro', ('Hundir', 'Afonar'), ('Toca la pieza y arrastra hacia dentro.', 'Toca la peça i arrossega cap a dins.'), D),
  ('simetria', ('Simetría', 'Simetria'), ('Con «Simetría» encendida, cada tirón se repite en el lado opuesto.', 'Amb «Simetria» encesa, cada estirada es repetix en el costat oposat.'), D),
  ('alisar', ('Alisar', 'Allisar'), ('Zigzag sobre la zona que quieras suavizar.', 'Ziga-zaga sobre la zona que vulgues suavitzar.'), D),
  ('doblar', ('Doblar', 'Doblegar'), ('Un arco fuera de la pieza. Cuanto más curvo, más se dobla.', 'Un arc fora de la peça. Com més corb, més es doblega.'), D),
  ('retorcer', ('Retorcer', 'Retòrcer'), ('Una espiral de más de una vuelta. Más vueltas, más torsión.', 'Una espiral de més d’una volta. Més voltes, més torsió.'), D),
  ('biselar', ('Biselar', 'Bisellar'), ('Una V con la punta en un canto.', 'Una V amb la punta en un cantell.'), D),
  ('redondear', ('Redondear', 'Arredonir'), ('Una U con el fondo en un canto.', 'Una U amb el fons en un cantell.'), D),
  ('anadir-figura', ('Añadir una figura', 'Afegir una figura'), ('Pulsa «Añadir figura», toca una cara, dibuja y elige «Sumar» o «Restar». Si tocas fuera de la pieza, dibujas en su plano central: así se hace un asa.', 'Prem «Afegir figura», toca una cara, dibuixa i tria «Sumar» o «Restar». Si toques fora de la peça, dibuixes en el seu pla central: així es fa una ansa.'), D)]),
 ('ejes', ('Ejes: qué lado queda arriba', 'Eixos: quin costat queda dalt'), ('Pulsa «Ejes» antes de exportar. La flecha Z marca el lado que saldrá hacia arriba en el STL y el OBJ. La forma de la pieza no cambia.', 'Prem «Eixos» abans d’exportar. La fletxa Z marca el costat que eixirà cap amunt en l’STL i l’OBJ. La forma de la peça no canvia.'), [
  ('ejes-apoyar', ('Apoyar en una cara', 'Recolzar en una cara'), ('Toca una cara y pasa a ser la base.', 'Toca una cara i passa a ser la base.'), E),
  ('ejes-volcar', ('Volcar', 'Bolcar'), ('Arrastra hacia abajo para volcarla hacia ti, o hacia arriba para volcarla hacia atrás.', 'Arrossega cap avall per a bolcar-la cap a tu, o cap amunt per a bolcar-la cap arrere.'), E),
  ('ejes-girar', ('Girar', 'Girar'), ('Arrastra a la derecha o a la izquierda para girarla sobre su base.', 'Arrossega a la dreta o a l’esquerra per a girar-la sobre la seua base.'), E),
  ('ejes-rodar', ('Rodar', 'Rodar'), ('Un círculo la tumba hacia el lado en que giras el dedo.', 'Un cercle la tomba cap al costat en què gires el dit.'), E)]),
 ('vista', ('Mover la vista', 'Moure la vista'), ('Solo cambia cómo ves la pieza. En el PC: botón derecho para girar, Mayús y botón derecho para desplazar, rueda para ampliar.', 'Només canvia com veus la peça. En el PC: botó dret per a girar, Majúscules i botó dret per a desplaçar, roda per a ampliar.'), [
  ('vista-girar', ('Girar la vista', 'Girar la vista'), ('Dos dedos en la misma dirección.', 'Dos dits en la mateixa direcció.'), None),
  ('vista-ampliar', ('Ampliar y alejar', 'Ampliar i allunyar'), ('Separa dos dedos para acercarte y júntalos para alejarte.', 'Separa dos dits per a acostar-te i ajunta’ls per a allunyar-te.'), None),
  ('vista-desplazar', ('Desplazar', 'Desplaçar'), ('Tres dedos a la vez.', 'Tres dits alhora.'), None)])]
MAS = [('Después de cada gesto puedes escribir la medida exacta en los campos de abajo.', 'Després de cada gest pots escriure la mesura exacta en els camps de baix.'),
 ('Los botones de gestos de la aplicación hacen una demostración sobre tu pieza y la dejan como estaba.', 'Els botons de gestos de l’aplicació fan una demostració sobre la teua peça i la deixen com estava.'),
 ('La papelera borra todo y deja el lienzo en blanco. Con deshacer lo recuperas mientras no cierres la página.', 'La paperera ho esborra tot i deixa el llenç en blanc. Amb desfer ho recuperes mentres no tanques la pàgina.'),
 ('«Guardar» conserva el proyecto en tu aparato o en un archivo .3ddit, y exporta la pieza a STL u OBJ en milímetros.', '«Guardar» conserva el projecte en el teu aparell o en un arxiu .3ddit, i exporta la peça a STL o OBJ en mil·límetres.'),
 ('El botón ES · VA, junto al nombre del programa, cambia el idioma.', 'El botó ES · VA, al costat del nom del programa, canvia l’idioma.')]

def cabeza(i, titulo, desc, css, carpeta=''):
    return f'''<!DOCTYPE html>
<html lang="{('es', 'ca-valencia')[i]}">
<head>
<meta charset="utf-8">
<title>{titulo}</title>
<meta name="description" content="{desc}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="alternate" hreflang="es" href="{WEB}{carpeta}">
<link rel="alternate" hreflang="ca" href="{WEB}{carpeta}index-va.html">
<link rel="stylesheet" href="{css}?v={V}">
</head>
<body>
'''
def idiomas(i):
    a = lambda k, f, l, t, n: f'<a href="{f}" lang="{l}" title="{n}"{" aria-current=page" if i == k else ""} onclick="try{{localStorage.setItem(\'d3dit.idioma\',\'{t}\')}}catch(e){{}}">{t.upper()}</a>'
    return f'<nav class="idiomas" aria-label="Idioma">{a(0, "index.html", "es", "es", "Español")}{a(1, "index-va.html", "ca-valencia", "va", "Valencià")}</nav>'
def programa(i): return f'3Ddit.html?idioma={("es", "va")[i]}'

def manual(i):
    x = lambda *p: p[i]
    o = cabeza(i, 'Manual de 3Ddit', x('Manual de 3Ddit: cada gesto con una animación de cómo se mueven los dedos.', 'Manual de 3Ddit: cada gest amb una animació de com es mouen els dits.'), 'manual.css', 'manual/')
    o += f'<header><h1>Manual de 3Ddit</h1>{idiomas(i)}<a class="volver" href="../{programa(i)}">{x("Abrir 3Ddit", "Obrir 3Ddit")}</a></header>\n<nav class="apartados" aria-label="{x("Apartados", "Apartats")}">' + ''.join(f'<a href="#{s[0]}">{s[1][i].split(":")[0]}</a>' for s in MANUAL) + '</nav>\n<main>\n'
    for ident, t, d, gestos in MANUAL:
        o += f'<section id="{ident}">\n<h2>{t[i]}</h2>\n<p>{d[i]}</p>\n<div class="gestos">\n'
        for f, tt, tx, modo in gestos:
            r = 'img/' + ('va/' if i else '') + f; w, h = Image.open(raiz / 'manual' / (r + '.webp')).size
            o += f'<figure><picture><source media="(prefers-reduced-motion:reduce)" srcset="{r}-fija.webp"><img src="{r}.webp" width="{w}" height="{h}" loading="lazy" alt="{x("Animación", "Animació")}: {tt[i]}"></picture><figcaption><h3>{tt[i]}</h3>' + (f'<span class="modo">{modo[i]}</span>' if modo else '') + f'<p>{tx[i]}</p></figcaption></figure>\n'
        o += '</div>\n</section>\n'
    o += f'<section id="mas">\n<h2>{x("Medidas, borrar y guardar", "Mesures, esborrar i guardar")}</h2>\n<ul>\n' + ''.join(f'<li>{m[i]}</li>\n' for m in MAS) + '</ul>\n</section>\n</main>\n'
    return o + f'<footer>{x("Por", "Per")} Eloi A.A. · <a href="../{x("index.html", "index-va.html")}">{x("Página de 3Ddit", "Pàgina de 3Ddit")}</a> · <a href="https://eloiaa-hub.github.io/">{x("Eloiaasoft, todos los programas", "Eloiaasoft, tots els programes")}</a></footer>\n</body>\n</html>\n'

# ---- Página de presentación, con la misma estructura que las de Boceto a Render 3D y Mol3D ----
def presentacion(i):
    x = lambda *p: p[i]; va = x('', '-va')
    o = cabeza(i, x('3Ddit — Modelado 3D con gestos', '3Ddit — Modelatge 3D amb gestos'), x('Modelador 3D por gestos para móvil, tableta y PC. Dibuja con el dedo y conviértelo en una pieza para imprimir. Sin instalar nada.', 'Modelador 3D per gestos per a mòbil, tauleta i PC. Dibuixa amb el dit i convertix-ho en una peça per a imprimir. Sense instal·lar res.'), 'css/pagina.css')
    et = x(['Móvil, tableta y PC', 'Sin instalar nada', 'Sin internet', 'SVG · DXF · imágenes', 'STL · OBJ', 'Español y valenciano'], ['Mòbil, tauleta i PC', 'Sense instal·lar res', 'Sense internet', 'SVG · DXF · imatges', 'STL · OBJ', 'Castellà i valencià'])
    li = x(['Dibujo con el dedo: líneas, arcos, círculos, rectángulos, polígonos y mano alzada', 'También abre dibujos SVG, DXF e imágenes en blanco y negro', 'Extrusión con un trazo, y revolución con dos toques y un círculo', 'Modo barro: toca la pieza y estira o hunde ese punto, con simetría si quieres', 'Cortar, vaciar, alisar, doblar, retorcer, biselar y redondear, cada uno con su gesto', 'Figuras que se suman o se restan sobre cualquier cara', 'Medidas exactas en milímetros después de cada gesto', 'Eliges qué lado queda arriba antes de exportar', 'Proyectos guardados para seguir otro día', 'Cada botón enseña su gesto sobre tu pieza, sin cambiarla'],
           ['Dibuix amb el dit: línies, arcs, cercles, rectangles, polígons i mà alçada', 'També obri dibuixos SVG, DXF i imatges en blanc i negre', 'Extrusió amb un traç, i revolució amb dos tocs i un cercle', 'Mode fang: toca la peça i estira o afona eixe punt, amb simetria si vols', 'Tallar, buidar, allisar, doblegar, retòrcer, bisellar i arredonir, cadascun amb el seu gest', 'Figures que se sumen o es resten sobre qualsevol cara', 'Mesures exactes en mil·límetres després de cada gest', 'Tries quin costat queda dalt abans d’exportar', 'Projectes guardats per a continuar un altre dia', 'Cada botó ensenya el seu gest sobre la teua peça, sense canviar-la'])
    gal = [('taza', 'Taza vaciada con su asa', 'Tassa buidada amb la seua ansa'), ('copa', 'Copa hecha por revolución', 'Copa feta per revolució'), ('columna', 'Columna retorcida', 'Columna retorçuda'), ('placa', 'Placa con taladros y canto redondeado', 'Placa amb forats i cantell arredonit'), ('jarron', 'Forma deformada como barro', 'Forma deformada com el fang'), ('arco', 'Barra doblada en arco', 'Barra doblegada en arc')]
    pasos = x([('Dibuja', 'Traza la figura con el dedo o abre un dibujo que ya tengas.', 'Dibujar · Abrir'), ('Dale volumen', 'Una línea hacia fuera le da fondo. Dos toques y un círculo la hacen girar.', 'Extrusión · Revolución'), ('Trabájala', 'Estira, corta, vacía, dobla o redondea, y añade otras figuras.', 'Forma · Deformar'), ('Sácala', 'Elige qué lado queda arriba y exporta la pieza para imprimirla.', 'Ejes · STL · OBJ')],
              [('Dibuixa', 'Traça la figura amb el dit o obri un dibuix que ja tingues.', 'Dibuixar · Obrir'), ('Dona-li volum', 'Una línia cap a fora li dona fons. Dos tocs i un cercle la fan girar.', 'Extrusió · Revolució'), ('Treballa-la', 'Estira, talla, buida, doblega o arredonix, i afig altres figures.', 'Forma · Deformar'), ('Trau-la', 'Tria quin costat queda dalt i exporta la peça per a imprimir-la.', 'Eixos · STL · OBJ')])
    return o + f'''<header>
  <div class="envoltura">
    <div class="alto"><a class="volver" href="https://eloiaa-hub.github.io/">← Eloiaasoft · {x("todos los programas", "tots els programes")}</a>{idiomas(i)}</div>
    <div class="firma">{x("Por Eloi A.A. · Modelado 3D", "Per Eloi A.A. · Modelatge 3D")}</div>
    <h1>{x("Dibuja y dale volumen<br>con <span>gestos de los dedos</span>", "Dibuixa i dona-li volum<br>amb <span>gestos dels dits</span>")}</h1>
    <p class="entrada">{x("3Ddit convierte un dibujo plano en una pieza en 3D. Trazas una línea y coge fondo, haces un círculo y gira, tocas la pieza y la estiras como si fuera barro. Está pensado para el móvil y la tableta, y también funciona en el PC.", "3Ddit convertix un dibuix pla en una peça en 3D. Traces una línia i agafa fons, fas un cercle i gira, toques la peça i l’estires com si fora fang. Està pensat per al mòbil i la tauleta, i també funciona en el PC.")}</p>
    <div class="etiquetas">{"".join(f"<span>{e}</span>" for e in et)}</div>
  </div>
</header>

<main class="envoltura">
  <div class="programas">
    <article class="prog">
      <figure><img src="img/portada{va}.webp" width="1800" height="1013" alt="{x("3Ddit estirando el borde de una pieza hacia fuera", "3Ddit estirant la vora d’una peça cap a fora")}"></figure>
      <div class="cuerpo">
        <h2>3Ddit</h2>
        <p>{x("Un modelador 3D sin menús complicados: cada operación es un gesto.", "Un modelador 3D sense menús complicats: cada operació és un gest.")}</p>
        <ul>
''' + ''.join(f'          <li>{e}</li>\n' for e in li) + f'''        </ul>
        <div class="botones">
          <a class="bt prim" href="{programa(i)}">{x("Abrir el programa", "Obrir el programa")}</a>
          <a class="bt" href="manual/{x("index.html", "index-va.html")}">{x("Manual animado", "Manual animat")}</a>
        </div>
      </div>
    </article>
    <div class="galeria">
''' + ''.join(f'      <img src="img/{n}.webp" width="720" height="540" alt="{x(a, b)}">\n' for n, a, b in gal) + f'''    </div>
  </div>

  <section class="flujo">
    <h2 class="titulo">{x("Del dibujo a la pieza", "Del dibuix a la peça")}</h2>
    <div class="pasos">
''' + ''.join(f'      <div class="paso"><b>{a}</b><p>{b}</p><small>{c}</small></div>\n' for a, b, c in pasos) + f'''    </div>
  </section>

  <div class="descarga">
    <div>
      <h2 class="titulo">{x("Para usarlo sin internet", "Per a usar-lo sense internet")}</h2>
      <p>{x("Descarga la carpeta completa, descomprímela y abre <b>index.html</b> o directamente <b>3Ddit.html</b>. Copia siempre la carpeta entera: el programa necesita <code>css</code>, <code>js</code> y <code>lib</code>.", "Descarrega la carpeta completa, descomprimix-la i obri <b>index-va.html</b> o directament <b>3Ddit.html</b>. Copia sempre la carpeta sencera: el programa necessita <code>css</code>, <code>js</code> i <code>lib</code>.")}</p>
    </div>
    <a class="bt prim" href="https://github.com/eloiaa-hub/3Ddit/archive/refs/heads/main.zip">{x("Descargar (ZIP)", "Descarregar (ZIP)")}</a>
  </div>
</main>

<footer>
  <div class="envoltura">
    <span>Three.js: MIT · polygon-clipping: MIT · Manifold: Apache-2.0</span>
    <span>{x("Parte de", "Part d’")}{x(" ", "")}<a href="https://eloiaa-hub.github.io/">Eloiaasoft</a> · <a href="https://github.com/eloiaa-hub/3Ddit">{x("Código en GitHub", "Codi en GitHub")}</a></span>
  </div>
</footer>
</body>
</html>
'''
for i, f in enumerate(('index.html', 'index-va.html')):
    (raiz / f).write_text(presentacion(i), encoding='utf8'); (raiz / 'manual' / f).write_text(manual(i), encoding='utf8')
