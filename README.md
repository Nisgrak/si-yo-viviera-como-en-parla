# Parla, a la cola

Web reivindicativa que responde a una pregunta muy concreta:

> **¿Cuántos servicios públicos le faltan a Parla para estar dotada como las ciudades de
> alrededor?**

Parla frente a diez ciudades del área metropolitana de Madrid, hueco a hueco:

| Si Parla estuviera dotada como… | Habitantes | Le faltarían | Tendría de más |
|---|---:|---:|---:|
| Leganés | 195.734 | **35** | 0 |
| Fuenlabrada | 190.076 | **32** | 0 |
| Alcorcón | 175.719 | **24** | 0 |
| Móstoles | 214.817 | **24** | 0 |
| Getafe | 193.238 | **21** | 0 |
| Alcobendas | 123.342 | **12** | 6 |
| Pozuelo de Alarcón | 89.770 | **9** | 16 |
| Pinto | 56.651 | **8** | 7 |
| Torrejón de Ardoz | 143.526 | **8** | 3 |
| Majadahonda | 73.625 | **4** | 7 |

Parla tiene 137.471 habitantes y 48 equipamientos de los que suman al recuento. Las farmacias no
suman: son negocios privados con licencia, no pesan lo que un centro de salud, y con ellas dentro
eran casi la mitad de lo que faltaba frente a algunas ciudades. Van en «Fuera del recuento».

Con Pozuelo y Majadahonda, Parla tiene más de lo que le falta, sobre todo en colegios y escuelas
infantiles: los municipios ricos tienen menos centros públicos. La web lo dice igual.

La web empezó como «Si yo viviera como en Parla» y le hablaba a la gente de las otras ciudades:
cuántos servicios desaparecerían de la suya si estuviera dotada como Parla. En octubre de 2026 se
le dio la vuelta para hablarle a la gente de Parla. La cuenta es la misma con los papeles
cambiados, pero las cifras no son las de antes con el signo al revés: ahora se ajustan al tamaño
de Parla y no al de la otra ciudad.

**Pozuelo, Alcobendas, Majadahonda, Pinto y Torrejón** son las ciudades con las que Parla tiene
más en algo que suma al recuento, casi siempre en educación: colegios, escuelas infantiles e institutos. Pozuelo,
Alcobendas y Pinto no tienen hospital público propio, así que en la cartera del hospital Parla
sale por encima. La web lo dice en la portada, debajo del total, y en «Donde Parla tiene más».

**Móstoles** es el único con dos hospitales públicos (el Universitario de Móstoles y el Rey Juan
Carlos); se compara la unión de sus dos carteras, 76 unidades frente a las 54 de Parla.

**Torrejón de Ardoz** no tiene Metro, como Parla, y Parla tiene
más escuelas infantiles. Su campus público, de la Universidad de Alcalá, abrió en septiembre de
2025 con Enfermería y Fisioterapia: es pequeño, pero cuenta como los demás.

**Pozuelo de Alarcón y Majadahonda** son, con Alcobendas, las ciudades ricas de la comparación:
47.217 y 35.059 € de renta por habitante en 2024. Majadahonda tiene el Puerta de Hierro, con 613
camas y todas las unidades del Infanta Cristina más 23.

Las 16 paradas de Metro Ligero de Pozuelo (ML-2 y ML-3) no cuentan como Metro, igual que el
tranvía de Parla. La estación de El Barrial-Centro Comercial Pozuelo está en el término de Madrid
y tampoco cuenta. Hacienda no publica las liquidaciones de Pozuelo de 2022 ni de 2023: su gasto,
inversión e impuestos directos son la media de 2021 y 2024, y su pie en la web lo dice.

## Cómo funciona

Para cada servicio, con la ciudad que se elige en el titular:

```
lo que tendría Parla = servicios(otra) / base(otra) × base(Parla)
lo que le falta      = lo que tendría Parla − servicios(Parla)
```

Está en `assets/calculo.js`, `faltan()`, que es `comparar()` —la cuenta de la versión anterior—
con los papeles cambiados y con nombres de campo que no dejan dudas (`parla`, `otra`, `tendria`,
`falta`). La usan la web y el build de las vistas previas, así que no pueden decir cosas
distintas.

La **base** no siempre es la población total. Una farmacia sirve a todo el mundo; un colegio
solo a los niños que tienen edad de ir. Parla es la ciudad más joven de la comarca, así que
usar la población total en educación la favorecería sin motivo:

| Indicador | Base |
|---|---|
| Escuelas infantiles y casas de niños | población de 0 a 2 años |
| Colegios públicos | población de 3 a 11 años |
| Institutos públicos | población de 12 a 17 años |
| Alumnos de FP pública | población de 12 a 17 años |
| Plazas en residencias públicas | población de 65 años o más |
| Todo lo demás | población total |

Con la población total como base, los colegios de Parla salían por encima de los de Getafe;
con los niños en edad escolar, salen por debajo.

Alcobendas no es del sur: está al norte de Madrid. Entró para tener un contraste de renta alta
en la comparación, y por eso los textos hablan de «área metropolitana» y no de «el sur». Torrejón
de Ardoz, en el corredor del Henares, tampoco es del sur, ni Pozuelo y Majadahonda, al oeste.

Poblaciones totales: cifras oficiales del INE a 1 de enero de 2025.
Tramos de edad: INE, población por edad año a año, misma fecha (tabla 68543). Los totales de
las dos operaciones difieren en unos miles; ningún cálculo mezcla las dos.

La **superficie** (INE Indicadores Urbanos, 2024) se enseña al final de «La base de la cuenta»: Parla
es la más pequeña de las once y la más densa, y eso se lee mejor con el dato delante.

La web abre el recuento con un ejemplo resuelto con números reales de la ciudad elegida («En
Getafe hay una biblioteca pública por cada 32.206 habitantes. Parla tiene 137.471, así que con
esa proporción le corresponderían 4,3. Tiene 2. Le faltan 2,3»), y cada indicador enseña su
ratio en lenguaje llano —«una biblioteca pública por cada 68.736 habitantes en Parla; una por
cada 32.206 en Getafe»— además de la cifra por 100.000.

Lo que le falta a Parla no existe, así que no tiene nombre. Cada hueco se nombra por su puesto,
«la 3.ª biblioteca pública», la que vendría detrás de las que hay; debajo van las que hay en
Parla y, plegadas, las de la otra ciudad. Con más de seis huecos se enseñan los dos primeros y
el resto en una fila («Y 13 más, hasta la 43.ª»). La parte de un hueco va aparte («Y la 44.ª, a
medias · falta el 40 %»).

Las fichas de lo que falta van de más a menos grave según la parte de lo que le correspondería
que Parla no tiene: no tener ninguna estación de Metro, cuando le tocarían 5,7, va antes que
tener 28 farmacias de 43.

## Lo que no suma al total de portada

Varios indicadores se muestran aparte porque no se miden en equipamientos y sumarlos sería
mezclar peras con manzanas. En el recuento de la web van en su propio bloque, «Fuera del recuento»
(y, si es el caso, en «Donde Parla tiene más»), cuya nota dice en qué se mide lo de debajo con las
unidades que de verdad aparecen para esa ciudad:

- **Oficinas de farmacia.** Se cuentan, pero no suman: una farmacia es un negocio privado con
  licencia que planifica la Comunidad por módulos de población, y no pesa lo que un centro de
  salud o un colegio. Con ellas dentro eran casi la mitad de lo que le faltaba a Parla frente a
  algunas ciudades. Llevan `porQueFuera` en `datos.js`, que la nota del bloque dice tal cual.
- **Plazas en residencias públicas de mayores.** Se cuentan camas, no centros: es lo que de
  verdad se ocupa. Solo titularidad pública.
- **Camas de hospital público.** Instaladas, según el Catálogo Nacional de Hospitales.
- **Alumnos en música, idiomas y artes.** Enseñanzas de régimen especial en centros públicos.
  Mide matrícula, no plazas ofertadas, y suma lo autonómico (escuelas oficiales de idiomas,
  conservatorios) con lo municipal (escuelas de música y danza), porque la fuente no los separa
  por titularidad del centro. Sirve para comparar cuánta enseñanza de este tipo recibe cada
  municipio, no para auditar a su ayuntamiento.
- **Alumnos de Formación Profesional pública.** FP Básica, Grado Medio y Grado Superior
  presenciales en centros públicos, curso 2023-24 (dataset `alumnos_no_universitarios_general_
  por_tipo_y_ensenanza`). Mide matrícula, no plazas: la Comunidad no publica las plazas
  ofertadas por centro ni por municipio, solo totales regionales en notas de prensa. Cuenta donde
  se estudia, no donde se vive. Se deja fuera la FP a distancia, que se concentra en pocos
  centros de toda la región (Alcorcón tiene 2.883 alumnos a distancia; Móstoles, 1.133). La base
  es la de 12 a 17 años porque `BASES` no tiene un tramo de 16 a 24. Las unidades escolares
  (grupos) de FP sí se publican, pero sumarlas al recuento lo desbordaba —en la versión anterior,
  Getafe pasaba de 50 a unos 95— y un grupo no pesa lo que un centro de salud; van en un comentario de `datos.js`.
- **Zonas verdes e instalaciones deportivas.** Una superficie, calculada por nosotros sobre el
  Urban Atlas. Ver «Zonas verdes», más abajo.
- **Servicios del hospital público.** Un hospital no se reparte por habitante, así que no sale de
  la tasa: se compara su cartera, las unidades asistenciales que declara uno y no el otro, en los
  dos sentidos. Es una ficha más de Sanidad, montada en `calculo.js` (`faltan()`) a partir de
  `hospitales`, y aquí los huecos sí llevan nombre: son unidades que el otro hospital declara y el
  de Parla no. No suma porque una unidad
  asistencial no pesa lo que una farmacia —entre las de Getafe están Neurocirugía y Logopedia—,
  porque parte de la diferencia es cómo declara cada centro su cartera, y porque en Pinto y
  Alcobendas, sin hospital, un solo hospital pesaría como 54 farmacias.

  Tres unidades del registro no entran (`hospitales.noComparables`): «Otras unidades
  asistenciales», que no dice qué servicio es, y «Laboratorio Clínico» y «Vacunación», que los
  demás declaran y el Infanta Cristina cubre con otros epígrafes (Bioquímica clínica,
  Laboratorio de hematología, Microbiología, Medicina preventiva). Salían como algo que Parla no
  tiene, y es la réplica más fácil de toda la web. Se quitan de las listas y del total de
  unidades de cada ciudad.

  Lo que falta va ordenado de más a menos grave (`hospitales.gravedad`), y es lo que decide
  qué nombres caben en el cartel: sin orden, el de Getafe abría con Angiología y Banco de tejidos
  y dejaba fuera Neurocirugía. El orden no sale de ninguna fuente, es nuestro: primero lo que
  atiende una urgencia vital, después la cirugía y el diagnóstico complejos, luego lo que se hace
  con cita y al final la reproducción asistida.

Se marcan con `enTotal: false` en `datos/datos.js`, con un campo `mide` que dice en qué se miden.

**La portada da lo que falta, no el neto.** Si Parla tiene más en algo que sí suma —frente a
Pinto, colegios e institutos—, la portada lo dice debajo del total («En educación, Parla tiene 7
de más: más de lo que le tocaría con la proporción de Pinto»; con un solo «tendríamos», el del
titular, para no leer dos en sentidos opuestos), el recuento lo enseña como un área más, «Donde Parla tiene
más», y su pie da las dos cifras y la resta: «A Parla le faltan 8 equipamientos y tiene 7 de
más: 1 menos en neto». No se resta del número grande porque lo que falta sigue faltando aunque
sobre otra cosa.

## Estructura

```
index.html            estructura y textos fijos
assets/estilos.css    todo el diseño
assets/calculo.js     la cuenta: lo que le falta a Parla (faltan), lo que tiene de más y cuánto suma la portada
assets/hospitales.js  las camas y la cartera del hospital que le toca a cada ciudad (portada, sanidad.html y build)
assets/ballena.svg    la cola de la ballena, la marca de la web; assets/icono.svg es su icono
assets/app.js         el render
assets/cartel.js      el cartel A4 de economía e infraestructuras (la portada tiene el suyo en app.js)
consulta.html         todos los datos de las once ciudades a la vez (assets/consulta.css/.js)
assets/indice.js      el índice de cada página (lateral o barra de abajo); lo lee de la página
assets/fuentes/       la tipografía Archivo, servida desde aquí (OFL 1.1)
assets/cartel/        los dos fondos del cartel para compartir
assets/qr.js          el QR de cada municipio, ya trazado (lo traza herramientas/qr.py)
datos/datos.js        LOS DATOS  ←  lo único que hay que tocar
infraestructura.html  la página de las infraestructuras: en coche y en transporte público (/<ciudad>/infraestructura/)
assets/infraestructura*.css/.js   su diseño y su render: lo común, el mapa y las colas
datos/infraestructura.js   sus cifras; las escribe herramientas/infraestructura.py
datos/mapa/<id>.js    las geometrías de cada mapa; las escribe herramientas/accesos/accesos.py --mapa
assets/infraestructura-tp.js   el mapa de tiempos en transporte público de infraestructura.html
datos/transporte.js, datos/transporte/<id>.js   sus tiempos y su fondo; los escribe herramientas/transporte/ciudad.py
vivienda.html         la página de la vivienda (/<ciudad>/vivienda/)
assets/vivienda.css/.js   su diseño y su render: casas por cada 100 vecinos, líneas, barras y la rejilla de 100
datos/vivienda.js     sus cifras; las escribe herramientas/vivienda.py
herramientas/vivienda/fuentes/   lo extraído de cada fuente (.json) con sus URL y cautelas (.md)
economia.html         la página de la economía (/<ciudad>/economia/)
sanidad.html          la sanidad: el hospital, lo que le falta, el médico de cabecera, la espera y lo que hay (/<ciudad>/sanidad/)
educacion.html        la educación: después del instituto, las artes, escuelas, colegios e institutos y la escuela infantil (/<ciudad>/educacion/);
                      las dos con assets/servicios.js
assets/economia.css/.js   su diseño y su render: fichas del dinero, líneas y el «de cada 100»
assets/linea.js       el gráfico de líneas, compartido por vivienda.html y economia.html
datos/economia.js     sus cifras; las escribe herramientas/economia.py
herramientas/economia/fuentes/   lo extraído de cada fuente (.json) con sus URL y cautelas (.md)
datos/contexto.js     cuatro datos sueltos (estudios, esperanza de vida, pensión media, edad de los coches); los escribe herramientas/contexto.py
assets/contexto.js    los pinta, cada uno en su página (educacion, sanidad, economia e infraestructura), con Parla y la otra ciudad en dos columnas
herramientas/         lo que rehace lo que no se teclea: el QR, las zonas verdes, los accesos,
                      la prueba de la web (comprobar.mjs, con sus piezas en comprobar/ y las
                      excepciones en comprobar/excepciones.mjs), la revisión con navegador
                      (revisar.mjs) y el build que añade la vista previa de cada ciudad (compartir.mjs)
```

La web no necesita build, ni dependencias, ni framework: se abre `index.html` y funciona. El
municipio se guarda en la URL y en el navegador, así que los enlaces son compartibles.

### El índice: añadir una sección o una página

Las páginas son largas, así que llevan un índice (`assets/indice.js`, con sus estilos en
`estilos.css`). Con sitio en el margen izquierdo es una lista fija que marca dónde estás y
despliega los apartados de esa sección. Sin sitio (en el móvil, sobre todo) es una barra abajo con
la sección actual y el progreso, que abre una hoja con todo. Sale al dejar atrás la portada. Los
enlaces mueven la vista sin tocar la dirección, porque el `#getafe` elige la ciudad.

No hay nada escrito a mano en él:
- **Una sección nueva** entra sola si lleva `data-indice="Título corto"` y un `id`. Con
  `data-indice-dato` saca una cifra al lado (`data-indice-tono="loss"` o `"gain"` para el color).
- **Un apartado** dentro de una sección es cualquier elemento con `data-indice-sub="Nombre"` y un
  `id`. Las áreas del recuento y sus bloques «Fuera del recuento» y «Donde Parla tiene más» las marca `app.js` al
  pintarlas.
- **Algo que ocupe también los márgenes** (como los mapas) lleva `data-indice-ancho`: mientras está
  en pantalla, el índice lateral se aparta.
- **Una página nueva**: una línea en `PAGINAS` (en `indice.js`), su id en `<body data-pagina>`,
  `<script src="assets/indice.js">` antes de su render, una llamada a `INDICE.refrescar()` cada vez
  que se pinta, y su ruta por ciudad en `herramientas/compartir.mjs`.

**La cadena.** `indice.js` pone también, junto a cada título de sección, de apartado y de dato
(`.bloque__h`, `.bloque__h3`, `.plata__h`, `.espera__h`, `.hecho__h`), un botón con
una cadena que copia el enlace a ese sitio con la ciudad elegida: `/getafe/economia/?ir=paro`
publicado, `economia.html?ir=paro#getafe` desde la carpeta. Lleva a la sección o a la ficha si el
título es el primero de ella y tiene `id`; si no, al propio título. Todos llevan un `id` puesto a
mano, su **nombre en clave**, para que los enlaces compartidos no se rompan si cambia el texto: en
el HTML, o en el `id` de la ficha al pintarla (`ficha`, `todas` y `hecho` lo pasan a su
`<article>`; `filasPar` lo pone en el título). Un título nuevo con una de esas clases tiene cadena
sin hacer nada, pero necesita su nombre en clave: si no lo lleva, `indice.js` saca uno del texto y
`herramientas/comprobar.mjs` falla diciendo cuál. Para otra clase de título, se añade a `TITULOS`.
«Todos los datos» no la lleva: guarda su vista en la dirección.

### La vista previa de cada ciudad

WhatsApp y las redes no ejecutan JavaScript ni leen lo que va detrás de `#`, así que para que
el enlace de cada ciudad enseñe su cifra hace falta un HTML propio con sus etiquetas `og` y su
imagen. Eso lo monta Netlify en cada publicación (`netlify.toml` → `npm run build` →
`herramientas/compartir.mjs`), en `dist/`:

- la web tal cual;
- `dist/leganes/index.html`, una página mínima con la cifra en el título, que manda a
  `/#leganes`;
- `dist/assets/compartir/leganes.png`, la imagen con la cifra, y `general.png`, la de la portada;
- `dist/assets/compartir/leganes-economia.png`, `-infraestructura.png` y `-vivienda.png`: el dato
  principal de cada página, Parla frente a la ciudad, con su texto de vista previa. Si el dato no
  tiene sentido para una ciudad (Fuenlabrada ha perdido vecinos desde 2015, así que no hay
  viviendas por cada 100 vecinos nuevos), esa página se queda con la imagen general.

La cifra no se teclea: el build carga `datos.js` y `calculo.js`, los mismos archivos que el
navegador, así que no hay una segunda cuenta que pueda separarse. Y como se rehace en cada push,
no hay nada que acordarse de regenerar. Las imágenes las pinta
[Takumi](https://takumi.kane.tw), en Node y sin navegador.

En lo publicado, la web cambia la barra de direcciones a `/leganes/`, que es el enlace que se
copia. Lo sabe porque el build marca el `<html>` con `data-rutas`. Abierta desde la carpeta no
existen esas páginas, así que se queda con `#leganes`.

Para verlo en local: `npm install && npm run build`, y servir `dist/`.

## Añadir un municipio

En `datos/datos.js`:

1. Añádelo a `MUNICIPIOS`.
2. Añade su población y sus tramos de edad en cada entrada de `BASES.valores`.
3. Añade su bloque en `datos` dentro de **cada** indicador, con `n` y `lista`.
4. Añade su entrada en `hospitales` y en `contexto`: `edades`, `superficie`, cada serie de
   `dinero` y `zonasVerdes`, que imprime `herramientas/zonas-verdes.py`.
5. Rehaz el QR (`python3 herramientas/qr.py`). La vista previa se genera sola al publicar.

El recuento va por áreas, la que más le falta a Parla primero, y dentro de cada una por la parte
que falta de lo que le correspondería: no tener ninguna estación de Metro pesa más que tener 28
farmacias de 43. Lo calcula `porAreas()`. Cada línea es un botón que despliega debajo su ficha
(la cuenta, los nombres y la fuente); las fichas abiertas se mantienen al cambiar de ciudad, y el
enlace a una (`?ir=ind-metro`) llega con ella abierta. Lo que no suma va en un bloque propio,
«Fuera del recuento»; «Donde Parla tiene más» y «Donde están igual» son otros dos. Las áreas y los
bloques figuran en el índice como apartados.

La web decide sola si cada indicador es pérdida, ganancia o empate (umbral: 0,15 unidades; en
superficie, un 2 % de lo que hay), lo ordena por gravedad y recalcula el total de la portada.

## Fuentes

Todas oficiales y enlazadas una por una en el apartado «Cómo está hecho esto»:

- **INE** · Cifras oficiales de población de los municipios españoles, 1 enero 2025
- **INE** · Población por sexo, edad año a año y nacionalidad, 1 enero 2025 (tabla 68543)
- **INE** · Indicadores Urbanos (Urban Audit): superficie total del municipio y tasa de paro, 2024
  (tablas 69333 y 69331)
- **INE** · Atlas de Distribución de Renta de los Hogares: renta bruta por persona y población bajo umbrales relativos, 2024
  (tablas 31097, 31102 y 31103, las de la provincia de Madrid)
- **Copernicus** · Urban Atlas 2018: zonas verdes urbanas e instalaciones deportivas y de ocio
- **IGN** · Unidades administrativas (WFS INSPIRE): términos municipales
- **Comunidad de Madrid, datos abiertos** · registro de centros sanitarios, centros educativos,
  bibliotecas públicas, farmacias, registro de centros de atención social, renta disponible
  bruta municipal
- **Metro de Madrid** (líneas 10 y 12), **Renfe Cercanías** (C-3, C-4, C-5)
- **UC3M** y **URJC** · campus oficiales
- **Agencia Tributaria** y **Seguridad Social** · sus propios buscadores de oficinas
- **Comunidad de Madrid** · PIB municipal per cápita por rama de actividad
- **Ministerio de Hacienda** · liquidaciones de los presupuestos de las entidades locales
- **Ministerio de Sanidad** · Catálogo Nacional de Hospitales 2025

### Lo que todavía no está

**Esto es nota interna, no sale en la web.** Son los indicadores que se han mirado y descartado,
con el motivo. Sirve para no volver a investigarlos desde cero y para saber qué haría falta para
incorporarlos:

- **Teatros y espacios escénicos municipales.** Cada ayuntamiento cuenta con criterios
  distintos: Fuenlabrada lista cinco espacios incluyendo salas pequeñas, Alcorcón uno,
  Leganés incluye un teatro de verano al aire libre de 1.520 plazas. No es comparable.
  **Se volvió a mirar midiendo por aforo en vez de por número**, que es la idea correcta —60
  butacas y 900 dejan de pesar igual— pero no hay fuente. Ver abajo.
- **Centros de servicios sociales.** El registro autonómico da 82 en Leganés y 33 en Alcorcón,
  una diferencia de 2,5× entre vecinos que huele a criterio de registro, no a realidad.
- **Instalaciones deportivas municipales.** El último Censo Nacional de Instalaciones
  Deportivas del CSD es de 2005 y la Comunidad de Madrid no publica un registro municipal.
- **Plantilla policial, local y nacional.** Ningún organismo publica efectivos por municipio.
  Castilla y León sí publica los de su policía local; la Comunidad de Madrid no. Y el Ministerio
  del Interior da los de la Policía Nacional **por provincia**, nunca por comisaría: su catálogo
  de datos abiertos no tiene ningún conjunto municipal.

  Las comisarías sí se pueden localizar —los siete municipios grandes tienen una, Pinto no—, pero
  como indicador es inservible: es binario, la de Alcobendas es compartida con San Sebastián de
  los Reyes, y por habitante se invierte. Parla saldría con 1 comisaría cada 137.471 vecinos y
  Móstoles con 1 cada 214.817, o sea que la web diría que Parla está mejor servida sólo por ser
  más pequeña. Lo que cuenta de una comisaría es su plantilla, que es justo lo que no se publica.
- **Tarjetas sanitarias por médico de familia.** La Comunidad de Madrid no lo publica por
  municipio.
- **Limpieza viaria.** Descartado, pero por una razón distinta: el dato existe y es bueno, y es
  la clasificación la que no aguanta la comparación. Ver abajo.
- **Paradas de tranvía.** Estuvo como indicador propio y se quitó. Parla es la única de las ocho
  con tranvía, así que el cálculo le daba a todas las demás una «ganancia» de unas veintiuna
  paradas que no dice nada de ellas: es un artefacto de que sólo una ciudad tiene la cosa que se
  cuenta, el mismo defecto por el que se descartaron las comisarías. Y sumar las 15 paradas del
  ML-4 a las estaciones de Metro dejaría a Parla primera de las ocho en transporte ferroviario,
  que es falso en cualquier sentido práctico: el ML-4 es un anillo de 8,3 km que no sale del
  municipio. La comparación honesta no es cuántas paradas hay sino a dónde llevan, y esa va ahora
  en la nota del bloque de Metro: catorce paradas alcanzables desde el tranvía, todas en Parla,
  frente a veintisiete estaciones en cinco municipios desde cualquier estación de MetroSur.
- **Oficinas de empleo.** Hay dato bueno —el buscador de la Comunidad de Madrid lista las 43 de
  la región— pero no hay historia: Getafe, Leganés, Alcorcón y Móstoles tienen dos; Parla,
  Fuenlabrada, Alcobendas y Pinto, una. Por habitante Parla sale séptima de ocho, y Fuenlabrada
  peor. Además el denominador correcto no es la población sino el paro registrado, y por ahí
  Parla queda segunda por la cola: 7.041 parados por oficina frente a los 4.094 de Getafe, pero
  Fuenlabrada aguanta 9.355. Con recuentos de uno o dos, una oficina de más o de menos le da la
  vuelta a la tabla. Queda descartado por lumpy, no por falta de fuente.
- **Ingreso Mínimo Vital.** La Seguridad Social y el INE lo publican por provincia, no por
  municipio ni por código postal. Las cifras municipales que circulan salen de peticiones de
  transparencia.
- **Renta Mínima de Inserción.** El informe anual de la Comunidad sí da familias perceptoras
  por municipio, pero la prestación se está extinguiendo con el paso al IMV: 19 familias en
  Parla en 2025, 0 en Majadahonda. Con esos números, un caso le da la vuelta.
- **Desahucios.** El CGPJ publica los lanzamientos por partido judicial, no por municipio. Solo
  Getafe, Leganés, Alcorcón y Pozuelo tienen partido propio; Parla va con Pinto, Fuenlabrada con
  Humanes, y Móstoles, Alcobendas, Torrejón y Majadahonda mezclan otros municipios. Además el
  fichero de 2025 no cuadra con el anual del propio CGPJ.
- **Centros de día de mayores.** El registro de atención social da las plazas de titularidad
  pública (Parla 30, Getafe 40, tres ciudades a cero), pero no separa las concertadas, que son la
  mayor parte de la red, y en Fuenlabrada hay un posible duplicado (Ramón Rubial, C3255 y C9718).
- **Centros de educación de adultos.** Hay un CEPA por municipio, salvo Alcobendas: binario, como
  las comisarías. El alumnado de adultos mide demanda, no dotación.
- **Becas de comedor y bono social.** Solo hay totales regionales o provinciales.
- **Accesos a autovías y autopistas, contados sobre el mapa.** Sigue fuera: no hay estadística
  municipal oficial y contar enlaces es un constructo propio. Lo que sí entró es por dónde sale
  la gente, que viene del Ministerio de Transportes. Ver «Infraestructuras: salir en coche», abajo.
- **Escuelas deportivas municipales.** Sin registro, el mismo muro que los polideportivos.
- **Autobuses urbanos e interurbanos.** El GTFS del CRTM trae los horarios reales, y el id de
  línea lleva dentro el código INE del municipio (`9__1__065_` es Getafe). Pero ese atajo miente:
  Fuenlabrada sale con cero líneas urbanas y Leganés con una, porque sus servicios urbanos están
  clasificados dentro de la red interurbana. Hacerlo bien exige cruzar las coordenadas de cada
  parada con los límites municipales del IGN. Es viable, pero es un día de trabajo.

### Infraestructuras: salir en coche

**La parte pública** está en `infraestructura.html`, que se publica como `/<ciudad>/infraestructura/`, y
en la web principal: el bloque «Salir de la ciudad» antes del método y un botón azul en la portada
(«Infraestructuras»). La página se titula «Salir de [ciudad] y salir de Parla» y tiene dos partes, cada
una con su cabecera (`.grupo`) y sus apartados dentro, que el índice enseña en dos niveles: «En
coche» (mapa, colas, lo llena que va la A-42 y los dos sentidos) y «En transporte público» (ver
la sección siguiente).
Cuenta por qué acceso cruzan el límite del municipio las personas que salen por carretera entre
las 6 y las 10 de la mañana, de dos maneras:
- **El mapa.** Las carreteras reales con la gente fluyendo. Los dos mapas tienen el mismo tamaño y cada uno su escala, para que cada término llene su marco; la barra de 1 km lo indica. El ancho de cada carretera es proporcional a la gente que sale por ella, con la misma regla en los dos mapas, y los puntos van igual de juntos dentro de cada banda. En escritorio los mapas se salen del ancho del texto.
- **Las colas.** Un punto por cada 100 personas: la cifra absoluta.
- **Lo llena que va la A-42.** Un mapa con la autovía hacia Madrid, de salida en salida, dibujada
  con tantos carriles como tiene cada tramo y coloreada por lo llena que va de 7 a 8: la gente que
  la cruza (todos los viajes de España que la pisan, del estudio de rutas, cada 500 m) sobre lo que
  cabe (2.350 vehículos por carril y hora, la capacidad que usa para este tramo el estudio de
  tráfico del parque logístico Ergón A-42, publicado por la Comunidad, y 1,65 personas por vehículo, de comparar el aforo M-133-0 del
  Ministerio con el estudio en el mismo punto). Verde, amarillo, naranja y rojo (85 % o más); al
  lado, en una sombra gris detrás de la autovía, las retenciones de 7 a 9 que da el BOE-A-2023-2208, situadas por
  punto kilométrico. Carriles de OpenStreetMap. `herramientas/accesos/a42.py` (lee 1,5 GB de
  rutas la primera vez; `--web` rehace `datos/a42.js` de la caché).

**De dónde sale.** De los estudios de movilidad con telefonía móvil del Ministerio de
Transportes (Open Data Movilidad):
- **Rutas por carretera:** el recorrido de los viajes de más de 5 km entre municipios, tramo a tramo. Solo hay días sueltos; se usa el 16-10-2024 y, de control, el 17-10-2023.
- **Estudio básico por municipios:** los viajes por hora, de todos los medios.

Cada viaje se asigna al primer tramo de su ruta que corta el término del IGN. Las rutas no
llevan hora, así que la franja de 6 a 10 es una estimación: a cada origen y destino se le aplica
la parte de sus viajes de esa franja según el estudio básico.

**Para rehacerlo:**

```
.venv/bin/python herramientas/accesos/accesos.py --mapa   # descarga, filtra, salida/*.csv y datos/mapa/
python3 herramientas/infraestructura.py                   # escribe datos/infraestructura.js
```

`tramo_ruta` pesa 1,5 GB por día y se filtra al vuelo; la caché va en `herramientas/.cache/accesos/`.

**Cautelas:**
- Cuenta personas, no coches, y no separa el coche del autobús.
- Comparado con los aforos, el dataset sale entre un 28 % y un 88 % por encima de los vehículos ligeros contados.

**Lo que se miró y no entró:**

- **Las salidas de Parla, una a una.** Estuvo en la página hasta el 20-10-2026 y se quitó: la ficha
  de cada salida con el aforo de 7 a 8 de la M-408 (1.304 vehículos por hora, estación 430 de la
  Comunidad, septiembre a diciembre de 2024), el proyecto del tercer carril de la A-42 y el peaje
  de la R-4.

- **Contar accesos sobre OpenStreetMap, con capacidades de manual** (HCM, glorietas de Fomento). Parla, auditada vía a vía, tiene 5 accesos reales de las 87 vías que cruzan su límite:
  - los tres enlaces de la A-42;
  - una glorieta sobre la M-410;
  - la M-408 hacia Pinto.

  El resto son troncos sin salida, ramales del peaje de la R-4 que acaban en caminos privados y caminos de tierra. No hay carretera asfaltada hacia Humanes, Torrejón de la Calzada ni el norte. Contando solo conexiones con la red de carreteras, Parla tiene 5 y Getafe 18, o 9 si solo cuentan las que sirven a su casco. Con cualquier definición, Parla es la última de las 11 en capacidad teórica de salida por habitante (53–81 vehículos por hora por cada 1.000 habitantes). No entra por dos motivos:
  - la capacidad depende de supuestos;
  - Torrejón y Móstoles salen de descargas de OSM sin auditar.
- **Horas de congestión del Mapa de tráfico del Ministerio.** En 2024, en sentido Madrid, la estación de la A-42 en Parla (km 23,9) suma 373 horas; las de Getafe, entre 340 y 394 (A-42 km 11 y 15, A-4 km 13). Es el mismo orden: la congestión de la autovía no distingue a Parla. Además, no hay ninguna estación entre el km 16 y el 23,9, que es el tramo de Parla Norte.
- **La R-4.** Es de peaje (0,55 € de Pinto-Parla a la M-50 en 2026) y apenas se usa: el 3 % de los viajes que salen de Parla pasa por ella. Su IMD creció un 37 % entre 2019 y 2025, frente al 3,6 % de la A-42.
- **Concentración comparada.** Alcobendas concentra casi igual que Parla: el 62,6 % de sus salidas de la mañana va por la A-1 y la M-40. La página no dice que Parla sea la única.

### En transporte público (y si falla el tren)

En `infraestructura.html`, sección «En transporte público», para las once ciudades. Desde el
29-10-2026 tiene dos partes. Primero, **un día normal**, con un bloque por dato y Parla frente a
la ciudad elegida:
- **El tren a mano**: de cada 100 viviendas del Catastro, las que tienen una estación de
  Cercanías, Metro o Metro Ligero que sale de su municipio a 15 minutos andando, con 5 y 10 en la
  nota (`cobertura.py`, `fuentes/cobertura.md`).
- **Cuánto se tarda hasta el centro**: desde la vivienda mediana hasta Atocha, en tren, Metro o
  autobús (`vivienda_media.py`, que lee los tiempos ya escritos en `datos/transporte/<id>.js`,
  contando cada edificio del Catastro en su cuadro de 100 m tantas veces como viviendas tiene).
- **Las plazas hacia Madrid**: las de tren, Metro y autobús que salen cada hora de 7 a 9 y llegan
  a Madrid capital, por cada 1.000 vecinos (`capacidad.py`, `fuentes/capacidad.json`). Plazas por
  vehículo, con fuente en el script: 997 por tren de Cercanías (Civia de cinco coches, contado
  simple), 1.260 / 609 / 637 en las líneas 10A (serie 7000 de seis coches, ficha de AnsaldoBreda),
  10B (serie 8000 de tres coches, Vía Libre) y 11 (serie 9000 de tres coches: la mitad de las 1.274
  de la de seis, Vía Libre), 204 por Metro Ligero (Citadis 302, Metro Ligero Oeste) y 79 por autobús
  (los interurbanos de 13 m que incorporó el Consorcio en 2024). Antes se citaba la Wikipedia en
  inglés, que no da ninguna capacidad. La gente que va a Madrid a esa hora sale del
  estudio básico de movilidad.

Después, **«Si falla el tren»**: lo mismo sin la **línea principal** de cada ciudad, la de tren,
Metro o Metro Ligero con más plazas hacia Madrid (`principal.py`; en Parla y Getafe, la C-4; en
Alcorcón y Alcobendas, el Metro 10), con todo lo demás funcionando. Arriba, las plazas que quedan
(Parla conserva el 10 %, la última de las once) con la lista de las once; luego una tabla con el
tren a mano y la vivienda mediana, un día normal frente a sin la línea, con la diferencia en %; y
los cuatro mapas (Parla y la ciudad elegida, un día normal y sin su línea). Los mapas pintan el
término por zonas de 10 minutos hasta el destino elegido (Atocha, Sol, Nuevos Ministerios o
Plaza de Castilla), sobre las manzanas del Catastro; al tocar un punto, sus minutos (un segundo
toque lo quita). Se descartaron un mapa que cambiaba al hacer scroll y la versión «sin ninguna
línea de Cercanías», que a Getafe le quitaba también la C-3.

Es, como las zonas verdes, una cuenta nuestra sobre los GTFS oficiales del Consorcio; de estación
a estación da los mismos minutos que la consulta oficial de horarios de Renfe. Método, fuentes,
resultados y cautelas de los tiempos en `herramientas/transporte/fuentes/ciudad.md`.

```
python3 herramientas/transporte/tiempos.py --descargar     # GTFS del Consorcio a /var/tmp/transporte
python3 herramientas/transporte/ciudad.py --ciudades parla getafe leganes fuenlabrada mostoles alcorcon alcobendas pinto torrejon pozuelo majadahonda
python3 herramientas/transporte/comprobar.py               # contrasta con horarios.renfe.com
python3 herramientas/transporte/capacidad.py               # plazas por línea y gente que va a Madrid (la línea principal sale de aquí)
python3 herramientas/transporte/sin_cercanias.py --mapa    # tiempos sin la línea principal, como el modo «sin» de cada ciudad (~5 min)
python3 herramientas/transporte/cobertura.py               # el tren a mano, con y sin la línea principal
python3 herramientas/transporte/vivienda_media.py          # la vivienda mediana, en todos los modos
python3 herramientas/transporte/indice.py                  # lo junta en datos/transporte.js
```

`ciudad.py` escribe los modos «tren» y «todo»; `sin_cercanias.py --mapa` añade «sin» a cada
`datos/transporte/<id>.js` sin tocar los demás, así que tiene que ir después. `indice.py` junta en
`datos/transporte.js` la cobertura, la vivienda mediana, las plazas por línea, el abono y las
estaciones en obras de `fuentes/obras.json` (hoy, Parla Norte, en amarillo en el mapa de Parla: sin
horario, no cuenta en ningún cálculo), sin recalcular los tiempos; la portada saca de ahí la línea
del tren de «Salir de la ciudad». `aligerar.py` deja cada `datos/transporte/<id>.js` en la mitad
sin cambiar lo que se ve: quita las celdas de campo sin tiempo, recorta las manzanas al encuadre y
guarda los tiempos como texto en base 36 (dos caracteres por celda); `ciudad.py` lo aplica al
escribir.

En la cautela de los tiempos va una frase sobre las incidencias de la C-4 (cifras del Consorcio
que difunde la Comunidad, citadas por la prensa y discutidas por Renfe); no hay fuente oficial por
línea. **Lo lejos que queda el trabajo** (`distancia.py`, `fuentes/distancia.md`) y **lo que cuesta
el abono** (`abono.py`, `fuentes/abono.md`) ya no están en la página desde el 28 y el 29-10-2026:
la distancia no la decide nadie, y el abono se quitó para aligerar. Sus datos siguen en
`datos/transporte.js` y en «Todos los datos» (`consulta.html`).

Necesita numpy y shapely, como `accesos.py`. Las once tardan unos 25 minutos en `ciudad.py` y caben
en una máquina de 2 GB. Para otra ciudad, su ayuntamiento en `ORIGENES` de `isocronas.py` (para la
estación de referencia) y añadirla a `--ciudades`. Mientras no esté calculada, su mapa lo dice.
`isocronas.py` hace el mapa al revés (hasta dónde se llega desde el ayuntamiento), que se descartó
para la web y queda para medir los empleos a los que se llega. `carriles.py` fue una exploración
de los carriles de todas las salidas por carretera (OpenStreetMap); no se usa en la web.

### Ver más

Las cautelas, fuentes y notas de letra pequeña que pasan de 360 letras se pliegan a tres líneas
con un botón «Ver más» (`assets/plegar.js`, en todas las páginas menos «Todos los datos»). Busca
por clase (`cautela`, `*__pie`, `*__nota`, `*-pie`, `*-nota`, `*fuente*`), solo pliega lo que se
ve en letra pequeña (menos de 15 px) y vuelve a mirar cada vez que cambia la página, porque muchas
se pintan con JavaScript al elegir ciudad. Para que un párrafo no se pliegue nunca:
`data-plegable="no"`.

### Compartir una sección

Las secciones con dato propio («El hospital», «Lo que le falta al hospital», «La espera», «El
médico de cabecera», la FP, las artes, «La escuela infantil» y «Lo que paga un vecino») llevan al final su cartel A4 (`CARTEL.boton`, de `assets/cartel.js`,
que ahora carga también el recuento; su diálogo es `#elige-fondo-dato` para no chocar con el
de `app.js`) y un botón «Compartir esta sección» (`CARTEL.enlace`): en el móvil abre el menú
de compartir; si no, copia el enlace. El enlace es `/<ciudad>/espera/` o
`/<ciudad>/impuestos/`, una página mínima que escribe `compartir.mjs` (`paginaSeccion`) con su
vista previa —las dos cifras, como las de las páginas— y manda a la sección con `?ir=espera` o
`?ir=paga`. `assets/indice.js` lee ese `?ir=` igual que un `#` que no es una ciudad y baja hasta
la sección. Abierta desde la carpeta, sin build, el enlace es `index.html?ir=espera#getafe`.

### Los carteles de economía e infraestructuras

Además del cartel de la portada (en `app.js`, que sabe del recuento), tres datos de economía
tienen su botón «Cartel para compartir» con Parla y la otra ciudad en dos columnas, cada una con la
cifra de su ficha: los puestos de trabajo por cada 100 vecinos que trabajan (debajo, para cuántos
vecinos que trabajan hay puesto), el plazo de pago a proveedores (debajo, «La ley pide 30») y la
deuda por vecino (debajo, la deuda total de cada ayuntamiento). Las cuatro piezas de `assets/contexto.js` (nivel de estudios, esperanza de vida,
pensión media y edad de los coches) llevan también el suyo, con Parla y la otra ciudad
frente a frente; sin dato de la otra ciudad (coches
en Alcobendas y Majadahonda) el cartel enseña solo a Parla, con su puesto entre las que tienen dato y
por qué no hay comparación. Las cuatro llevan además «Compartir esta sección»,
con su vista previa por ciudad (`/<ciudad>/estudios/`, `/vida/`, `/pensiones/` y `/coches/`, con imagen `<ciudad>-<clave>.png`,
que escribe `herramientas/compartir.mjs` desde `datos/contexto.js`; en Alcobendas y Majadahonda para los coches, la imagen enseña solo a Parla, con su
puesto y el motivo). Los monta `assets/cartel.js` con la misma maqueta, los mismos fondos y
el mismo QR que el de la portada; cada página le pasa la frase de entrada, la cifra, lo que mide y
las cajas, calculados al pulsar con la ciudad elegida. El cartel de inversión y gasto de la portada
(`app.js`, `cartelDinero`) monta los mismos datos que el de economía con `CARTEL.montar`.

En `dos`, cada columna admite `nota` (una línea corta bajo el nombre de la ciudad: el hospital, la salida
de la carretera, «sin la C-4») y `pie` (lo que dice la cifra, pegado a ella: «salen por cada una que
entra»). `CARTEL.frente` arma las dos columnas y pone el rojo solo en la de Parla, y `CARTEL.puesto` da el
puesto de Parla entre las ciudades con dato («la 4.ª más alta de las once»). El rojo va solo donde el título
de la pieza marca un sentido (`assets/sentido.js`) y a Parla le va peor, con la cifra tal como se ve: si
Parla va mejor, el cartel lo enseña igual, sin color.

### Una pieza, dos botones

Toda pieza con una cifra que la encabeza lleva los dos botones juntos: «Cartel para compartir» y
«Compartir esta sección», con su vista previa (`/<ciudad>/<clave>/`, imagen `<ciudad>-<clave>.png`).
Cuando una sección reúne varias cifras sin que una la encabece, se queda sin ellos. Las piezas con los
dos botones además de las de arriba:

| Página | Claves | Qué enseña |
|---|---|---|
| `vivienda.html` | `casas`, `comprar`, `alquilar`, `publica`, `desahucios` | viviendas nuevas por cada 100 vecinos nuevos; valor de la vivienda media; alquiler mediano al mes; viviendas de la Agencia de Vivienda Social por 1.000 habitantes; demandas de alquiler por 100.000 habitantes |
| `economia.html` | `trabajo`, `paro`, `renta`, `severa`, `pobreza`, `edad`, `vulnerables`, `produce`, `inversion`, `gasto`, `deuda`, `pmp` | puestos por cada 100 vecinos que trabajan; tasa de paro; renta bruta por persona; de cada 100 vecinos, bajo el 40 % y bajo el 60 % de la mediana de España; la pobreza por edad (tres grupos en una pieza); de cada 100 vecinos, los que viven en un barrio vulnerable; PIB por habitante; inversión y gasto del ayuntamiento por vecino; deuda viva por vecino; días de pago a proveedores |
| `sanidad.html` | `pediatras` | tarjetas de 0 a 13 años por plaza de pediatra |
| `inclusion.html` | `personas` | personas con discapacidad reconocida por 1.000 vecinos |
| `index.html` (dinero) | `inversion`, `gasto` | los mismos del dinero de economía, con las mismas claves y la misma vista previa |
| `infraestructura.html` | `tren`, `atocha`, `plazas`, `falla`, `colas`, `sentidos` | viviendas con estación a 15 minutos andando; minutos hasta Atocha desde la vivienda mediana; plazas hacia Madrid por hora por cada 1.000 vecinos; plazas que quedan sin la línea principal; parte de las salidas por carretera que se lleva la salida más usada; cuántos salen por cada uno que entra |
| `vivienda.html` | `barrios`, `sociedades`, `hacinamiento` | por cuánto se multiplica el alquiler del metro cuadrado entre la zona más barata y la más cara; viviendas de sociedades con más de 100 en la ciudad; hogares de 5 o más personas en 60 m² o menos |
| `economia.html` | `remanente`, `deuda-anual`, `ingresos-propios`, `comunidad` | remanente de tesorería, intereses y devolución de préstamos, ingresos propios y transferencias de capital de la Comunidad, por habitante (en `comunidad`, también la línea con los fondos del Estado y de la Unión Europea) |
| `sanidad.html` | `consultas`, `pruebas` | días de media en lista para la primera consulta con el especialista y para una prueba, con el hospital de cada ciudad |

Cómo se monta una pieza nueva:

1. En el HTML, un hueco `<div class="seccion__botones" id="<clave>-botones"></div>` al final de la
   sección, donde lo llevan las piezas vecinas. Las fichas del dinero (`economia.js`) y de la portada
   (`app.js`) lo crean ellas mismas dentro de la ficha, con el mismo id.
2. En el JavaScript de la página, `CARTEL.boton({ id, datos, ciudad, titulo })` y `CARTEL.enlace({ url,
   titulo })` con las cifras de la propia pieza, con su redondeo. El cartel enseña Parla y la otra ciudad
   en dos columnas (`dos`). Las cifras grandes van sin «%» ni «€» pegados: la unidad va en el texto
   («euros al mes», «por ciento»).
3. En `herramientas/compartir.mjs`, la entrada de `CIFRAS` (título, cifra de cada ciudad, pie con la fuente y
   la fecha, descripción) y la línea de la lista de secciones con su destino (`?ir=` lleva al elemento con
   ese id de la página). Se calcula desde `datos/*.js`, con las mismas cuentas que el navegador. Si a
   una ciudad le falta el dato (`v` devuelve `null`) y la entrada tiene `sola`, la imagen enseña solo a
   Parla con el motivo, como en la edad de los coches: pasa en `casas` con Fuenlabrada, que perdió
   vecinos, y en `hospital` con Alcobendas, cuyo hospital (el Infanta Sofía) no tiene camas en el catálogo. Con `omitir`, no hay vista previa: lo usan `inversion` y `gasto` cuando Parla se quedaría
   prácticamente igual (menos de un 1 %), el mismo caso en que la web no ofrece cartel.
4. La prueba exige los dos botones sola: deriva las piezas de la página (ver «Las comprobaciones»). Solo hay
   que tocar `herramientas/comprobar/excepciones.mjs` si la pieza nueva no debe llevarlos.

La cifra de las imágenes se achica si es larga (`288.935 €`) para que quepa en su columna. Las piezas con
líneas debajo de la cifra (`linea`), una línea bajo el nombre (`nota`) o una frase de puesto (`pos`) las
declaran en su entrada de `CIFRAS`, y `imagenPareja` las pinta. `PIEZAS_JSON=/ruta.json node
herramientas/compartir.mjs` vuelca las cifras y las líneas de cada imagen para cotejarlas con el cartel.

De las piezas de arriba, estas llevan cuenta propia:

- **`falla`** nombra la línea principal de cada ciudad. En Majadahonda la C-10 y la C-7 llevan las
  mismas plazas (3.988), y la página elige la primera de su lista, la C-10; quitar una u otra deja el
  mismo porcentaje, así que el cartel y la imagen dicen «sin la C-10 o la C-7» y lo explican. La página
  dice lo mismo allí donde habla de plazas (`sinLaLinea`, calculado del empate); los mapas y los minutos,
  que quitan una línea concreta, nombran solo esa.
- **`colas`** añade, en una caja, lo llena que va el tramo más cargado de la A-42 de 7 a 8 (de
  `datos/a42.js`, la misma cuenta que el mapa: la gente que pasa sobre lo que cabe).
- **`sentidos`** pone en cada columna la cifra junto a su verbo, porque una dice «salen por cada una que
  entra» y otra puede decir «entran por cada una que sale».
- **`sociedades`** dice «ninguna sociedad con más de 100» donde no hay (Fuenlabrada).
- **`remanente`** lleva el signo menos y, solo si sale de los datos, que Parla es la única en negativo.
- **`pruebas`**: la demora de Parla baja de 155,9 días (septiembre de 2024) a 111 y 26 (2025 y 2026). Es
  el dato que publica el servicio de listas de espera del SERMAS (opción «Total», hospital Infanta
  Cristina, volcado de nuevo el 10-11-2026), y la baja es gradual mes a mes y viene sobre todo de las
  ecografías, las mamografías y los TC. La fuente no explica el cambio.

Quedan sin ellos, porque no tienen una cifra que las encabece: en `vivienda.html`, el resto de «Cómo son las casas»
(seis datos sin jerarquía) y las rentas de «De un barrio a otro»; en `economia.html`, las cuentas del
ayuntamiento que no están en la tabla de arriba y las fichas de paro, renta y producción; en `sanidad.html` y
`educacion.html`, «Lo que hay» (varios indicadores del recuento, que ya tienen su cartel en la portada).

Todos los carteles de las páginas enseñan Parla y la otra ciudad en dos columnas (`dos`); solo llevan una
cifra el cartel general de la portada («le faltan N»), la cartera del hospital (las unidades que faltan) y los
casos «Parla sola» por falta de dato de la otra ciudad.

Los enlaces con `?ir=` bajan a la sección de golpe, sin el scroll suave de la página (`indice.js`): con la
animación en marcha, lo que pliega `plegar.js` al terminar de cargar movía el apartado y se llegaba pasado
de largo.

### La vista previa de cada ficha del recuento

Cada ficha del recuento de la portada (`article.ind#ind-<id>`, plegada bajo su línea) lleva al pie
los mismos dos botones que el resto de la web: «Cartel para compartir» y «Compartir esta sección»
(`CARTEL.enlace`, en `acciones()` de `assets/app.js`). El enlace publicado es `/<ciudad>/ind-<id>/`
(`/getafe/ind-metro/`) y, desde la carpeta, `index.html?ir=ind-metro#getafe`. La página que escribe
`herramientas/compartir.mjs` manda a `/?ir=ind-<id>#<ciudad>`: `app.js` abre la ficha y `indice.js`
baja hasta su fila.

- **Una plantilla, no una entrada por indicador.** El bucle de `compartir.mjs` recorre
  `CALCULO.fichas(D, ciudad)` (en `assets/calculo.js`): las fichas que pinta la portada para esa
  ciudad, las que le faltan (dentro y fuera del recuento) y «Donde Parla tiene más». Las filas de
  «Donde están igual» no tienen ficha y no tienen vista previa; inversión y gasto siguen con sus
  claves `inversion` y `gasto`. Añadir un indicador a `datos/datos.js` le da su vista previa sin tocar
  nada más.
- **Las cifras salen de la misma cuenta que la ficha.** `calculo.js` guarda el formato (`num`,
  `numTasa`, `enSuperficie`…), el titular (`titularFicha`) y las dos cifras de las columnas
  (`tasasFicha`); `app.js` los usa para pintar y `compartir.mjs` para la imagen, así que el redondeo y
  la frase del hueco son los mismos. La imagen enseña el título, la ley («Por cada 100.000
  habitantes»), Parla y la otra ciudad frente a frente con la cifra de las columnas de la ficha, el
  hueco tal como lo dice el titular y el pie con la fuente del indicador y la de su población de
  referencia. La descripción de la vista previa lleva las mismas cifras y el titular.
- **Imágenes** `<ciudad>-ind-<id>.png` (1200×630). La ficha del hospital, cuando a Parla le faltan
  unidades, usa la imagen `<ciudad>-cartera.png` (la de `/<ciudad>/cartera/`), que dice la misma
  cifra; el build falla si no coinciden. Cuando Parla tiene más, o la otra ciudad no tiene hospital,
  tiene la suya, con las unidades que se comparan de cada una. Ninguna otra ficha reutiliza una
  imagen de otra página: las de `fp`, `artes` o las camas miden otra cosa (otro divisor) y no
  dirían lo mismo que la ficha.
- **Prueba de las cifras.** `FICHAS_JSON=/ruta.json node herramientas/compartir.mjs` vuelca lo que se
  pintó en cada imagen (clave, titular, las dos cifras, ley, pie) para cotejarlo con el texto de
  cada ficha en un navegador. `herramientas/comprobar.mjs` exige que cada ficha tenga sus dos
  botones.

### Todos los datos: la página de consulta

`consulta.html` junta casi todos los datos de la web (108: población, equipamientos, vecinos y
economía, cuentas del ayuntamiento, vivienda e infraestructuras) con las once ciudades a la vez.
A la izquierda, la lista, con buscador; a la derecha, cada dato elegido con las once ordenadas en
barras, Parla en azul, su fuente y un enlace a la página que lo explica; todos en una tabla,
ordenable por cualquier columna; o en gráfica, de dos formas: juntos, con los que se miden igual
(%, euros, «por cada 100.000»…) en líneas o columnas de colores sobre una misma escala, o uno frente a
otro, en una gráfica de puntos con un dato en cada eje. La selección va en la dirección
(`?d=dinero-renta,cobertura&vista=grafica&g=cruce&x=dinero-renta&y=cobertura`) para compartirla.

**Compartir esta vista.** El botón de la barra de vistas (el mismo `CARTEL.enlace` que «Compartir esta
sección», con otro rótulo) copia la dirección con lo elegido y, en el móvil, abre el menú de compartir
del sistema. En la web publicada, con un solo dato y la vista «Uno a uno», el enlace es
`/consulta/<dato>/`, con la vista previa de ese dato; con varios datos o en tabla o gráfica, la
dirección completa con su `?d=…&vista=…`, y su vista previa es la genérica (`consulta.png`: «Todos los
datos», cuántos datos y de cuántas ciudades hay, y los apartados del catálogo con cuántos datos tiene cada
uno; sin cifras de ninguna ciudad. Todo sale del catálogo, `imagenConsultaGeneral()` en `compartir.mjs`; la
línea «Uno a uno, en tabla o en gráfica, y para descargar» describe las tres vistas y el CSV de la página, y
el build pone el número en `og:title` y `og:description`). `consulta.html` carga `cartel.js` y `qr.js` solo para ese botón.

**Vista previa por dato.** El catálogo vive en `assets/consulta-catalogo.js` (`window.CONSULTA`: `CAT`,
`cifra`, `filas`, `puesto`), que cargan la página y el build; `assets/consulta.js` solo pinta. El build
(`herramientas/compartir.mjs`, `imagenConsulta(d)`) escribe, para cada dato del catálogo,
`dist/consulta/<dato>/index.html` (etiquetas og y redirección a `consulta.html?d=<dato>`) e
`assets/compartir/consulta-<dato>.png` (1200×630: nombre del dato, las once en barras en el orden de la
página, con la cifra escrita como en su tabla, Parla en azul, y la unidad, el año y la fuente en el pie;
las ciudades sin dato, fuera de las barras, en una línea «Sin dato: …»). La descripción lleva la cifra de
Parla y su puesto entre las ciudades con dato. Añadir un dato al catálogo le da su vista previa sin tocar
nada más; todos los datos del catálogo son numéricos, así que ninguno queda fuera. `/consulta/` (sin dato)
manda a `consulta.html`. `CONSULTA_JSON=/ruta.json node herramientas/compartir.mjs` vuelca lo que se pintó
en cada imagen para cotejarlo con la tabla de la página. `herramientas/comprobar.mjs` exige el botón.

No calcula nada nuevo: el catálogo (`assets/consulta.js`) repite las cuentas de cada página sobre
los mismos ficheros de `datos/`. Al añadir un dato a una página, añádelo también ahí. Se quedan
fuera los desahucios (por partido judicial) y los tiempos de los mapas de transporte (cambian de
un punto a otro). Enlaza desde un botón de la portada y desde el índice de las demás páginas.

### Una casa: la página de la vivienda

**La parte pública** está en `vivienda.html`, que se publica como `/<ciudad>/vivienda/`, y en la
web principal: el bloque «Vivienda» antes del método, con las casas por cada 100 vecinos nuevos,
y un botón azul con una casa en la portada («Vivienda»). Abre con los vecinos nuevos frente a las viviendas nuevas, y
después una sección por tema:

| Sección | Qué enseña | Fuente |
|---|---|---|
| Vecinos y viviendas | Viviendas nuevas por cada 100 vecinos nuevos 2015-2025, frente a los hogares que forman 100 personas al tamaño medio de hogar; vecinos y viviendas sumados año a año | Catastro (unidades residenciales) vía Almudena; INE padrón; INE ADRH 2024 |
| Comprar | Valor de la vivienda media (tasado × superficie construida media: la útil del Censo entre 0,83, el factor con que el INE la sacó de la del Catastro, Metodología de los Censos 2021, figura 37); años de renta de un hogar; valor tasado €/m² trimestral 2005-2026; subida en 10 años; frente al máximo de 2007-08; recibo del IBI estimado de la vivienda media; compraventas por 1.000 hab. | MIVAU (valor tasado, transacciones); INE ADRH 2024; Censo 2021 vía Almudena; Hacienda (tipos IBI 2026) y Catastro (valor catastral residencial 2026) |
| Alquilar | Alquiler mediano €/mes; de cada 100 € de renta del hogar, los del alquiler; €/m² 2015-2024; contratos nuevos 2024; % de hogares de alquiler | MIVAU SERPAVI (IRPF); AEAT viviendas declaradas en el IRPF; INE Censo 2021 |
| De quién son | De cada 100 viviendas: personas, sociedades (y las de más de 100 en la ciudad), administraciones; vecinos que cobran un alquiler; vivienda pública de la AVS; la venta del IVIMA | Catastro (padrón del IBI 2026); AEAT IRPF por municipios 2024; AVS; Cámara de Cuentas y BOCM |
| De un barrio a otro | Sección censal más barata y más cara en alquiler €/m² (≥ 30 alquileres) y más pobre y más rica en renta por hogar | SERPAVI por sección 2024; INE ADRH 2024 por sección |
| Vivienda pública y ayudas | Viviendas de la AVS por 1.000 hab.; adjudicaciones a nuevos inquilinos 2023-2025 por 10.000 hogares; si la ciudad tiene viviendas del Plan Vive; ayudas al alquiler 2023 y Bono Alquiler Joven 2022 concedidos por 1.000 hogares de alquiler | AVS (patrimonio e informes de gestión); nota de prensa de la Comunidad (19-08-2026); datos abiertos de la Comunidad de Madrid |
| Cuando no se puede pagar | Demandas por alquiler y desahucios por 100.000 hab., 2013-2025, en dos gráficos | CGPJ, por partido judicial |
| Cómo son las casas | Vacías; antigüedad; hogares de 5 en 60 m²; jóvenes de 25-34 con sus padres; viviendas en edificios de 4+ plantas sin ascensor (2011); superficie media | INE Censo 2021 y Censo 2011 (tablas a medida) |

**Para rehacerlo:**

```
python3 herramientas/vivienda/adrh.py 2024   # pone al día la renta del INE (ADRH) en parque, alquiler y barrios
python3 herramientas/vivienda.py       # lee herramientas/vivienda/fuentes/*.json, escribe datos/vivienda.js
```

Los `.json` de `herramientas/vivienda/fuentes/` son lo extraído de cada fichero oficial, con la URL
exacta del fichero y de la página; cada `.md` dice cómo se sacó, las cautelas y lo que no se
encontró.

**Cautelas que la página dice:**
- La tasación no es el precio de venta.
- SERPAVI y la AEAT solo ven el alquiler que los particulares declaran en el IRPF. En 2021 los pisos declarados en Parla eran el 65,4 % de los hogares de alquiler del Censo, la cobertura más baja de las once.
- Los juzgados cuentan por partido judicial. Parla comparte el suyo con Pinto, así que en esa sección Pinto y Parla tienen las mismas cifras. Getafe, Leganés, Alcorcón y Pozuelo coinciden con su partido; los demás incluyen otros municipios, y la página dice cuáles.
- En 2025 parte de los desahucios los practicaron los servicios comunes de ejecución de los tribunales de instancia, que el Excel del CGPJ no incluye: se suman desde la base PC-Axis (tabla OUSCEJ008).
- Las demandas «por alquiler» son los verbales arrendaticios ingresados: también las que reclaman el piso al acabar el contrato.

**Lo que se buscó y no está:**
- **% de fondos buitre.** No hay fuente oficial por municipio. El Catastro distingue personas de sociedades, pero no da nombres, y cuenta el tamaño de cada sociedad dentro del municipio.
- **Fianzas de la Comunidad de Madrid.** Serían el dato de alquiler más reciente; no se publican por municipio.
- **Precio notarial por municipio.** Exige registrarse en penotariado.com.
- **Viviendas terminadas y protegidas por municipio.** Solo por provincia; la serie municipal de licencias de Almudena acaba en 2019 y tiene huecos.
- **Reparto por municipio de la venta del IVIMA.** Solo en prensa (Público, 2022: 240 en Parla); la página lo dice así.
- **Ayudas al alquiler por municipio.** Existen en datos abiertos de la Comunidad (2022-2023), pero son convocatorias sueltas y no entraron.

### Lo que paga un vecino: los impuestos municipales

Sección `#paga` de `economia.html` (`paga()` en `assets/economia.js`), con `datos/impuestos.js`,
que escribe `herramientas/impuestos.py` desde `herramientas/impuestos/impuestos.json`. Ese JSON
lo saca `herramientas/impuestos/impuestos.py` (`python3 -I`; descargas en `/var/tmp/impuestos/`)
de los tipos de 2026 de Hacienda (IBI, vehículos, ICIO, IAE), el valor catastral medio
residencial del Catastro (tablas URBO4228 y URAO4228) y la ordenanza de basuras de cada ciudad.
Los tipos del IBI cuadran con los que ya usa la vivienda.

- **Dos cuentas**: la misma vivienda en las once (valor catastral mediano, 83.647 €) y la
  vivienda media de cada una; en las dos, IBI más un coche de 12 a 15,99 CV (cuota mínima legal
  de 71,94 € por el coeficiente de cada ciudad). Responde a «Parla recauda lo que menos: ¿cobra
  menos o sus vecinos tienen menos?». En 2026, con la misma casa Parla es la 7.ª más barata de 11
  y su tipo del IBI (0,433 %) es más alto que el de seis; con su casa, la 3.ª. Lo que la abarata
  es el valor de las casas.
- **Basuras, aparte y sin sumar**: Parla tiene la tasa aprobada para 2026 y, según la prensa, el
  alcalde anunció que no se cobrará, sin acto oficial; Alcorcón aplazó el cobro a 2027; Pinto
  cobra con un coeficiente anual que no publica; Pozuelo es una estimación por tramo. Las notas
  cortas que salen en la página están en `BASURAS`, en `herramientas/impuestos.py`.
- **Fuera**: plusvalía e ICIO (en el JSON, no en la página) y las bonificaciones.

### El dinero: la página de la economía

**La parte pública** está en `economia.html`, que se publica como `/<ciudad>/economia/`. En la web
principal, «Detrás de todo, el dinero» se queda con inversión, gasto (con su cartel) y deuda viva
—las series de `contexto.dinero` con `portada: true`— y enlaza a la página, que también tiene botón
en la portada («Economía»). Abre con los puestos de trabajo por cada 100 vecinos que trabajan, y
después:

| Sección | Qué enseña | Fuente |
|---|---|---|
| Dónde se trabaja | Puestos de trabajo (afiliaciones por centro de trabajo, 31-12) por cada 100 vecinos afiliados (1-1 siguiente), 2013-2025; % de ocupados que trabaja en su municipio (2023); % de vecinos afiliados con contrato de trabajo que trabajan a tiempo parcial (1-1-2026, cuenta nuestra, con la Comunidad; los afiliados con tipo de jornada son los mismos que tienen contrato: el «no consta» es igual en las dos tablas de la Comunidad, 6.329 en Parla); en qué trabajan los vecinos: de cada 100 con trabajo, los de cada tipo de ocupación (los nueve grandes grupos del INE juntados en cinco, 2023) | Comunidad de Madrid (Seguridad Social), por ubicación y por residencia; INE, Censo anual (tabla 69986) |
| Quien no encuentra trabajo | Tasa de paro (la de siempre); parados registrados por 100 hab. de 16-64, 2015-2025, con mujeres y menores de 25 en la nota; % de contratos indefinidos 2025 | INE Indicadores Urbanos; SEPE (paro y contratos); INE, Censo anual y padrón por edad |
| Lo que entra en casa | Renta bruta por persona 2024 (la serie `renta` de `datos.js`), con la fila de la Comunidad de Madrid del propio atlas (tabla nacional 53689); renta neta por persona 2015-2024; por hogar; renta bruta por declaración, con el rendimiento del trabajo en la nota (y el de la Comunidad, de la Agencia Tributaria); Gini y P80/P20, con la Comunidad; de cada 100 € de renta, de dónde salen | INE, ADRH 2024 (tablas 31097, 31098, 37727, 53688, 53689); Agencia Tributaria, IRPF por municipios 2024 y por comunidades |
| Quien vive en riesgo de pobreza | Entradilla con la mediana de España y la de cada ciudad (la base del umbral); pobreza severa (bajo el 40 %) y riesgo de pobreza (bajo el 60 %), en ese orden y con el mismo peso (misma ficha, cartel cada una), con la Comunidad y España, y bajo 7.500 € en la nota de la severa; por edad, una sola pieza con los tres grupos (como la espera de sanidad), con cartel; hogares con Ingreso Mínimo Vital por cada 100 vecinos en pobreza severa (cuenta nuestra) | INE, ADRH 2024 (tablas 31099, 31102, 31103 y las nacionales 53690, 53694, 53695); elDiario.es con datos de la Seguridad Social |
| Los barrios vulnerables | De cada 100 vecinos, los que viven en un barrio vulnerable (Censo 2021), con el total de los 23 municipios analizados de la Comunidad y, en la nota, los catálogos de 1991, 2001 y 2011 | Ministerio de Vivienda y UPM, Catálogo de Barrios Vulnerables 2021 |
| Lo que se produce | PIB por habitante (el de siempre); empresas por 1.000 hab.; peso de la construcción en el PIB y en el empleo; de cada 100 empresas, de qué sector | INE, DIRCE 2025 (tabla 4721); Comunidad de Madrid, PIB por rama y afiliados por rama |
| Las cuentas del ayuntamiento | Las cinco series municipales de siempre (la inversión, solo en «Las huellas de la deuda», con su id `dinero-inversion` y su cartel `inversion`), y además: intereses + amortización (cap. 3 + 9 de gasto) y su peso en el gasto, con los intereses y la demora en la nota; ingresos propios (cap. 1-3); transferencias del Estado (art. 42); periodo medio de pago; remanente de tesorería ajustado a 31-12-2024; «En qué gasta el ayuntamiento, por vecino» (las seis áreas de la clasificación por programas, con barras de largo proporcional al gasto total) y «Las huellas de la deuda» (art. 35 de gasto, cap. 9 de ingresos sumado 2021-2024, cap. 6 de gasto; y lo que el Estado retiene de la participación en sus tributos para cobrarse deudas, de `fuentes/pie.json`); en la cautela, el transporte público (política 44) de cada ciudad, de `fuentes/transporte.json` (`herramientas/economia/transporte_extraer.py`; en Parla, el tranvía, con las pruebas en `fuentes/transporte.md`) | CONPREL 2021-2024, con el mismo método que gasto e inversión; Hacienda, PMP mensual |

**Para rehacerlo:**

```
python3 herramientas/economia/cuentas_extraer.py   # CONPREL y PMP → fuentes/cuentas.json (la primera vez, ~20 min)
python3 herramientas/economia/ocupacion.py         # INE, tabla 69986 → fuentes/ocupacion.json
python3 -I herramientas/economia/pobreza.py        # ADRH, barrios vulnerables, jornada, IMV → fuentes/pobreza.json
python3 herramientas/economia.py                   # lee herramientas/economia/fuentes/*.json, escribe datos/economia.js
```

Cada `.json` de `herramientas/economia/fuentes/` lleva la URL exacta de los ficheros, y cada `.md`
cómo se sacó, las cautelas y lo que no se encontró.

**Cautelas que la página dice:**
- Un puesto es una afiliación con centro de trabajo en la ciudad, la ocupe quien la ocupe; los autónomos cuentan donde declaran el centro, y desde 2021 cada régimen va redondeado a 5.
- El Censo saca el lugar de trabajo de registros: no ve el teletrabajo, y el porcentaje sale bajo en todas.
- El paro registrado no es la tasa de paro, y los jóvenes se apuntan poco. En 2020 no hay cociente: no hay población por edad de ese año.
- En contratos indefinidos Parla sale la primera de las once, y la página lo dice.
- ADRH y Agencia Tributaria no se mezclan: uno divide entre personas y hogares; la otra, entre declaraciones, y Parla tiene el índice declarativo más bajo (51,5 por cada 100 habitantes).
- El DIRCE cuenta la sede, y en 2023 rompió la serie: no se compara con años anteriores.
- En los intereses de Parla, más de la mitad son de demora. Su amortización es baja porque ha refinanciado: 408 M€ de préstamos nuevos en 2022 y 2023.
- El remanente es solo del ayuntamiento, sin organismos autónomos; es un saldo, así que vale el de 2024 y no la media.
- Pinto y Majadahonda publican el periodo medio de pago por trimestres.

**Lo que se buscó y no está:**
- **Áreas de gasto (primer dígito de programas).** Cuadran con el total, pero el reparto entre las áreas 1, 4 y 9 depende de cada ayuntamiento: Parla apunta el tranvía en la 4 y Pinto las vías públicas, que el resto lleva a la 1.
- **Ahorro neto.** El legal usa la anualidad teórica y Hacienda no lo publica por municipio; el calculado sobre la liquidación es nuestro, así que no entra.
- **Plan de ajuste.** No hay una relación oficial descargable por municipio.
- **Matriz origen-destino del Censo.** El INE no la publica en tablas.
- **Locales, sociedades nuevas y altas de autónomos por municipio.** Solo por provincia o región.

### CONPREL: qué se puede sacar de los presupuestos municipales

La aplicación de Hacienda para consultar presupuestos y liquidaciones de las entidades locales
—[CONPREL](https://serviciostelematicosext.hacienda.gob.es/SGFAL/CONPREL)— parece interactiva,
pero publica un volcado descargable con el máximo desglose, una base Access por ejercicio y unos
50 MB comprimidos:

```
https://serviciostelematicosext.hacienda.gob.es/SGFAL/CONPREL/Consulta/DescargaFichero
    ?CCAA=&TipoDato=Liquidaciones&Ejercicio=2024&TipoPublicacion=Access
```

Se lee con `mdbtools`. Dentro: `tb_inventario` (entidades y población), `tb_funcional`
(gasto por entidad × capítulo económico × programa), `tb_economica` y sus dos versiones
consolidadas, que eliminan las transferencias internas entre un ayuntamiento y sus organismos
autónomos. Los once municipios están los cuatro ejercicios, salvo Pozuelo de Alarcón, que no
aparece en 2022 ni en 2023.

**Limpieza viaria (programa 163) no sirve, y el dato lo demuestra.** Parla aparece como la que
más gasta de las ocho: 90,30 € por habitante en 2024, frente a 53,30 de Getafe y 43,79 de
Alcobendas. Pinto aparece con cero. No es que Parla barra más ni que Pinto no barra: cada
ayuntamiento reparte el gasto entre el 163 y el 162 (recogida de residuos) como quiere. Parla
declara 17,43 €/hab en el 162 y Getafe 63,12. Sumando los dos programas, Parla queda en 107,73 y
Getafe en 116,42, y el orden se da la vuelta. Lo mismo pasa con instalaciones deportivas —el
programa 342 sale a cero en Parla, Alcorcón y Móstoles, que lo imputan al 340 o al 341— y con
seguridad. El desglose por programa de esta fuente sirve para leer un ayuntamiento, no para
comparar ocho.

**Lo que sí aguanta la comparación es el capítulo económico**, que no depende de cómo cada quien
etiquete sus programas. Consolidado, por habitante —con las cifras oficiales del INE a 1 de enero de 2025, las mismas
que usa la web— y en todos los ejercicios:

| Inversión real, € por habitante | 2021 | 2022 | 2023 | 2024 | media |
|---------------------------------|-----:|-----:|-----:|-----:|------:|
| **Parla**                       |    8 |   18 |   57 |    8 | **23** |
| Móstoles                        |  109 |   51 |   27 |   21 |    52 |
| Pinto                           |   16 |   35 |  117 |   53 |    55 |
| Alcorcón                        |   56 |   48 |   40 |   89 |    58 |
| Alcobendas                      |   46 |   63 |  185 |   79 |    93 |
| Fuenlabrada                     |   55 |   61 |  132 |  146 |    98 |
| Leganés                         |  129 |  200 |   73 |   26 |   107 |
| Pozuelo de Alarcón              |  120 |    — |    — |  119 |   119 |
| Majadahonda                     |   30 |   44 |  307 |  160 |   135 |
| Torrejón de Ardoz               |   97 |  128 |  163 |  182 |   142 |
| Getafe                          |   93 |  175 |  265 |   92 |   156 |

**Impuestos directos** (capítulo 1 de ingresos, derechos reconocidos netos, consolidado, media
de 2021 a 2024): Parla 254 € por habitante, la última de las once; Leganés 326, Torrejón de
Ardoz 358, Fuenlabrada 367, Móstoles 370, Pinto 433, Getafe 460, Alcorcón 470, Majadahonda 518,
Alcobendas 707 y Pozuelo de Alarcón 733 (media de 2021 y 2024). Los usa la nota de cierre del
dinero, que compara Parla con la ciudad elegida.

Parla invierte una séptima parte que Getafe por habitante, y es la última de las once en tres de
los cuatro ejercicios. El gasto total por habitante también la deja abajo (media de 780 €), pero
ahí Leganés está a un pelo (782 €) y 2022 fue un año raro en Parla, así que no es un dato
redondo. El de inversión sí.

Estas dos cifras están en la web, en la sección **«Detrás de todo, el dinero»**, y en
`economia.html`, junto a la renta, al PIB municipal y a la tasa de paro. Van aparte del recuento porque son euros y no equipamientos, y
la nota de cierre dice expresamente lo que la fuente no puede separar: cuánto de la inversión que
falta es infrafinanciación y cuánto es la deuda que Parla arrastra en su plan de ajuste.

Gasto e inversión se dicen además **en euros al año**, con la misma cuenta que el resto de la web:
lo que la otra ciudad pone por habitante, por la población de Parla. «Con la inversión de Getafe,
Parla invertiría 18,3 millones de euros más al año.» Por debajo de un 1 % de diferencia la web
dice que se quedaría prácticamente igual —es el caso del gasto de Leganés— y no ofrece cartel. Renta,
PIB y paro no se dicen así: describen a los vecinos, no lo que decide el ayuntamiento.

Las series comparan como el resto de la web, Parla contra la ciudad elegida, con una fila más
cuando hay una media de referencia comparable. Desde diciembre de 2026 las filas van **de mayor a
menor** (`ficha()` de `economia.js` y `filasDinero()` de `app.js`), con las medias de referencia
dentro del orden. La **tasa de paro** (INE Indicadores
Urbanos, 2024) no lleva esa fila: la fuente da la tasa por ciudad y no publica una media de la
Comunidad comparable, y la de la EPA es otra encuesta. No es el paro registrado: mide a quien
busca trabajo y no lo encuentra sobre la población activa.

En gasto e inversión la media es la de **todos** los municipios de Madrid que liquidaron —entre
153 y 158 según el año, unos 6,7 millones de habitantes—, incluida la capital. Madrid capital la
empuja hacia arriba: 1.345 € de gasto y 139 € de inversión con ella, 1.032 € y 112 € sin ella.
Se enseñan las dos en la gráfica, una fila cada una, porque el argumento aguanta con
las dos y así no hay nada que discutir.

### Deuda viva: saldo a 31 de diciembre de 2025

En **«Detrás de todo, el dinero»** se añade la deuda viva, separada del gasto y la inversión
anuales. Fuente: [Ministerio de Hacienda, ayuntamientos a 31/12/2025 (XLSX)](https://www.hacienda.gob.es/cdi/sist%20financiacion%20y%20deuda/informacioneells/2025/deuda-viva-ayuntamientos-202512.xlsx),
hoja `Datos`, provincia `28`, códigos municipales `006`, `007`, `058`, `065`, `074`, `092`, `106`,
`113`, `148`, `115` y `080`. Los nombres llevan espacios finales. Los importes originales están
en **miles de euros**: se multiplican por 1.000 y se guardan como euros en `saldoEuros` de `datos/datos.js`.

| Municipio | Deuda viva, € | € por habitante |
|---|---:|---:|
| Parla | 520.280.348,98 | 3.784,66 |
| Torrejón de Ardoz | 84.343.046,60 | 587,65 |
| Alcorcón | 88.015.077,75 | 500,89 |
| Fuenlabrada | 66.913.976,00 | 352,04 |
| Leganés | 22.803.520,30 | 116,50 |
| Getafe | 8.244.964,00 | 42,67 |
| Alcobendas | 2.329.165,00 | 18,88 |
| Móstoles | 3.020.356,00 | 14,06 |
| Pozuelo de Alarcón | 278.975,00 | 3,11 |
| Majadahonda | 185.111,00 | 2,51 |
| Pinto | 1.333,00 | 0,02 |

La tasa se calcula con las cifras oficiales del Padrón a **1 de enero de 2025** de `BASES.total`,
las mismas que usa la web. Se conserva el cociente sin redondear y se muestran dos decimales:
Pinto tiene un saldo pequeño, pero distinto de cero. No se añade una media regional sin calcularla
con un perímetro y una población comparables.

El titular compara los dos saldos totales con el mismo formato legible que el resto del dinero:
millones de euros con un decimal. Los importes inferiores al millón se mantienen sin redondear
al millar, para que los 1.333 € de Pinto sigan apareciendo como 1.333. Las cifras exactas se conservan
en los datos y en la tabla anterior.

Hacienda [define el saldo financiero](https://www.hacienda.gob.es/es-ES/CDI/Paginas/SistemasFinanciacionDeuda/InformacionEELLs/DeudaViva.aspx)
a partir de información del Banco de España. No representa toda la deuda comercial ni el pago
anual de intereses y amortización. No se convierte a «euros menos al año», no genera un cartel de
gasto y no entra en `indicadores`, en lo que falta o sobra ni en el total de equipamientos.
El saldo por sí solo no cuantifica cuánto explica de la baja inversión de Parla; para eso harían
falta, entre otros datos, intereses y amortizaciones de las liquidaciones.

### Pobreza: el Atlas de Distribución de Renta de los Hogares del INE

En `economia.html`, sección propia, «Quien vive en riesgo de pobreza» (`#pobreza`), tras «Lo que
entra en casa». Porcentaje de población con ingresos por unidad de consumo por debajo del 60 % y
del 40 % de la mediana, 2024. Desde la edición de 2023 la mediana es la de **toda España** (antes,
solo territorio fiscal común), así que el umbral es el mismo para las once, la Comunidad y España:
19.950 € de mediana, 11.970 € el 60 % y 7.980 € el 40 % (las dos últimas, cuenta nuestra, que la
página enseña). **Sí hay media de la Comunidad**: no está en las tablas de la provincia (31097-31105),
sino en las nacionales (53687-53776), que dan comunidades y España.

Lo escribe `python3 -I herramientas/economia/pobreza.py` en `herramientas/economia/fuentes/pobreza.json`
(lo pasa a `datos/economia.js` `herramientas/economia.py`). Descarga a `herramientas/.cache/pobreza/`; las
tablas 31103 y 31104 son de cientos de megas y se leen en flujo, guardando solo las filas de las once.
El resumen del catálogo de barrios se baja a mano (no tiene enlace directo estable) y se lee con `pdftotext`.

| | bajo el 60 % | bajo el 40 % | menores, 60 % | 18-64, 60 % | 65 o más, 60 % | < 7.500 € |
|---|---:|---:|---:|---:|---:|---:|
| Parla | 25,8 | 11,4 | 34,3 | 24,6 | 18,4 | 10,1 |
| Getafe | 14,9 | 6,2 | 19,8 | 14,2 | 12,7 | 5,5 |
| Comunidad de Madrid | 16,2 | 7,5 | 21,8 | 16,1 | 11,5 | 6,6 |
| España | 20,2 | 8,9 | 28,3 | 20,0 | 14,5 | 7,9 |

Parla tiene la cifra más alta de las once en todas las columnas. Las frases de la página lo calculan
de los datos.

- **Las dos medidas, con el mismo peso**: la pobreza severa (40 %, `#pobreza-severa`, cartel `severa`)
  y el riesgo de pobreza (60 %, `#dinero-pobreza`, cartel `pobreza`), en ese orden, van en la misma
  ficha, lado a lado, cada una con la Comunidad y España y con su cartel y su vista previa. El umbral
  fijo de 7.500 € va en la nota de la severa: dice casi lo mismo. La renta mediana por unidad de
  consumo va en la entradilla, como base del umbral («la de Parla, 17.850 €, es la única de las once
  por debajo de la de España», calculado), y no como ficha: repetía lo que ya dicen las otras rentas.
- **Por edad**: una sola pieza (`#pobreza-edad-cifras`, cartel `edad` con una fila por grupo) con la
  rejilla de la espera de sanidad: Parla y la ciudad elegida en dos columnas, el 60 % grande, el 40 %
  debajo y la Comunidad en una línea bajo cada grupo. La serie
  `pobreza` de `datos.js` (la de «Todos los datos») tiene las mismas cifras; la ficha se pinta desde
  `datos/economia.js`.
- **Por nacionalidad: no está en la web**, por decisión del autor (va solo en la presentación).
  `pobreza.py` sigue leyendo las tablas 31104, 31105, 53696 y 53776 y lo deja en `pobreza.json`, pero
  `economia.py` no lo pasa a `datos/economia.js`.
- **Ingreso Mínimo Vital**, frente a la pobreza severa: hogares que lo cobran por cada 100 vecinos bajo el
  40 % = (hogares con IMV por 10.000 habitantes) / (pobreza severa, %). Cuenta nuestra y así lo dice la
  ficha, con la cuenta de Parla y de la otra ciudad en la nota. Mezcla hogares (junio de 2025, dato de
  prensa: elDiario.es con datos de la Seguridad Social por transparencia; la Administración lo publica
  solo por provincia) y personas (atlas de 2024): sirve para comparar ciudades y no es un porcentaje
  de cobertura. Las cifras: Fuenlabrada 16,8, Parla 15,6, Torrejón 14,4, Getafe 13,6, Móstoles 13,3,
  Leganés 13,2, Pinto 13,0, Alcorcón 11,8, Alcobendas 8,9, Majadahonda 4,6, Pozuelo 3,7; Comunidad
  11,3 (sus 173 municipios en la tabla). Sin línea de «cuanto más, mejor» ni cartel. Ojo: los hogares
  de Parla son de los más grandes (3,0 personas de media en el atlas, 2,6 en Getafe), así que por
  cada hogar hay más vecinos y la cifra de Parla sale algo más baja de lo que saldría por personas.
  La nota añade el contexto de España de la AIReF (5.ª Opinión sobre el IMV, resumen ejecutivo, julio de
  2026, páginas 4 y 7; territorio fiscal común): 455.401 hogares lo recibían en diciembre de 2025 de
  1.031.442 que podían, el 44,2 %, y el 52 % de los hogares con derecho no lo pide. Va a mano en
  `AIREF` de `pobreza.py` (comprobado en el PDF), porque el servidor de la AIReF no deja bajarlo con un script.
- **Cautelas que dice la página**: ingresos que constan en Hacienda y la Seguridad Social; sin el
  alquiler imputado; no es la tasa de la Encuesta de Condiciones de Vida (12,7 % para la Comunidad
  con la renta de 2024, otro método); los años anteriores a 2023 usaban otra mediana.

**Los barrios vulnerables** (`#vulnerables`, cartel `vulnerables`): Catálogo de Barrios Vulnerables
2021 (Ministerio de Vivienda y Agenda Urbana y UPM, [conjunto de datos de la Comunidad de
Madrid](https://doi.org/10.21950/UNXBWZ)), tabla «Recuento de Barrios Vulnerables de los Catálogos de
1991, 2001, 2011 y 2021» del resumen autonómico. Parla 48,6 %, Leganés 31,8, Alcorcón 30,6, Fuenlabrada
30,5, Torrejón 14,3, Getafe 11,6, Alcobendas 7,4, Majadahonda 5,8, Móstoles 4,6, Pozuelo 3,9 y Pinto 0
(se analiza por primera vez en 2021); 24,2 en los 23 municipios analizados de la Comunidad, Madrid
capital incluida. La evolución (Parla: 0 en 1991, 14,2 en 2001, 25,8 en 2011) va en la nota y no en un
gráfico: en 2021 el catálogo añadió los ingresos del atlas del INE como indicador y cada año analiza
municipios distintos, así que la serie no se compara sin más.

### Servicios sociales y lo que pone la Comunidad

Dos series más de CONPREL, con el mismo método que gasto e inversión (consolidado, media de
2021 a 2024, población del INE a 1 de enero de 2025; Pozuelo, media de 2021 y 2024). Van arriba,
con lo que decide o recibe el ayuntamiento (`municipal: true`), pero **sin euros al año ni
cartel**.

**Gasto en servicios sociales: política de gasto 23**, obligaciones reconocidas. A diferencia de
limpieza, aguanta: la política solo tiene un programa en el catálogo (231), así que no hay
reparto entre programas, y ninguno de los once sale con cero ni con valores raros. El único
organismo autónomo con gasto en la 23 fue el Patronato de Bienestar Social de Alcobendas en 2021,
y el consolidado lo recoge. Lo que no se puede comprobar es la frontera con otras políticas
(empleo, escuelas infantiles), y lo dice la nota. La media con Madrid capital (105,83 €) dobla
la de sin ella (54,44 €); se enseñan las dos. Entre 18 y 21 municipios pequeños declaran cero,
probablemente porque lo prestan por mancomunidad.

**Lo que pone la Comunidad: artículo 75 de ingresos** (transferencias de capital de la
comunidad autónoma), derechos reconocidos. Parla, 1,49 € por habitante; media sin la capital,
19,43. Cautelas: lo que la Comunidad contrata y paga directamente (buena parte del PIR) no pasa
por el presupuesto municipal, y uno o dos convenios dominan la media —el salto de Torrejón en
2024 son 30,3 millones del concepto 750.60, convenios con la Comunidad—. Aquí Madrid capital
tira la media hacia abajo (13,26). La nota da también el capítulo 7 entero (Estado, Comunidad
y UE): ahí Parla queda en 23,88 €, casi todo del concepto 797, otras transferencias de la UE.
El capítulo 7 entero no va como serie: es demasiado volátil, y en Alcobendas 2021 sale negativo
por un ajuste de consolidación (cuenta `7t`, −2.716.967,45 €).

### La espera: las listas de espera de los hospitales

Sección `#espera` de `sanidad.html` (`espera()` en `assets/servicios.js`), con `datos/sanidad.js`, que
escribe `herramientas/sanidad.py` desde `herramientas/sanidad/espera.json`. Ese JSON lo
sacan `herramientas/sanidad/descarga_espera.py` (descarga en `/var/tmp/espera/`) y
`espera.py`, del servicio de consulta del SERMAS por hospital (opción «Total», mes a mes) y
de la tabla «Población de referencia» de la memoria 2024 de cada hospital (tarjetas
sanitarias a 31-12-2024; Torrejón, a 31-12-2023).

- **El hospital de cada ciudad**, según las memorias: Parla, Infanta Cristina; Getafe y
  **Pinto**, el de Getafe («la totalidad de los centros de salud de las localidades de Getafe y
  Pinto»); Fuenlabrada, el suyo; Leganés, Severo Ochoa; Alcorcón, Fundación Alcorcón;
  Alcobendas, Infanta Sofía; Móstoles, el de Móstoles (68 % de su población; el 32 % restante
  va al Rey Juan Carlos, que no se usa); Torrejón, el suyo (concesión); Pozuelo y Majadahonda,
  Puerta de Hierro.
- **Lo que se enseña**: la demora media (días naturales que llevan esperando los que siguen en
  lista, no lo que esperaron los atendidos) para operarse, para la primera consulta y para las
  pruebas, en el último mes publicado y el mismo mes de dos años antes. Y los pacientes por cada
  1.000 personas asignadas, solo en el pie: con la libre elección, la lista de un hospital no es
  solo de sus vecinos, así que eso mide la presión sobre el hospital, no cuántos vecinos esperan.
- **Quirúrgica completa**: la suma de los hospitales (126.726 en septiembre de 2026) es la lista
  entera, no los 103.378 «estructurales» del titular de la Comunidad. Son comparables entre sí,
  no con ese titular.
- **Torrejón** publicó consultas y pruebas a cero en julio y agosto de 2026: se trata como sin
  dato (se da el último mes con dato). En septiembre de 2026 vuelve a publicarlas.
- **Para actualizar**: `python3 -I herramientas/sanidad/descarga_espera.py AAAA-MM …` (el mes
  nuevo y el mismo mes de uno y dos años antes; por defecto 2026-09 2025-09 2024-09); copiar a
  `REGIONAL` de `espera.py` los totales de los tres CSV de la Comunidad para ese mes (están en
  `docs/<mes siguiente>/le_q_<mes>_<año>.csv`, `le_c_…` y `le_t_…`) y poner el mes en `MES`;
  `python3 -I herramientas/sanidad/espera.py` (necesita `pdftotext` para las memorias) y
  `python3 herramientas/sanidad.py`. Se compara siempre con el mismo mes de dos años antes, y
  el título de la evolución («cada septiembre») sale del mes.

### Cuatro datos sueltos: estudios, esperanza de vida, pensión media y edad de los coches

Piezas pequeñas, cada una en la página de su tema, que no suman al recuento ni son equipamientos.
Las escribe `assets/contexto.js` desde `datos/contexto.js`, que genera `herramientas/contexto.py`
(`python3 -I herramientas/contexto.py [carpeta-de-caché]`): descarga a `herramientas/.cache/contexto/`
lo que falta, sin ejecutar nada de lo descargado, y borrar esa carpeta fuerza la descarga de nuevo.
Parla y la otra ciudad van en dos columnas, y la posición de Parla («la más baja de las once») se
calcula de los datos al pintar. Para actualizar un año nuevo, cambiar el año en las funciones de
`contexto.py` (`2024`, `2025`) y volver a ejecutarlo. En la pieza de los coches, la fuente es el Instituto de Estadística de la Comunidad de Madrid, que publica lo de la
DGT; el enlace de cada pie va a la página de su conjunto.

- **Nivel de estudios** (`#estudios` de `educacion.html`). INE, Indicadores Urbanos (tabla 69332),
  2024: población de 25 a 64 años con la ESO como máximo (en la fuente, nivel de educación ISCED
  0, 1 o 2), porcentaje, total de ambos sexos. Las once ciudades tienen dato (los códigos
  de serie, como `UA119509` para Parla, van en `datos/contexto.js`). Cuanto menos, mejor.
- **Esperanza de vida** (`#vida` de `sanidad.html`). INE, Indicadores Demográficos Básicos,
  [tabla 30687](https://www.ine.es/jaxiT3/Tabla.htm?t=30687), 2024: ambos sexos, hombres y mujeres.
  Las once tienen dato. Hasta diciembre de 2026 se usaba la del Instituto de Estadística de la
  Comunidad de Madrid, que solo la publica para municipios de más de 100.000 habitantes (Pinto,
  Pozuelo y Majadahonda se quedaban sin dato) y no publica el método; las dos fuentes no dan la misma
  cifra (Parla, 83,70 en la de la Comunidad y 83,64 en el INE; Alcorcón, 86,54 y 85,68). Parla es
  la más baja de las once con las dos. Es un dato de un solo año y oscila (Parla, desde 2014, de 82,1
  a 83,6: los extremos salen de la serie al ejecutar el script). Ya no hay caso «Parla sola» en esta
  pieza: se quitó del código al tener las once dato. Cuanto más, mejor.
- **Pensión contributiva media** (`#pensiones` de `economia.html`). Instituto de Estadística de la
  Comunidad de Madrid a partir del Registro de Prestaciones Sociales Públicas (INSS), a 1 de
  enero de 2025: importe medio mensual por pensionista, total, mujeres y hombres, en euros
  (redondeados al euro en pantalla). Se dice «pensión contributiva media por pensionista», sin
  más: la fuente no detalla qué clases de pensión incluye ni si el importe es bruto, y no dice
  cuántas pagas. La fuente avisa de que desde 2024, por el secreto estadístico, los datos
  distintos del total van redondeados al múltiplo de 5. Cuanto más, mejor.
- **Edad de los coches** (`#coches` de `infraestructura.html`, tras la A-42). Dirección General
  de Tráfico, publicado por el Instituto de Estadística, a 31 de diciembre de 2025: antigüedad
  media de los turismos, que solo cuenta los de menos de 25 años. **Alcobendas (3,02) y
  Majadahonda (4,04) no se comparan**: tienen matriculados unos 2.600 turismos por cada 1.000
  habitantes, contra entre 400 y 570 en las demás, y la propia fuente lo atribuye a exenciones o
  importes reducidos del impuesto de vehículos de tracción mecánica. Los turismos por 1.000
  habitantes son cuenta nuestra: turismos matriculados (fuente de la DGT) entre los habitantes de
  `datos.js` (INE, 1 de enero de 2025). Si el lector elige una de las dos, la pieza lo explica y
  enseña Parla sola. Sin línea de «cuanto más, mejor»: la edad del parque depende de quién mire.
  Parla tiene la cifra más alta de las nueve comparables, por una décima sobre Móstoles
  (12,33 y 12,22), y el texto no dice más que eso.

En «Todos los datos» están los cuatro (`CONTEXTO` en `assets/consulta.js`), con «sin dato» en
Alcobendas y Majadahonda para la edad de los coches. Las líneas de
«cuanto más, mejor» están en `assets/sentido.js`.

### El médico de cabecera y la escuela infantil

`#cabecera` en `sanidad.html` e `#infantil` en `educacion.html` (`cabecera()` e `infantil()` en
`assets/servicios.js`).

**Las dos páginas** salieron del recuento cuando este se hizo largo. Las dos las pinta
`assets/servicios.js`, que mira `<body data-pagina>`, y abren con lo que más pesa:

- **Sanidad**: «El hospital», las camas del hospital que le toca a cada ciudad contra toda la
  gente que tiene asignada, con la clasificación de los ocho hospitales; «Lo que le falta al
  hospital», las unidades que tiene el otro y el Infanta Cristina no, con las más graves en rojo
  (las dos con `assets/hospitales.js`); el médico de cabecera, con la tira de los médicos de
  familia que le faltan y la media de la Comunidad; la espera, con su evolución el mismo mes de cada año; y
  al final «Lo que hay», sin las camas, que ya van arriba.
- **Educación**: «Después del instituto», la tabla de quién tiene campus y conservatorio y la FP
  pública con su clasificación; la música, los idiomas y las artes; las escuelas, colegios e
  institutos en la tira de lo que hay y lo que falta; y la escuela infantil, con los niños que
  van en grande.

Cada sección lleva su cartel y «Compartir esta sección» (`/<ciudad>/hospital/`, `/cartera/`,
`/cabecera/`, `/espera/`, `/fp/`, `/artes/`, `/infantil/`, con su vista previa). En la portada
quedan dos resúmenes, «Sanidad» y «Educación», con dos datos cada uno, y un botón para cada
página.

- **`datos/primaria.js`** lo escribe `herramientas/primaria.py` desde
  `herramientas/primaria/primaria.json` (`primaria/descarga.py` y `primaria/primaria.py`, con
  `python3 -I`; hace falta `pdftotext`). Plazas de médico de familia y pediatra de la plantilla
  orgánica de Atención Primaria del SERMAS (15-10-2026), por centro de salud; tarjetas
  sanitarias de cada centro, del Observatorio de Resultados (2024); los centros de cada ciudad,
  del buscador de libre elección. Tarjetas de 0 a 13 años contra pediatras; de 14 o más, contra
  médicos de familia. El SIAP del Ministerio no baja de área de salud y Madrid es una sola, así
  que no sirve. Se cuentan plazas, y una plaza puede estar vacante; el buscador da los
  médicos con nombre de hoy (en el JSON), que no son una estadística oficial. Parla Este no
  tiene tarjetas de 2024: el total de la ciudad es comparable, el centro suelto no.
- **`datos/infantil.js`** lo escribe `herramientas/infantil.py` desde
  `herramientas/infantil/infantil.json` (`infantil/infantil.py`, con `python3 -I`; `--sin-red`
  lo rehace con lo descargado en `/var/tmp/infantil/`). Las gráficas «Proceso de admisión» y
  «Número de alumnos» de la ficha de cada escuela infantil pública en el buscador de colegios.
  Las solicitudes cuentan una vez, en la escuela de primera opción; «sin plaza» son las no
  admitidas menos las admitidas desde la lista de otra escuela, así que es una estimación. Solo
  el proceso ordinario. No hay fuente comparable de plazas ofertadas. Las escuelas encontradas
  coinciden una a una con las del indicador de escuelas infantiles del recuento. En esto Parla
  sale mejor que la mayoría, y la sección lo dice.

### La inclusión

`inclusion.html` (la inclusión de las personas con discapacidad), también con `assets/servicios.js` (`seccionDis()`, con la configuración
de cada cosa en `DIS`). Cuatro secciones con las mismas piezas: las dos cifras, la
clasificación de las once, la frase de cuántas tendría Parla con la proporción de la otra, los
centros de Parla a la vista y los de la otra plegados: «Dónde vivir» (residencias y viviendas
con apoyo), «El centro de día» y «El centro ocupacional», para la discapacidad intelectual, y
«La atención temprana», contra los niños de 0 a 5 años. Cierra «Cuánta gente» (`personas()`):
las personas con discapacidad reconocida por cada 1.000 vecinos, sin «cuanto más, mejor».

La misma función pinta dos secciones en otras páginas, porque es donde se buscan: «La salud
mental» en `sanidad.html`, antes de «Lo que hay», aunque esa red dependa de los servicios
sociales y no del SERMAS; y «La educación especial», «Las aulas TEA» y «La FP de modalidad
especial» en `educacion.html` y en `inclusion.html`, que cuentan alumnos, aulas y programas, no
plazas. Cada sección tiene su cartel y su enlace con vista previa (`/<ciudad>/residencia/`, `/dia/`,
`/ocupacional/`, `/temprana/`, `/mental/`, `/especial/`, `/tea/`, `/ppme/`). En la portada, el resumen «Inclusión» y su botón, con el icono de las tres personas juntas
(`ICONO_PAGINA.grupo`; la silla de ruedas se descartó). Los datos
y el script se siguen llamando `discapacidad`, que es de lo que tratan.

- **`datos/discapacidad.js`** lo escribe `herramientas/discapacidad.py` (`python3 -I`;
  `--sin-red` lo rehace con lo guardado en `herramientas/discapacidad/discapacidad.json`). Del
  Registro de centros de atención social de la Comunidad de Madrid, los centros de los sectores
  «Personas con discapacidad intelectual» y «Personas con enfermedad mental crónica» de las once
  ciudades. Entran los públicos y los privados con plazas concertadas; el registro no dice
  cuántas plazas de un centro concertado lo están, así que cuentan todas las autorizadas. Fuera
  quedan los solo privados y los que solo tienen «PEVS», plazas que se pagan con una ayuda a la
  familia. Los nombres del registro van en mayúsculas y sin tildes: el script los pasa a nombre
  propio, y el JSON guarda los originales.
- **Más fuentes del mismo script.** Las personas con discapacidad reconocida por edad (el total
  y las de menos de 65; la tabla por tipo oculta las cifras pequeñas por secreto estadístico y
  no se puede sumar), el directorio de centros educativos de la Comunidad (colegios «CP EE» y
  «CPR EE» en alta, públicos y concertados) y los niños de 0 a 5 años del padrón (INE, tabla
  68543, edad año a año). La atención temprana son los centros de rehabilitación del registro
  cuyo nombre dice «atención temprana».
- **Lo educativo**, que va en `educacion.html` y en `inclusion.html` con los mismos ids: los
  alumnos de educación especial por municipio (estadística de alumnos de la Comunidad, centros
  públicos y concertados, donde estudian), las aulas TEA de la lista oficial de centros de
  atención preferente (se lee la página) y los programas profesionales de modalidad especial de
  la última oferta publicada (2024-25, anexo IX de sus instrucciones): esa lista va a mano en
  `PPME` y el script comprueba con `pdftotext` que coincide con el PDF. En Educación, además,
  «Volver a estudiar y orientación» (`orientacion()`), una tabla de sí o no con las UFIL, los
  CEPA y los equipos de orientación de cada término: son uno o dos y atienden a una zona, así
  que no se dividen entre vecinos. Las listas de espera de valoración (CRECOVI, Centros Base) y
  de atención temprana no se publican por municipio: habría que pedirlas por transparencia.
- **Las bases.** Las plazas de discapacidad intelectual, contra las personas con discapacidad
  «intelectual o trastorno del desarrollo» reconocida en cada municipio a 31 de diciembre (otro
  conjunto de datos abiertos de la Comunidad, de los Centros Base). Incluye a niños: la fuente no
  cruza el tipo con la edad. Las de salud mental, que son para adultos, contra los vecinos de 18
  a 64 años, que salen de `contexto.edades` (el total menos los tramos que ya hay).
- **Una plaza no es de los vecinos de al lado.** Las adjudica la Comunidad, y Pozuelo tiene más
  plazas de residencia que personas con discapacidad intelectual reconocida. La página lo dice
  en el pie de cada sección y en «Cómo está hecho esto».
- **Mirado y aplazado**: la lista de espera de la dependencia (no hay dato por municipio), los
  parques infantiles inclusivos, las plazas de aparcamiento reservadas (sin fuente comparable)
  y la discapacidad física, que tiene pocos centros y ninguna base que case con ellos.

### Plantilla médica de los hospitales: mirado y descartado

Sí se publica, y con mucho detalle. Dos fuentes:

- La **SIAE** del Ministerio de Sanidad recoge el personal de todos los hospitales de España, pero
  los microdatos salen *anonimizados*: cada centro es un `NCODI` sin nombre, con comunidad
  autónoma, finalidad y si es público o privado. No se puede decir qué hospital es cuál sin
  reidentificar un fichero que el Ministerio ha anonimizado a propósito, así que no.
- La Comunidad de Madrid publica la **plantilla orgánica hospital por hospital**, en
  [esta página](https://www.comunidad.madrid/servicios/salud/plantillas-organicas-centros-sanitarios-servicio-madrileno-salud),
  un PDF por centro y con fechas de efectos de 2026. De ahí salen estas cifras:

| Hospital | Facultativos | Camas | Plantilla | Méd./1.000 hab | Méd./cama |
|---|---:|---:|---:|---:|---:|
| Getafe | 504 | 543 | 2.492 | 2,61 | 0,93 |
| Fuenlabrada | 422 | 413 | 1.884 | 2,22 | 1,02 |
| **Infanta Cristina (Parla)** | **276** | **188** | **962** | **2,01** | **1,47** |
| F. Alcorcón | 352 | 401 | 1.750 | 2,00 | 0,88 |
| Severo Ochoa (Leganés) | 383 | 386 | 1.863 | 1,96 | 0,99 |
| Móstoles | 386 | 690 | 1.969 | 1,80 | 0,56 |

No entra por tres motivos, y el primero es el que manda:

1. **No dice lo que la web dice.** Por habitante del municipio Parla queda cuarta de seis, por
   encima de Leganés y de Móstoles. Y por cama sale la primera con diferencia. Meterlo obligaría
   a enseñarlo como ventaja de Parla, que es exactamente lo contrario de lo que el dato significa.
2. **Dos de los ocho no se pueden medir igual.** El Rey Juan Carlos de Móstoles no aparece: la
   Comunidad sólo publica plantilla de los hospitales de gestión directa, así que faltan las
   cuatro concesiones y la Jiménez Díaz. Móstoles sale sistemáticamente corto. Y el PDF de la
   Fundación Alcorcón es de **efectivos a 31 de diciembre de 2018**, otro concepto y siete años
   viejo.
3. **Plantilla orgánica no es gente trabajando.** Son puestos dotados; las vacantes no se ven.

Lo que sí deja el dato es una lectura para las camas: el Infanta Cristina tiene 1,47 facultativos
por cama y el de Getafe 0,93. El cuello de botella de Parla está en las camas, y eso ya está en
la web.

### Teatros por aforo: la idea es buena, la fuente no existe

Contar butacas en vez de salas arregla el defecto que descartó los teatros, así que se buscó en
serio. Cuatro vías; la cuarta tiene el dato pero no se puede usar:

1. **Datos abiertos de la Comunidad.** Publica `Teatros por municipios` de 2017 a 2025, pero es un
   recuento sin aforo, y el recuento en sí no se sostiene: da **1 teatro a Alcorcón**, una ciudad
   de 175.719 habitantes cuyo Buero Vallejo pasa de mil butacas. Móstoles salta de 5 a 7 en 2023 y
   Getafe baja de 3 a 2 el mismo año. No es un registro estable. Y además no diría lo que la web
   dice: por ese recuento Parla tiene 3 teatros y Getafe 2, y Parla queda quinta de las ocho. Hay
   otro conjunto con tramos de aforo («espacios escénicos con aforo de 101 a 200 personas») pero
   sólo para el total regional, sin desglose municipal.
2. **Red de Teatros de la Comunidad de Madrid.** Es el universo correcto —64 municipios, teatros y
   auditorios municipales— y la Comunidad tiene los aforos: en su propia nota cita las 120 butacas
   del más pequeño y las 989 del Teatro Auditorio Ciudad de Alcobendas. Pero no publica la tabla.
   La página de la Red no lista los espacios, y en el BOCM sólo salen los convenios municipio a
   municipio, sin capacidades.
3. **redescena.net**, el directorio de la Red Española de Teatros de titularidad pública: 80
   espacios en la Comunidad de Madrid y los ocho municipios presentes. Pero es el **listado de
   socios de una asociación, no un registro**. Alcorcón figura sólo con Los Castillos y falta su
   teatro principal, el Buero Vallejo; de Móstoles está el Teatro del Bosque y no el Teatro Villa
   de Móstoles; de Getafe, un espacio. Usarlo descontaría justo a los municipios cuyo teatro
   grande no es socio, que es el mismo defecto por el que se cayó la plantilla hospitalaria con el
   Rey Juan Carlos fuera.

4. **MIRE**, el [Mapa Informatizado de Recintos Escénicos](https://www.proyectomire.org/web/mireinicio.php)
   de la Fundación SGAE, que es con diferencia lo mejor que hay: ficha técnica por recinto con
   aforo, titularidad, cubierto o al aire libre y fecha de actualización, y con los ocho
   municipios dentro, el Buero Vallejo de Alcorcón incluido. Filtrando a teatro cubierto de
   titularidad pública sale esto:

   | | Teatros | Butacas | Por 1.000 hab |
   |---|---:|---:|---:|
   | Pinto | 2 | 735 | 12,97 |
   | Leganés | 4 | 2.085 | 10,65 |
   | Alcobendas | 2 | 1.189 | 9,64 |
   | Móstoles | 5 | 2.037 | 9,48 |
   | Fuenlabrada | 3 | 1.335 | 7,02 |
   | Alcorcón | 2 | 1.203 | 6,85 |
   | **Parla** | **2** | **702** | **5,11** |
   | Getafe | 2 | 913 | 4,72 |

   Tampoco entra, por tres motivos y el primero es insalvable:

   - **No se puede republicar.** La propia página dice que la base de datos es propiedad de la
     Fundación SGAE y que «queda prohibida su reproducción, distribución, comunicación pública,
     transformación y cualquier otro acto que no haya sido expresamente autorizado». Sacar el
     aforo de veinte recintos y publicarlo es justo eso. Habría que pedir permiso.
   - **No dice lo que dice la web.** Parla queda séptima de ocho y **Getafe última**: con la tasa
     de Parla, Getafe ganaría butacas.
   - **La cobertura y la frescura son desiguales.** Las fichas de Getafe se actualizaron por
     última vez en 1999 y 2000; las de Parla, en marzo de 2025. Los recintos por municipio van de
     2 a 5, y en unos entran los salones de actos de los centros culturales y en otros no.
     La mitad de las butacas de Leganés son el auditorio de la Universidad Carlos III, que es
     público pero ni municipal ni de programación teatral.

Quedaría ir teatro por teatro a la web de cada ayuntamiento: una veintena de espacios, cada uno
declarando su aforo a su manera —con palcos o sin ellos, ampliable o no— y cada ayuntamiento
decidiendo qué sala merece llamarse teatro. Sería una recopilación nuestra, como las zonas verdes.

### Zonas verdes: un dato que calculamos nosotros

No existe estadística oficial de metros cuadrados de zona verde por municipio en Madrid: el portal
de datos abiertos de la Comunidad devuelve un único resultado buscando «zonas verdes» —una tabla
del censo de vivienda de 2001—, y el País Vasco sí publica el indicador municipal pero Madrid no.
El INE sí publica los usos del suelo en sus Indicadores Urbanos, pero **solo para 2014** y **sin
Pinto**, y en una clase que mezcla el verde con las instalaciones deportivas y de ocio. Con siete
municipios no puede entrar en el recuento.

Así que se calcula, y el cómo está en `herramientas/zonas-verdes.py`, para que se pueda rehacer o
discutir:

1. **Los términos municipales**, del WFS INSPIRE del IGN. Cuadran con la superficie del INE
   (Getafe 78,58 km² frente a 78,4), lo que sirve de comprobación.
2. **Las superficies**, del Urban Atlas 2018 de Copernicus: las clases 14100 (zonas verdes
   urbanas) y 14200 (instalaciones deportivas y de ocio, el «y de ocio» es del Urban Atlas),
   recortadas contra el término municipal.
3. **El total, por habitante**, con el padrón.

Va fuera del recuento porque es una superficie y no un equipamiento que se pueda contar uno a
uno. Es un indicador más (`medida: 'superficie'`), con su ficha, sus barras en m² por habitante y
su cartel, y **se dice cuánta superficie le falta a Parla** con la proporción de la otra ciudad. Dato incómodo pero
honesto: **con este cálculo Parla no es la última** (lo es Móstoles, y por poco; en Móstoles sale
como empate). La nota de la web no lo comenta: las barras ya lo enseñan.

Lo que hay que saber del dato: quien marca los polígonos es el Urban Atlas, no nosotros, y con una
unidad mínima de 0,25 ha; **no distingue titularidad**, así que un club privado con césped cuenta
igual que un parque; y la edición de 2012 da cifras hasta un 50 % más bajas, de modo que el número
no sirve para comparar años entre sí.

### Superficie industrial: mirado y sustituido

Las hectáreas de suelo industrial tampoco se publican de forma comparable. Los datos
alfanuméricos del [Sistema de Información Urbana](https://www.mivau.gob.es/urbanismo-y-suelo/sistema-de-informacion-urbana)
del Ministerio de Vivienda traen la superficie de cada sector con su uso predominante, pero entre
el 30 % y el 50 % sale sin uso asignado según la comunidad que lo reportara —Alcorcón tiene 1.165
ha sin clasificar— y Alcobendas aparece con cero hectáreas industriales, lo cual es falso de
partida. Además son áreas de desarrollo, es decir suelo pendiente, no el que ya existe.

Lo que ese suelo produce sí está publicado, y es lo que entró en la web: el **PIB municipal per
cápita por rama de actividad** de la Comunidad de Madrid. Parla se queda en el 32 % de la media
regional y es la última de los 24 municipios de la región que pasan de 50.000 habitantes; por
detrás de ella sólo hay pueblos de mil vecinos. En la rama industrial, 1.398 € por habitante
frente a los 6.509 de Getafe.

## Cómo está escrita

Es una web pública, así que la copia sigue estas reglas:

1. **Ninguna afirmación sin respaldo.** Los superlativos van acotados a los municipios
   comparados, no a «la comarca» ni «el sur metropolitano», que no se han medido enteros. La
   única excepción son las dos notas de oficinas del Estado, que afirman algo de toda la
   Comunidad de Madrid: ahí el listado completo de la fuente se cruzó con los 180 municipios de
   la región, uno a uno, antes de escribir la frase. El
   número va como `{N}` en los textos y lo rellena `texto()` a partir de `MUNICIPIOS.length`,
   así que añadir una ciudad no deja ninguna frase desfasada.
2. **Las tesis se distinguen de los datos.** Las cifras se enseñan; las lecturas se escriben
   como lecturas y van en las notas, no en los titulares.
3. **Nada de jerga de desarrollo en la cara pública.** Para avisar de un error se enlaza el
   repositorio, no un nombre de archivo.
4. **Las frases con fuerza también salen de los datos.** El golpe de la portada («Parla es la
   última en renta por habitante y en 6 de los 11 equipamientos») no está escrito a mano:
   `golpe()` recorre en cada carga los indicadores que suman al recuento y cuenta en cuántos la
   tasa de Parla es la mínima. Los dos números de la frase salen de ahí, así que si cambian los
   datos la frase cambia sola. Un empate a la cola cuenta como última, porque ninguna tiene
   menos: de esos seis, en cinco (Metro, universidad, conservatorio, Hacienda y Seguridad Social)
   Parla tiene cero y alguna otra también.
5. **Hacia dónde es mejor, solo donde está claro.** Justo debajo de las cifras de cada dato (las
   barras de Parla y la ciudad elegida, el gráfico, las dos cifras grandes) va «cuanto más, mejor» o
   «cuanto menos, mejor» (`assets/sentido.js`, con una sola lista por id del catálogo de «Todos
   los datos»). El título, o el bloque de cifras, lleva `data-sentido="mas"` o `"menos"`; el
   script busca las cifras que le siguen (`CIFRAS`, `FILAS`) y pone la línea, también en lo que
   se pinta después, y la mueve si el gráfico se dibuja más tarde. Es una lectura, y se dice en el
   método: donde depende de quién mire (lo que vale una casa, la población mayor, el peso de
   la industria, lo que recauda el ayuntamiento) no lleva línea. Un dato nuevo: su id en
   `MAPA` si tiene sentido claro.
6. **Nada de antítesis.** La construcción «no es X: es Y» estaba doce veces y es lo que hacía
   que la web sonara a texto generado. Los datos se enuncian y punto.

**La población de referencia de cada hospital** se descartó al principio como indicador y
entró después, de otra manera. La primera búsqueda dio las camas instaladas por centro (Catálogo
Nacional de Hospitales), que entraron, y la población que el SERMAS atribuía a cada hospital: el
Infanta Cristina cubre ocho municipios (Parla, Torrejón de Velasco, Torrejón de la Calzada,
Batres, Cubas de la Sagra, Casarrubuelos, Serranillos del Valle y Griñón) y el de Getafe, Getafe
y Pinto. El de Parla atiende a más municipios pero a menos personas, así que la población sola
no decía nada. Hoy la web cruza las dos cosas: camas por cada 1.000 personas asignadas, con la
población de la memoria de 2024 de cada hospital (181.404 el Infanta Cristina, 242.715 el de
Getafe; las cifras están en `datos/sanidad.js`) y la cuenta en `assets/hospitales.js`, que usan
la portada, `sanidad.html` y el build. Entre las once ciudades hay diez hospitales públicos;
ocho tienen cifra de camas por persona: del Infanta Sofía el catálogo no da camas y del Rey
Juan Carlos, el segundo de Móstoles, no se cuenta población asignada. La lista de espera está en
su propia sección («La espera», más arriba), y ahí se dice cuando Parla espera menos.

Con el rediseño de sanidad.html esa población volvió, pero como divisor y no como indicador:
**las camas de cada hospital entre toda la gente que tiene asignada** («El hospital»,
`assets/hospitales.js`). Es la comparación más justa, porque cuenta que el Infanta Cristina
atiende también a los municipios de alrededor, y aun así el de Parla es el que menos camas tiene
por persona de los ocho: 1,0 por cada 1.000, frente a 2,2 en el de Getafe. La espera, en cambio,
sigue saliendo mejor en Parla que en Getafe, y la página lo dice.

## Las comprobaciones

La calidad se mantiene sola en dos niveles. Lo que se decidió a mano en las revisiones (que toda pieza lleve
sus dos botones, que cartel, imagen y pantalla digan la misma cifra, que las cuentas cuadren…) está en
código, y falla con un mensaje que dice **página, ciudad y pieza**.

### Nivel 1: `npm run comprobar` (jsdom y datos, en cada publicación)

`herramientas/comprobar.mjs` abre las ocho páginas con las diez ciudades en jsdom (JavaScript de verdad, sin
pintar), pulsa cada «Cartel para compartir» y cada «Compartir esta sección» y lee lo que montan, y corre
`herramientas/compartir.mjs` en seco (`COMPARTIR_SECO=<carpeta>`: lo mismo que el build, sin pintar las
imágenes; cada imagen queda como el HTML con que se pintaría), de modo que lee las mismas cifras y
descripciones que se publican. Abrir una página en jsdom es casi todo CPU, así que el trabajo se reparte
entre procesos hijos (el mismo `comprobar.mjs` con `COMPROBAR_HIJO`), dos páginas a la vez en cada uno: el
principal sirve la web, prepara las vistas previas, reparte cada página × ciudad y junta lo que devuelven
(fallos, casos, enlaces e ids, excepciones usadas, carteles sin fuente), siempre en el orden de páginas y
ciudades, antes de las comprobaciones de conjunto. Por defecto, un proceso por núcleo, y menos si la memoria
libre no da (cada hijo llega a 400-500 MB: con 4 núcleos y 3 GB salen 4 con 2,1 GB libres y 3 con 1,7).
Tarda unos 42 s con 4 procesos (antes, en un solo proceso, unos 97). `COMPROBAR_PROCESOS=n` fija cuántos
(`0`: todo en el mismo proceso, como antes) y `COMPROBAR_POR_PROCESO=n` cuántas páginas a la vez en cada uno.
Con `COMPROBAR_TIEMPOS=1` enseña dónde se va el tiempo (sumado entre procesos), y con
`COMPROBAR_COMPLETO=1` no corta la lista de fallos; con `COMPROBAR_PAGINA=economia.html COMPROBAR_CIUDAD=getafe`
limita la prueba a una página o ciudad mientras se trabaja.

| | Qué mira | Dónde |
|---|---|---|
| **a** | Toda pieza con cifra tiene «Cartel para compartir» y «Compartir esta sección». Las piezas se derivan de la página: cada `[data-indice]`, `[data-indice-sub]`, hueco `*-botones`, ficha del recuento y botón de cartel. Una sección nueva sin botones y sin excepción hace fallar. | `comprobar/piezas.mjs` |
| **b** | La cifra grande del cartel, la de la vista previa (los datos con que `compartir.mjs` pinta la imagen y escribe su descripción og) y la de la pieza en pantalla coinciden, con el mismo redondeo. Fichas del recuento (cartel, tasa de la imagen, titular y ficha), piezas de `contexto.js`, y los 108 datos de «Todos los datos» (imagen frente a tabla). | `comprobar/cartel.mjs`, `comprobar.mjs` |
| **c** | Carteles frente a frente (`dos`) salvo los de una cifra por naturaleza; el rojo solo en la columna de Parla, solo si el dato tiene sentido marcado (`assets/sentido.js`) y a Parla le va peor; ninguna línea «por ciento»; cada vista previa con su fuente. | `comprobar/cartel.mjs` |
| **d** | Sin columna vacía ni «undefined», «NaN», «null», «Infinity» ni «—» suelto en cartel, vista previa o pieza; los «Parla sola» llevan su motivo. | `comprobar/cartel.mjs`, `comprobar.mjs` |
| **e** | Recuento: cada subtotal de área es la suma de sus líneas visibles; «tendría − tiene = falta» cuadra en cada ficha con las cifras mostradas; el total de portada es el entero de la suma, y es el mismo en la frase, el índice y el título de la vista previa. | `comprobar/cuentas.mjs` |
| **f** | Texto público (renderizado, carteles, imágenes, og, y las cadenas de `assets/*.js` y `datos/*.js` sin comentarios): ninguna antítesis («no es X: es Y», «no X, sino Y», «no se trata de»), ningún nombre de fichero ni extensión (`.csv`, `.xlsx`, `.json`, `.js`), ninguna «jubilación» en las pensiones. | `comprobar/texto.mjs` |
| **g** | Todo `href="#…"`, todo `?ir=` (enlaces, botones de cadena, «Compartir esta sección», y las redirecciones de cada vista previa) apunta a un id que existe en esa página y ciudad; toda fuente de `datos/*.js` y del catálogo tiene URL `https`. | `comprobar/enlaces.mjs` |
| **h** | Cada vista previa tiene `og:title`, `og:description` y `og:image`, y la imagen existe y no está vacía; ninguna clave de `CIFRAS` sin ruta; todo «Compartir esta sección» lleva a una página que el build escribe. En seco dentro de `comprobar`; sobre `dist/` con las `.png` de verdad, como último paso de `npm run build` (`herramientas/comprobar/dist.mjs`). | `comprobar/dist.mjs` |

**Excepciones.** Están todas, cada una con su motivo, en `herramientas/comprobar/excepciones.mjs`:
`SIN_BOTONES` (secciones sin cartel: los resúmenes de portada que enlazan a otra página, «Donde Parla tiene
más», «La base de la cuenta», «Cómo está hecho», los mapas de «Por dónde sale la gente», la A-42, «Lo que hay» de
sanidad y de educación, «Volver a estudiar»), `CARTEL_SIN_ENLACE`, `UNA_CIFRA` (el cartel general de portada y
la cartera del hospital; los «Parla sola» no hacen falta aquí: se reconocen porque la vista previa de esa ciudad
lo dice), `SENTIDO_DE_PIEZA` y `ANTITESIS_VALIDAS` (vacía). Una excepción que ya no hace falta se avisa para
quitarla. Son **fallo**, sin excepción posible: un cartel sin caja «Fuente», una cifra que el cartel redondea y la
página enseña con decimales, un «tendría − tiene = falta» que no cuadra con las cifras mostradas (en la misma
unidad), la imagen de la cartera sin fuente y un «—» suelto. En `npm run revisar` es también **fallo** que una
comparación Parla | otra ciudad vaya en dos columnas en escritorio y una debajo de otra en el móvil, salvo las
de `PAREJAS_APILADAS_A_PROPOSITO` (`herramientas/comprobar/parejas.mjs`), cada una con su motivo: hoy solo los
mapas de «Por dónde sale la gente» («a media anchura los mapas no se leen», decisión del dueño). Ya no hay avisos.

### Nivel 2: `npm run revisar` (Chromium, a mano antes de publicar)

`herramientas/revisar.mjs` abre la web en Chromium de verdad, en un servidor local propio en un puerto libre que
cierra al acabar. No se ejecuta en Netlify: Playwright no es dependencia del build. Lo busca en una instalación
normal o en `herramientas/video/node_modules` (`cd herramientas/video && npm install`).

| | Qué mira |
|---|---|
| **i** | Carteles: todos los del sitio × diez ciudades × fondos papel y barrio. Ningún texto fuera del cartel, de su columna o de su caja; nada se pisa; nada invade la banda del pie; contraste mínimo de 3:1 sobre el fondo del barrio. |
| **j** | Las ocho páginas × diez ciudades en escritorio (1280) y móvil (390), claro y oscuro: sin errores de consola ni peticiones fallidas, sin desborde horizontal, y las comparaciones Parla \| otra ciudad que en escritorio van en dos columnas (`PAREJAS_EN_DOS_COLUMNAS`) siguen en dos columnas en el móvil; las que se apilan sin estar en `PAREJAS_APILADAS_A_PROPOSITO` son error. Las columnas de las parejas se miden por su arranque: las cabeceras de dos líneas se alinean con subgrid. |
| **k** | Enlaces `?ir=`: a la última sección de cada página y a tres fichas del recuento, el título queda visible bajo la cabecera fija y la ficha llega abierta; con scroll del usuario (rueda, tecla, toque) el reintento no le devuelve. |
| **l** | Recuento de portada: abrir y cerrar con clic y con teclado (Intro, Espacio), `aria-expanded`, fichas abiertas que se conservan al cambiar de ciudad. |
| **n** | Mapas de `infraestructura.html` en ventanas de portátil bajo (1366×650, 1280×600, 1024×600 y 1093×520, que es 1366×650 con zoom del 125 %) × diez ciudades: el mapa se ve entero a la vez que su leyenda (salidas por carretera, con su rótulo; A-42, con su leyenda; transporte público, fijo mientras se baja, con pasos, nombres y leyenda —a la derecha de los mapas en ventanas anchas y bajas, debajo en el resto— y sin la barra del índice encima), el mapa no pasa del 85 % del alto, Parla y la otra ciudad miden lo mismo y ningún lienzo queda en blanco. |
| **m** | Con `dist/` (`npm run build`): tres rutas de vista previa de cada tipo (sección, ficha, dato de consulta) redirigen bien, en escritorio y móvil. |

```bash
npm run revisar                                        # todo
npm run revisar -- --pagina economia --ciudad getafe   # una página o una ciudad
npm run revisar -- --bloque i,k                        # solo algunos bloques
npm run revisar:rapido                                 # solo las páginas a las que afecta lo cambiado (--cambios)
npm run revisar -- --cambiados assets/economia.js      # lo mismo, diciéndole qué ficheros tomar como cambiados
```

Da un resumen por bloque, la lista de fallos con página, ciudad y pieza, y sale con código 1 si algo falla.
Completo tarda unos 6,5 minutos (antes, 9; los carteles son casi tres cuartos); con `--pagina` o `--ciudad`, unos
segundos por página y ciudad. `--concurrencia n` cambia cuántas pestañas van a la vez: por defecto 5, la más rápida
con 4 núcleos y 3 GB sin acercarse al límite de memoria (con 6 ya no gana y tira más de swap).

**`--cambios` (`npm run revisar:rapido`).** Mira `git diff --name-only HEAD` y lo no rastreado de `assets/`, `datos/`
y las páginas, y revisa solo las páginas afectadas. Qué usa cada página se lee de la propia página, no de una lista
a mano: sus `<script src>` y `<link href>`, lo que esas hojas cargan con `url()` y las rutas de `assets/` o `datos/`
que nombran sus scripts (los mapas de `datos/mapa/` y `datos/transporte/`, los fondos de `assets/cartel/`). Así,
`economia.js` lleva a economía; `servicios.js`, a sanidad, educación e inclusión; `app.js`, a la portada; y
`estilos.css` o `datos/datos.js`, que cargan todas, a todas. Un fichero de `assets/` o `datos/` que ninguna página
nombra va a todas (no se sabe a cuál afecta), y también los de la propia revisión (`revisar.mjs`,
`comprobar/comun.mjs`, `comprobar/parejas.mjs`). Con `--cambios`, el recuento (l) solo corre si cambia la portada,
los mapas (n) si cambia infraestructura, y las rutas de `dist/` (m) si cambian todas. Si no ha cambiado nada de la
web, lo dice y sale. Antes de publicar se corre la completa.

**Esperas.** No hay pausas fijas: cada página lleva un vigía desde antes de su primer script, y se espera a que esté
quieta (nada en vuelo en la red, ningún `setTimeout` corto pendiente —los reintentos de `?ir=` a 0,7 y 1,8 s, el
plegado de `plegar.js`—, ni cambios en el DOM ni en el scroll desde hace 150 ms, y las fuentes cargadas), más lo que
mide cada bloque (los botones de cartel, las fichas del recuento, los lienzos de los mapas, la ciudad nueva en la
portada). Cada espera tiene un tope igual o mayor que la pausa de antes, y al llegar a él se sigue como antes (pasa en
la portada, cuyo total cuenta hacia arriba durante algo más de un segundo). Lo único que queda fijo son los 150 ms de k
antes del scroll del usuario, que son parte de la prueba. Los carteles (i) casi no ganan: su tiempo es montar cada
cartel (unos 0,2 s) y la captura PNG para el contraste (unos 0,3 s), CPU de Chromium, no esperas.

### Antes de publicar

1. `npm run build` (la prueba de nivel 1, las imágenes de vista previa y la revisión de `dist/`).
2. `npm run revisar` (nivel 2, con navegador).

## Desplegar

Es una web estática. Sirve la carpeta tal cual:

```bash
python3 -m http.server 8000      # en local
```

En GitHub Pages, Netlify, Cloudflare Pages o Vercel: subir la carpeta, sin configuración.

**La prueba.** Antes de cada build de Netlify corre `npm run comprobar` (jsdom, sin navegador; ver «Las
comprobaciones»). Para el build si algo falla. En local:

```bash
npm install && npm run comprobar
```

Con un navegador de verdad, a mano antes de publicar: `npm run revisar`.

Nota: el contenido se calcula en el navegador, así que un buscador sin JavaScript solo verá
la estructura. Si en algún momento importa el posicionamiento, el siguiente paso sería un
pequeño script de pre-render que escriba el HTML a partir de `datos/datos.js`.

## Accesibilidad

Contraste verificado, foco visible, navegación por teclado, textos alternativos para las
visualizaciones (cada indicador incluye su recuento en texto para lectores de pantalla) y
respeto a `prefers-reduced-motion`. La paleta está validada para daltonismo: el rojo y el
verde nunca aparecen juntos como única diferencia, siempre van con etiqueta.

Sin cookies, sin analítica y **sin una sola petición a servidores de terceros**: la tipografía
Archivo se sirve desde el propio dominio (`assets/fuentes/`, bajo SIL Open Font License 1.1, con
su licencia incluida). Eso significa que abrir la web no manda la IP de nadie a Google ni a nadie
más.
Los reintentos (a los 0,7 y 1,8 s) se cancelan si el lector hace scroll por su cuenta (rueda, dedo, teclas de
scroll, clic o arrastre); no se comparan con la posición anterior, porque lo que pliega `plegar.js` la mueve
sin que nadie toque nada. `consulta.html` no carga `indice.js` y no entiende `?ir=`.
