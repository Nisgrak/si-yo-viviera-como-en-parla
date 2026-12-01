/* ═══════════════════════════════════════════════════════════════════════
   EN TRANSPORTE PÚBLICO · el mapa de tiempos de infraestructura.html
   Se elige a dónde se va (Atocha, Sol…) y cada mapa enseña su término
   municipal pintado por zonas de 10 minutos: capas semitransparentes que
   se cargan de color donde se tarda menos, sobre las manzanas del
   Catastro y las líneas de tren. Parla en azul y la ciudad elegida en tinta.

   Como los mapas de las carreteras: el mismo marco en los dos, cada uno
   con su escala para que su término lo llene (la barra de 1 km lo dice).
   El índice va en datos/transporte.js y cada ciudad en
   datos/transporte/<id>.js (los escribe herramientas/transporte/ciudad.py),
   en metros respecto al mismo centro que datos/mapa/<id>.js.
   ═══════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const I = window.INFRA;
  const T = window.TRANSPORTE;
  if (!I || !T) return;
  const REF = I.REF, NOMBRE = I.NOMBRE, $ = I.$;
  const SVG = 'http://www.w3.org/2000/svg';

  /* De entrada, Atocha: adonde llega el C-4 desde Parla. */
  let destino = Math.max(0, T.destinos.map(function (d) { return d.id; }).indexOf('atocha'));
  /* Con Cercanías («todo») o sin («sin»); en los dos cuentan Metro, Metro
     Ligero y autobuses. Los mapas van los cuatro a la vez; modo es el que
     se usa por defecto (la frase de arriba de la página lo cambia un
     momento a «tren»). */
  let modo = 'todo';

  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  function svg(tag, at) {
    const n = document.createElementNS(SVG, tag);
    Object.keys(at || {}).forEach(function (k) { n.setAttribute(k, at[k]); });
    return n;
  }
  function vaciar(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function D() { return T.destinos[destino]; }

  /* Los tiempos vienen como texto (herramientas/transporte/aligerar.py):
     dos caracteres por celda en base 36, «--» sin tiempo; y el margen,
     otros dos con lo que se separan el percentil 25 y el 75 de la mediana. */
  const leidos = new WeakMap();
  function tiempos(v) {
    if (!leidos.has(v)) {
      const t = [];
      for (let k = 0; k < v.t.length; k += 2) {
        const x = v.t.substr(k, 2);
        t.push(x === '--' ? null : parseInt(x, 36));
      }
      leidos.set(v, t);
    }
    return leidos.get(v);
  }
  function margen(v, k) {
    const a = v.m.charAt(2 * k), b = v.m.charAt(2 * k + 1);
    return [a === '-' ? null : parseInt(a, 36), b === '-' ? null : parseInt(b, 36)];
  }

  /* Cada ciudad, con un <script>, para que funcione también abriendo el
     HTML desde la carpeta. */
  const cargando = {};
  function cargar(id) {
    window.TRANSPORTE_CIUDAD = window.TRANSPORTE_CIUDAD || {};
    if (T.ciudades.indexOf(id) < 0) return Promise.resolve(null);
    if (window.TRANSPORTE_CIUDAD[id]) return Promise.resolve(window.TRANSPORTE_CIUDAD[id]);
    if (cargando[id]) return cargando[id];
    cargando[id] = new Promise(function (ok, mal) {
      const s = document.createElement('script');
      s.src = 'datos/transporte/' + id + '.js';
      s.onload = function () { window.TRANSPORTE_CIUDAD[id] ? ok(window.TRANSPORTE_CIUDAD[id]) : mal(new Error(id)); };
      s.onerror = function () { mal(new Error(id)); };
      document.head.appendChild(s);
    });
    return cargando[id];
  }

  /* ── Lo fijo: destinos, casilla, fuentes ──────────────────────────── */

  /* Parla y la otra ciudad, frente a frente en dos columnas, y el scroll
     en dos pasos: 1, un día normal; 2, sin la línea principal de cada una.
     Los mapas se quedan fijos mientras se baja por el bloque y pasan de un
     paso al otro; encima de cada uno, los minutos desde su estación y, en el
     segundo paso, cuántos se pierden sin la línea. */
  let refrescarFrente = null;
  function frente() {
    const rej = document.querySelector('.falla-juntos__rejilla');
    if (!rej || rej.querySelector('.tp__col')) return;
    const caja = rej.closest('.falla-juntos');
    caja.classList.add('falla-juntos--scroll');
    const fijo = el('div', 'tp__fijo');

    /* Los dos pasos, con el que se ve marcado. */
    const pasos = el('ol', 'tp__pasos');
    const p1 = el('li', 'tp__paso', 'Un día normal');
    const p2 = el('li', 'tp__paso');
    p2.appendChild(document.createTextNode('Sin su línea principal'));
    pasos.appendChild(p1);
    pasos.appendChild(p2);
    fijo.appendChild(pasos);
    fijo.appendChild(el('p', 'tp__clave', 'Sigue bajando para pasar de un paso al otro. ' +
      'Cada mancha es lo que se tarda desde ese punto; cuanto más oscura, menos.'));

    const cols = el('div', 'tp__cols');
    fijo.appendChild(cols);
    const columnas = [];
    ['referencia', 'aqui'].forEach(function (q) {
      const fs = rej.querySelectorAll('.tp[data-quien="' + q + '"]');
      if (fs.length !== 2) return;
      const quien = q === 'referencia' ? 'parla' : 'aqui';
      const col = el('div', 'tp__col');
      col.dataset.quien = q;
      const nom = el('p', 'mapa__nombre tp__col-nombre', q === 'referencia' ? 'Parla' : NOMBRE[I.AQUI]);
      if (q === 'aqui') nom.dataset.aqui = '';
      col.appendChild(nom);
      const dt = el('p', 'tp__col-dato');
      col.appendChild(dt);
      const c = el('div', 'tp__capas');
      c.appendChild(fs[0]);
      c.appendChild(fs[1]);
      col.appendChild(c);
      cols.appendChild(col);
      columnas.push({ id: q === 'referencia' ? REF : I.AQUI, quien: quien, dt: dt, c: c });
    });
    rej.appendChild(fijo);
    /* La leyenda va con los mapas, fija también. */
    const ley = $('#tp-ley');
    if (ley) fijo.appendChild(ley);

    let paso = 1;
    /* Lo de encima de cada mapa: en el paso 1, los minutos desde la
       estación; en el 2, sin la línea, y cuánto más se tarda. */
    function textos() {
      columnas.forEach(function (x) {
        const a = $('#tj-dato-' + x.quien + '-todo'), b = $('#tj-dato-' + x.quien + '-sin');
        /* Hasta que llegan los mapas, el día normal sale de lo ya calculado
           en datos/transporte.js; sin la línea, cuando lleguen. */
        const pre = T.estacion && T.estacion[x.id] && T.estacion[x.id].todo[D().id];
        const ta = a && a.dataset.t ? +a.dataset.t : pre != null ? pre : null;
        const tb = b && b.dataset.t ? +b.dataset.t : null;
        vaciar(x.dt);
        if (ta == null) return;
        if (paso === 1) {
          x.dt.appendChild(el('b', null, ta + ' min'));
          x.dt.appendChild(document.createTextNode(' desde la estación hasta ' + D().nombre));
        } else if (tb != null) {
          x.dt.appendChild(el('b', null, tb + ' min'));
          x.dt.appendChild(document.createTextNode(' sin ' + laLinea(x.id) + ': '));
          x.dt.appendChild(el('b', 'tp__mas', (tb - ta > 0 ? tb - ta + ' más' : 'los mismos')));
        }
      });
      p1.dataset.activo = paso === 1 ? '1' : '0';
      p2.dataset.activo = paso === 2 ? '1' : '0';
      cols.dataset.paso = String(paso);
    }
    refrescarFrente = textos;

    /* El paso, según cuánto se ha bajado por el bloque. Sin scroll que hacer
       (la prueba en jsdom), se queda en un día normal. */
    let pedido = false;
    function medir() {
      pedido = false;
      const r = caja.getBoundingClientRect(), f = fijo.getBoundingClientRect();
      const recorrido = r.height - f.height;
      const p = recorrido > 0 ? (window.innerHeight * 0.1 - r.top) / recorrido : 0;
      const nuevo = p >= 0.45 ? 2 : 1;
      if (nuevo !== paso) { paso = nuevo; textos(); }
    }
    function pedir() { if (!pedido) { pedido = true; requestAnimationFrame(medir); } }
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    textos();
    medir();
  }

  function fijo() {
    frente();
    const cont = $('#tp-destinos');
    vaciar(cont);
    T.destinos.forEach(function (d, k) {
      const b = el('button', 'tp__min', d.nombre);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(k === destino));
      b.addEventListener('click', function () {
        destino = k;
        cont.querySelectorAll('.tp__min').forEach(function (x, j) { x.setAttribute('aria-pressed', String(j === k)); });
        pintar();
      });
      cont.appendChild(b);
    });
    const f = $('#tp-fuentes');
    vaciar(f);
    f.appendChild(document.createTextNode('Fuentes: '));
    T.fuentes.forEach(function (x, k) {
      if (k) f.appendChild(document.createTextNode('; '));
      const a = el('a', null, x[0]);
      a.href = x[1];
      f.appendChild(a);
    });
    f.appendChild(document.createTextNode('. Horarios del martes ' + fecha(T.fecha) + '.'));
  }
  function fecha(iso) {
    const M = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
      'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const p = iso.split('-');
    return Number(p[2]) + ' de ' + M[Number(p[1]) - 1] + ' de ' + p[0];
  }

  /* La leyenda: cada tramo con tantas capas como lleva en el mapa. */
  function leyenda() {
    const u = D().umbrales;
    const ley = $('#tp-ley');
    vaciar(ley);
    /* Los minutos, con el color de cada ciudad: Parla en azul y la otra en
       gris, como en los mapas. */
    const li = el('li', 'tp__escala');
    const t = el('table', 'tp__tabla');
    t.style.setProperty('--filas', String(u.length + 2));
    t.appendChild(el('caption', 'oculto', 'Minutos hasta ' + D().nombre + ' y color de cada tramo en cada ciudad'));
    /* La primera columna, la del nombre, más ancha: «Torrejón de Ardoz». */
    const cg = el('colgroup');
    const c0 = el('col', 'tp__tabla-nombre');
    cg.appendChild(c0);
    t.appendChild(cg);
    const cab = el('tr');
    cab.appendChild(el('td'));
    const rotulos = u.map(function (v, k) { return k ? u[k - 1] + ' a ' + v : 'Hasta ' + v; })
      .concat(['Más de ' + u[u.length - 1]]);
    rotulos.forEach(function (r) { const th = el('th', null, r); th.scope = 'col'; cab.appendChild(th); });
    const th0 = el('thead'); th0.appendChild(cab); t.appendChild(th0);
    const tb = el('tbody');
    [[REF, 'referencia'], [I.AQUI, 'aqui']].forEach(function (g) {
      const tr = el('tr');
      tr.dataset.quien = g[1];
      const n = el('th', null, NOMBRE[g[0]]);
      n.scope = 'row';
      tr.appendChild(n);
      rotulos.forEach(function (_, k) {
        const td = el('td');
        const i = el('i', 'tp__c' + (k === u.length ? ' tp__c--nada' : ''));
        if (k < u.length) i.style.setProperty('--capas', String(u.length - k));
        td.appendChild(i);
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    li.appendChild(t);
    li.appendChild(el('span', 'tp__escala-pie', 'Minutos, a pie y en transporte público. «Más de ' + u[u.length - 1] +
      '»: también los puntos sin una parada cerca.'));
    ley.appendChild(li);
    const tren = el('li', 'tp__l');
    tren.appendChild(el('i', 'tp__c tp__c--linea'));
    tren.appendChild(el('span', null, 'Cercanías'));
    ley.appendChild(tren);
    const metro = el('li', 'tp__l');
    metro.appendChild(el('i', 'tp__c tp__c--metro'));
    metro.appendChild(el('span', null, 'Metro, Metro Ligero y tranvía'));
    ley.appendChild(metro);
    if ((T.obras || []).some(function (o) { return o.ciudad === REF || o.ciudad === I.AQUI; })) {
      const obra = el('li', 'tp__l');
      obra.appendChild(el('i', 'tp__c tp__c--obra'));
      obra.appendChild(el('span', null, 'Estación en obras, sin servicio'));
      ley.appendChild(obra);
    }
  }

  /* ── Un mapa ──────────────────────────────────────────────────────── */

  const ANCHO = 600, ALTO = 600, AIRE = 20;

  function mapa(cont, id, m, c, mo) {
    mo = mo || modo;
    vaciar(cont);
    if (!c) {
      cont.appendChild(el('p', 'tp__falta', 'Todavía no está calculado para ' + NOMBRE[id] + '.'));
      return null;
    }
    /* El encuadre: donde hay viviendas (lo calcula ciudad.py con los
       edificios del Catastro), también las que quedan lejos del tren. Lo
       demás, campo y polígonos casi siempre, queda fuera del marco. */
    let x0 = c.encuadre[0], y0 = c.encuadre[1], x1 = c.encuadre[2], y1 = c.encuadre[3];
    /* Sin pasarse del término. */
    let l0 = Infinity, m0 = Infinity, l1 = -Infinity, m1 = -Infinity;
    m.limite.forEach(function (r) {
      r.forEach(function (p) {
        l0 = Math.min(l0, p[0]); l1 = Math.max(l1, p[0]);
        m0 = Math.min(m0, p[1]); m1 = Math.max(m1, p[1]);
      });
    });
    x0 = Math.max(x0, l0); y0 = Math.max(y0, m0); x1 = Math.min(x1, l1); y1 = Math.min(y1, m1);
    const mpp = Math.max((x1 - x0) / (ANCHO - 2 * AIRE), (y1 - y0) / (ALTO - 2 * AIRE));
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const px = function (x) { return ANCHO / 2 + (x - cx) / mpp; };
    const py = function (y) { return ALTO / 2 - (y - cy) / mpp; };
    function trazo(anillos) {
      let d = '';
      anillos.forEach(function (r) {
        r.forEach(function (p, i) { d += (i ? 'L' : 'M') + px(p[0]).toFixed(1) + ' ' + py(p[1]).toFixed(1); });
        d += 'Z';
      });
      return d;
    }

    const d = svg('svg', { viewBox: '0 0 ' + ANCHO + ' ' + ALTO, class: 'tp__svg', role: 'img', overflow: 'hidden' });
    const ancho = anchoVisible(cont);
    const kRot = ancho ? Math.min(2, Math.max(1, ANCHO / ancho)) : 1;
    d.appendChild(svg('path', { d: trazo(m.limite), class: 'tp__termino' }));
    d.appendChild(svg('path', { d: trazo(c.manzanas), class: 'tp__manzanas', 'fill-rule': 'evenodd' }));

    /* Las zonas, de la de más minutos a la de menos: cada una pinta encima
       de la anterior, así que el color se carga donde se tarda menos. */
    const u = D().umbrales, z = c.modos[mo][D().id].zonas;

    /* Las manzanas a más del último tramo, rayadas: sin esto, una ciudad
       entera a más de una hora se queda en blanco y parece que el mapa no ha
       cargado. La máscara deja las manzanas y quita la zona más ancha; el
       rayado se mide en píxeles de pantalla, como los rótulos. */
    const lejos = z[String(u[u.length - 1])];
    const kRaya = ancho ? ANCHO / ancho : 1, lado = 5 * kRaya;
    const defs = svg('defs');
    const raya = svg('pattern', { id: 'tp-raya-' + id + '-' + mo, width: lado.toFixed(2), height: lado.toFixed(2),
      patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
    raya.appendChild(svg('path', { d: 'M0 0V' + lado.toFixed(2), class: 'tp__raya',
      'stroke-width': (1.3 * kRaya).toFixed(2) }));
    defs.appendChild(raya);
    const mascara = svg('mask', { id: 'tp-lejos-' + id + '-' + mo, maskUnits: 'userSpaceOnUse',
      x: 0, y: 0, width: ANCHO, height: ALTO });
    mascara.appendChild(svg('path', { d: trazo(c.manzanas), 'fill-rule': 'evenodd', fill: '#fff' }));
    if (lejos && lejos.length) mascara.appendChild(svg('path', { d: trazo(lejos), 'fill-rule': 'evenodd', fill: '#000' }));
    defs.appendChild(mascara);
    d.appendChild(defs);
    d.appendChild(svg('rect', { x: 0, y: 0, width: ANCHO, height: ALTO, class: 'tp__lejos',
      fill: 'url(#tp-raya-' + id + '-' + mo + ')', mask: 'url(#tp-lejos-' + id + '-' + mo + ')' }));

    const capas = svg('g', { class: 'tp__zonas' });
    for (let k = u.length - 1; k >= 0; k--) {
      const r = z[String(u[k])];
      if (r && r.length) capas.appendChild(svg('path', { d: trazo(r), 'fill-rule': 'evenodd', class: 'tp__zona' }));
    }
    d.appendChild(capas);

    /* Las líneas de tren, cortadas por el término. */
    const recorte = 'tp-recorte-' + id + '-' + mo;
    const cp = svg('clipPath', { id: recorte });
    cp.appendChild(svg('path', { d: trazo(m.limite) }));
    d.appendChild(cp);
    const lin = svg('g', { 'clip-path': 'url(#' + recorte + ')' });
    c.lineas.forEach(function (l) {
      let dl = '';
      l.c.forEach(function (p, i) { dl += (i ? 'L' : 'M') + px(p[0]).toFixed(1) + ' ' + py(p[1]).toFixed(1); });
      lin.appendChild(svg('path', { d: dl, class: 'tp__linea tp__linea--' + l.modo }));
    });
    d.appendChild(lin);
    d.appendChild(svg('path', { d: trazo(m.limite), class: 'tp__limite' }));
    const rot = svg('g', { class: 'tp__rotulos' });
    /* Con nombre, solo las de Cercanías; las de Metro y Metro Ligero son
       muchas y muy juntas, y van como puntos. */
    c.estaciones.forEach(function (e) {
      const cer = e.modos.indexOf('cercanias') >= 0;
      rot.appendChild(svg('circle', { cx: px(e.x).toFixed(1), cy: py(e.y).toFixed(1), r: cer ? 4 : 2.2,
        class: 'tp__est' + (cer ? '' : ' tp__est--metro') }));
      if (!cer) return;
      /* Si el nombre no cabe a la derecha, va a la izquierda de la estación
         (a su tamaño en pantalla: 6,5 px por letra, más o menos). */
      const x = px(e.x), largo = e.nombre.split(' / ')[0].length * 6.5 * kRot;
      const izq = x + 7 + largo > ANCHO - 6;
      const t = svg('text', { x: (x + (izq ? -7 : 7)).toFixed(1), y: (py(e.y) + 4).toFixed(1),
        class: 'tp__rest', 'text-anchor': izq ? 'end' : 'start' });
      t.textContent = e.nombre.split(' / ')[0];
      rot.appendChild(t);
    });
    /* Las estaciones en obras, en amarillo: no tienen horario, así que no
       cuentan en los tiempos. */
    (T.obras || []).filter(function (o) { return o.ciudad === id; }).forEach(function (o) {
      rot.appendChild(svg('circle', { cx: px(o.x).toFixed(1), cy: py(o.y).toFixed(1), r: 6, class: 'tp__obra' }));
      const x = px(o.x), texto = o.nombre + ' · en obras';
      const izq = x + 9 + texto.length * 6.5 * kRot > ANCHO - 6;
      const t = svg('text', { x: (x + (izq ? -9 : 9)).toFixed(1), y: (py(o.y) + 4).toFixed(1),
        class: 'tp__rest tp__rest--obra', 'text-anchor': izq ? 'end' : 'start' });
      t.textContent = texto;
      rot.appendChild(t);
    });
    d.appendChild(rot);

    const km = 1000 / mpp;
    d.appendChild(svg('path', { d: 'M12 ' + (ALTO - 14) + 'h' + km.toFixed(1), class: 'tp__km' }));
    const tk = svg('text', { x: 12, y: ALTO - 20, class: 'tp__km-t' });
    tk.textContent = '1 km';
    d.appendChild(tk);

    const t = tiempos(c.modos[mo][D().id]).filter(function (v) { return v != null; });
    const r = { mn: Math.min.apply(null, t), mx: Math.max.apply(null, t), est: estacion(c, mo) };
    d.setAttribute('aria-label', NOMBRE[id] + ', hasta ' + D().nombre + ': de ' + r.mn + ' a ' + r.mx +
      ' minutos según el punto.');
    cont.appendChild(d);
    escala(d);
    tip(cont, d, id, c, { px: px, py: py, mpp: mpp, cx: cx, cy: cy, mo: mo });
    return r;
  }

  /* El mapa se encoge con la pantalla, pero los rótulos no: --k es lo que
     hay que agrandarlos para que midan lo mismo que en el ancho de diseño. */
  /* El ancho con que se verá: un mapa oculto tras el selector del móvil
     mide 0, pero saldrá al ancho de la rejilla que lo contiene. */
  function anchoVisible(n) {
    while (n && !n.getBoundingClientRect().width) n = n.parentElement;
    return n ? n.getBoundingClientRect().width : 0;
  }
  function escala(d) {
    const w = anchoVisible(d);
    const k = w ? Math.min(2, Math.max(1, ANCHO / w)) : 1;
    d.style.setProperty('--k', k.toFixed(2));
  }
  /* Solo si cambia el ancho: en el móvil, la barra del navegador que aparece y
     desaparece al hacer scroll también lanza «resize», y no hay que rehacer nada. */
  let espera, ancho = window.innerWidth;
  window.addEventListener('resize', function () {
    if (window.innerWidth === ancho) return;
    ancho = window.innerWidth;
    clearTimeout(espera);
    espera = setTimeout(function () { document.querySelectorAll('.tp__svg').forEach(escala); }, 150);
  });

  /* El tiempo desde la estación de Cercanías más cercana al ayuntamiento:
     la celda más cercana a ella. */
  function estacion(c, mo) {
    const ay = c.ayuntamiento || [0, 0];
    const e = c.estaciones.filter(function (x) { return x.modos.indexOf('cercanias') >= 0; })
      .sort(function (a, b) { return Math.hypot(a.x - ay[0], a.y - ay[1]) - Math.hypot(b.x - ay[0], b.y - ay[1]); })[0];
    if (!e) return null;
    const tt = tiempos(c.modos[mo || modo][D().id]);
    let mejor = -1, dmin = Infinity;
    c.celdas.forEach(function (q, k) {
      const x = c.origen[0] + q[0] * T.celda, y = c.origen[1] + q[1] * T.celda;
      const dd = Math.hypot(x - e.x, y - e.y);
      if (dd < dmin) { dmin = dd; mejor = k; }
    });
    return mejor >= 0 ? { nombre: e.nombre.split(' / ')[0], t: tt[mejor] } : null;
  }

  /* Al pasar el ratón o el dedo: los minutos de ese punto. */
  function tip(cont, d, id, c, g) {
    const pos = {};
    c.celdas.forEach(function (q, k) { pos[q[0] + ',' + q[1]] = k; });
    const t = el('div', 'graf__tip tp__tip');
    t.hidden = true;
    cont.appendChild(t);
    function mostrar(e) {
      const rs = d.getBoundingClientRect();
      const sx = (e.clientX - rs.left) * ANCHO / rs.width, sy = (e.clientY - rs.top) * ALTO / rs.height;
      const x = g.cx + (sx - ANCHO / 2) * g.mpp, y = g.cy - (sy - ALTO / 2) * g.mpp;
      const k = pos[Math.round((x - c.origen[0]) / T.celda) + ',' + Math.round((y - c.origen[1]) / T.celda)];
      if (k === undefined) { t.hidden = true; return; }
      const v = c.modos[g.mo][D().id];
      const tk = tiempos(v)[k], mg = margen(v, k);
      vaciar(t);
      t.appendChild(el('p', 'graf__tip-h', 'Desde aquí hasta ' + D().nombre));
      /* Sin tiempo: no hay parada a menos de 1.200 m andando (con autobuses,
         o casi siempre; sin ellos, de tren). */
      t.appendChild(el('p', 'tp__tip-v', tk == null
        ? 'Sin parada a menos de 1,2 km andando'
        : tk + ' min'));
      if (tk != null && mg[0] != null && mg[1] != null && mg[0] + mg[1] > 0) {
        t.appendChild(el('p', 'tp__tip-m', 'Entre ' + (tk - mg[0]) + ' y ' + (tk + mg[1]) + ' min según la hora de salida'));
      }
      t.hidden = false;
      const rc = cont.getBoundingClientRect();
      const ancho = t.offsetWidth;
      t.style.left = Math.max(0, Math.min(rc.width - ancho, e.clientX - rc.left - ancho / 2)) + 'px';
      t.style.top = (e.clientY - rc.top - 14) + 'px';
    }
    /* Con ratón, sigue al puntero. Con el dedo, un toque lo enseña y otro
       toque (en el mapa, en el propio cuadro o fuera) lo quita, y al mover
       la página se va solo: si no, tapa el mapa y no hay manera de quitarlo. */
    d.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') mostrar(e); });
    d.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') t.hidden = true; });
    d.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      if (!t.hidden) { t.hidden = true; return; }
      mostrar(e);
    });
    t.addEventListener('pointerdown', function () { t.hidden = true; });
    tipsFuera();
  }
  /* Un toque fuera del mapa o mover la página quita el cuadro. Una sola
     escucha para todos: los mapas se rehacen al cambiar de ciudad o de
     destino, y una por mapa se iba acumulando. */
  let tipsListos = false;
  function tipsFuera() {
    if (tipsListos) return;
    tipsListos = true;
    const ocultar = function (e) {
      document.querySelectorAll('.tp__tip').forEach(function (t) {
        if (!e || e.type === 'scroll' || !t.parentNode.contains(e.target)) t.hidden = true;
      });
    };
    document.addEventListener('pointerdown', ocultar);
    window.addEventListener('scroll', ocultar, { passive: true });
  }

  /* ── Pintar ───────────────────────────────────────────────────────── */

  function dato(sel, r) {
    const n = $(sel);
    n.textContent = !r ? '' : (r.est && r.est.t != null ? r.est.t + ' min desde la estación de ' + r.est.nombre + ' · ' : '') +
      'de ' + r.mn + ' a ' + r.mx + ' min según el punto';
    /* Los minutos desde la estación, para lo de encima de los mapas. */
    n.dataset.t = r && r.est && r.est.t != null ? String(r.est.t) : '';
    if (refrescarFrente) refrescarFrente();
  }
  /* Desde la estación de Cercanías de cada ciudad: un día normal y sin la
     línea principal. */
  function frase(r) {
    const n = $('#tp-frase');
    vaciar(n);
    const t = function (k) { return r[k] && r[k].est && r[k].est.t != null ? r[k].est.t : null; };
    if (t('parlatodo') == null || t('parlasin') == null) return;
    n.appendChild(document.createTextNode('Hasta ' + D().nombre + ', desde la estación de Parla se tardan ' +
      t('parlatodo') + ' minutos un día normal y '));
    n.appendChild(el('b', 'parla', t('parlasin') + ' sin ' + laLinea(REF)));
    /* La otra ciudad, también en negrita (en tinta: el color es de Parla). */
    if (t('aquitodo') != null && t('aquisin') != null) {
      const igual = t('aquitodo') === t('aquisin');
      n.appendChild(document.createTextNode('. Desde la de ' + r.aquitodo.est.nombre + ', ' +
        (igual ? '' : t('aquitodo') + ' y ')));
      n.appendChild(el('b', 'otra', igual ? t('aquitodo') + ', con o sin ' + laLinea(I.AQUI)
        : t('aquisin') + ' sin ' + laLinea(I.AQUI)));
    }
    n.appendChild(document.createTextNode('.'));
  }


  /* La frase de arriba de la página habla del coche; aquí se le suma el
     tren hasta Atocha, siempre solo tren, salga el destino que salga abajo. */
  function golpe() {
    const n = $('#golpe');
    if (!n) return;
    let s = $('#golpe-tren');
    if (!s) { s = el('span', null); s.id = 'golpe-tren'; n.appendChild(s); }
    /* Ya calculado en datos/transporte.js (indice.py): no hace falta
       esperar al fichero grande de cada ciudad. */
    const tAto = function (id) {
      const e = T.estacion && T.estacion[id];
      return e && e.tren.atocha != null ? { nombre: e.nombre, t: e.tren.atocha } : null;
    };
    const p = tAto(REF), a = tAto(I.AQUI);
    vaciar(s);
    if (!p) return;
    s.appendChild(document.createTextNode(' En tren, de la estación de Parla a Atocha se tardan '));
    s.appendChild(el('b', 'parla', p.t + ' minutos'));
    if (a) {
      s.appendChild(document.createTextNode('; de la de ' + a.nombre + ', '));
      s.appendChild(el('b', 'otra', a.t + ' minutos'));
    }
    s.appendChild(document.createTextNode('.'));
  }

  /* ── El tren a mano: las once ciudades, sin mapas ─────────────────── */

  const IDS = Object.keys(NOMBRE);
  const LETRA = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];
  function num(n, d) { return n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function pareja(sel, v, fmt, pie) {
    const cont = $(sel);
    vaciar(cont);
    [[REF, 'referencia'], [I.AQUI, 'aqui']].forEach(function (g) {
      const c = el('div', 'tp-cifra');
      c.dataset.quien = g[1];
      c.appendChild(el('p', 'tp-cifra__quien', NOMBRE[g[0]]));
      c.appendChild(el('p', 'tp-cifra__v', fmt(v(g[0]))));
      c.appendChild(el('p', 'tp-cifra__que', pie(g[0])));
      cont.appendChild(c);
    });
  }
  /* ── Un día normal: el tren a mano, hasta el centro, las plazas ───── */

  /* La línea principal de cada ciudad (capacidad.py): la de tren, Metro o
     Metro Ligero con más plazas hacia Madrid. En Parla, la C-4. */
  function principal(id) {
    const R = T.redundancia && T.redundancia.ciudades;
    if (!R || !R[id]) return null;
    return R[id].lineas.filter(function (l) { return l[0] !== 'autobús'; })
      .sort(function (a, b) { return b[2] - a[2]; })[0];
  }
  /* «la C-4», «el Metro 10», sin partirse al final de la línea. */
  function laLinea(id) {
    const l = principal(id);
    if (!l) return '';
    return (/^C-/.test(l[0]) ? 'la\u00a0' : 'el\u00a0') + l[0].replace('-', '\u2011').replace(' ', '\u00a0');
  }
  /* Las plazas hacia Madrid de 7 a 9: todas y sin la línea principal. */
  function plazas(id) {
    const R = T.redundancia && T.redundancia.ciudades;
    if (!R || !R[id]) return null;
    const total = R[id].lineas.reduce(function (s, l) { return s + l[2]; }, 0);
    return [total, total - principal(id)[2]];
  }
  function deLas(ids, v, mas) {
    const orden = ids.slice().sort(function (a, b) { return mas ? v(b) - v(a) : v(a) - v(b); });
    const k = orden.indexOf(REF) + 1, N = LETRA[ids.length];
    return k === ids.length ? 'la última de las ' + N : 'la ' + k + '.ª de las ' + N;
  }
  const ATOCHA = 'atocha';

  /* ── Carteles ─────────────────────────────────────────────────────────
     Cada pieza lleva su cartel y «Compartir esta sección» (I.botones, de
     infraestructura-comun.js). Las cifras son las de la propia pieza, con su
     redondeo; el puesto de Parla se calcula de los datos. El rojo, en la
     columna de Parla y solo si el título de la pieza marca un sentido y a
     Parla le va peor. */
  function fuenteTp(demanda) {
    return (demanda ? '' : 'Dirección General del Catastro, edificios (INSPIRE); ') +
      'Consorcio Regional de Transportes de Madrid, GTFS, horarios del martes ' + fecha(T.fecha) +
      (demanda ? '; Ministerio de Transportes, estudio básico de movilidad, 16 de octubre de 2024.' : '.');
  }
  /* «7:30 a 8:30», la hora de salida de la que se cuenta el tiempo. */
  function ventana() {
    return T.ventana.map(function (h) { return h.replace(/^0/, ''); }).join(' a ');
  }
  /* Cada ciudad con su valor; el puesto de Parla entre las que tienen dato. */
  function valores(ids, v) {
    const o = {};
    ids.forEach(function (id) { o[id] = v(id); });
    return o;
  }
  function entreLas(vals, queMide) {
    const p = window.CARTEL.puesto(vals, REF);
    return 'Parla es ' + p.texto + ' de las ' + p.letra + ' en ' + queMide + '.';
  }
  /* A Parla le va peor, con la cifra tal como se ve (el mismo redondeo). */
  function peorQue(a, b, dec, masEsMejor) {
    const k = Math.pow(10, dec);
    const x = Math.round(a * k), y = Math.round(b * k);
    return masEsMejor ? x < y : x > y;
  }
  /* «la C-4», «el Metro 10» a partir del nombre de una línea. */
  function articuloDe(nombre) {
    return (/^C-/.test(nombre) ? 'la\u00a0' : 'el\u00a0') + nombre.replace('-', '\u2011').replace(' ', '\u00a0');
  }
  /* Las líneas de tren o Metro que llevan las plazas máximas hacia Madrid. Si hay
     empate (Majadahonda: la C-10 y la C-7 llevan lo mismo), quitar una u otra deja
     las mismas plazas: el cartel las nombra a las dos. */
  function principales(id) {
    const R = T.redundancia && T.redundancia.ciudades;
    if (!R || !R[id]) return [];
    const ls = R[id].lineas.filter(function (l) { return l[0] !== 'autobús'; });
    const mx = Math.max.apply(null, ls.map(function (l) { return l[2]; }));
    return ls.filter(function (l) { return l[2] === mx; });
  }
  function sinLaLinea(id) {
    return 'sin ' + principales(id).map(function (l) { return articuloDe(l[0]); }).join(' o ');
  }

  function cobertura() {
    const C = T.cobertura && T.cobertura.ciudades;
    if (!C || !C[REF] || !C[I.AQUI]) return;
    const p = function (id) { return C[id] ? C[id].pct['15'] : null; };
    pareja('#cob-cifras', p, function (v) { return num(v, 1) + ' %'; }, function (id) {
      return 'de las viviendas, a 15 minutos andando de una estación: ' + I.entero(C[id].cerca['15']) +
        ' de ' + I.entero(C[id].viviendas);
    });
    const ids = IDS.filter(function (id) { return C[id]; });
    $('#cob-nota').textContent = 'Parla es ' + deLas(ids, p, true) + ': la mitad de sus casas queda a más de un ' +
      'cuarto de hora andando del tren. A 10 minutos, el ' + num(C[REF].pct['10'], 1) + ' % en Parla y el ' +
      num(C[I.AQUI].pct['10'], 1) + ' % en ' + NOMBRE[I.AQUI] + '; a 5, el ' + num(C[REF].pct['5'], 1) +
      ' % y el ' + num(C[I.AQUI].pct['5'], 1) + ' %.';

    I.botones('tren', 'El tren a mano', function () {
      const dir = function (id) {
        return { q: NOMBRE[id], v: I.entero(C[id].cerca['15']) + ' de ' + I.entero(C[id].viviendas) + ' viviendas', ref: id === REF };
      };
      return {
        pre: I.pre('El tren a mano'),
        antes: 'Viviendas con una estación a 15 minutos andando',
        dos: window.CARTEL.frente(NOMBRE, REF, I.AQUI, function (id) { return num(p(id), 1); }, peorQue(p(REF), p(I.AQUI), 1, true)),
        que: 'de cada 100 viviendas',
        sub: 'Estación de Cercanías, Metro o Metro Ligero. ' + entreLas(valores(ids, p), 'viviendas con una estación a 15 minutos andando'),
        cajas: [dir(REF), dir(I.AQUI), { q: 'Fuente', v: fuenteTp() }]
      };
    }, function (n) { return 'El tren a mano en Parla y en ' + n; }, 'tren-a-mano');
  }

  function casa() {
    const K = T.casa;
    if (!K || !K[REF] || !K[I.AQUI]) return;
    const v = function (id) { return K[id] && K[id].todo[ATOCHA] ? K[id].todo[ATOCHA][0] : null; };
    pareja('#casa-cifras', v, function (x) { return x == null ? '—' : String(x); }, function () {
      return 'minutos hasta Atocha desde la vivienda mediana';
    });
    const ids = IDS.filter(function (id) { return v(id) != null; });
    const est = function (id) {
      const e = T.estacion && T.estacion[id];
      return e && e.todo[ATOCHA] != null ? { nombre: e.nombre, t: e.todo[ATOCHA] } : null;
    };
    const ep = est(REF), ea = est(I.AQUI);
    $('#casa-nota').textContent = 'Parla es ' + deLas(ids, v, false) + '. ' +
      (ep && ea ? 'Desde la estación se tardan ' + ep.t + ' minutos en Parla y ' + ea.t + ' en ' + NOMBRE[I.AQUI] +
        '; desde la vivienda mediana, ' + (v(REF) - ep.t) + ' minutos más en Parla y ' + (v(I.AQUI) - ea.t) +
        ' más en ' + NOMBRE[I.AQUI] + '. ' : '') +
      (Math.round(K[REF].todo[ATOCHA][1]) === 0 && Math.round(K[I.AQUI].todo[ATOCHA][1]) === 0
        ? 'Casi ninguna vivienda de Parla ni de ' + NOMBRE[I.AQUI] + ' queda a más de una hora de Atocha.'
        : lejos(K[REF].todo[ATOCHA][1], K[I.AQUI].todo[ATOCHA][1]));
    /* «0 de cada 100» se dice «ninguna». */
    function lejos(a, b) {
      const ra = Math.round(a), rb = Math.round(b);
      if (ra === 0) return 'Casi ninguna vivienda de Parla queda a más de una hora de Atocha; de ' + NOMBRE[I.AQUI] + ', ' +
        num(b, 0) + ' de cada 100.';
      if (rb === 0) return 'A más de una hora de Atocha están ' + num(a, 0) + ' de cada 100 viviendas de Parla, y casi ninguna de ' +
        NOMBRE[I.AQUI] + '.';
      return 'A más de una hora de Atocha están ' + num(a, 0) + ' de cada 100 viviendas de Parla y ' + num(b, 0) + ' de ' +
        NOMBRE[I.AQUI] + '.';
    }

    I.botones('atocha', 'Hasta el centro', function () {
      return {
        pre: I.pre('Hasta el centro'),
        antes: 'Desde la vivienda mediana, hasta Atocha',
        dos: window.CARTEL.frente(NOMBRE, REF, I.AQUI, function (id) { return String(v(id)); }, peorQue(v(REF), v(I.AQUI), 0, false)),
        que: 'minutos',
        sub: 'Andando hasta la parada y en tren, Metro o autobús, saliendo un martes de ' + ventana() + '. ' +
          entreLas(valores(ids, v), 'minutos hasta Atocha'),
        cajas: [{ q: 'Fuente', v: fuenteTp() }]
      };
    }, function (n) { return 'Cuánto se tarda hasta el centro desde Parla y desde ' + n; }, 'casa');
  }

  function plazasCifras() {
    const R = T.redundancia && T.redundancia.ciudades;
    if (!R || !R[REF] || !R[I.AQUI]) return;
    const pob = function (id) { return I.A[id] && I.A[id].pob; };
    const v = function (id) { return plazas(id) && pob(id) ? 1000 * plazas(id)[0] / pob(id) : null; };
    pareja('#plazas-cifras', v, function (x) { return num(x, 0); }, function (id) {
      return 'plazas por hora por cada 1.000 vecinos: ' + I.entero(plazas(id)[0]) + ' en total';
    });
    const ids = IDS.filter(function (id) { return v(id) != null; });
    const pp = function (id) { return num(plazas(id)[0] / R[id].vanMadrid, 1); };
    const deC4 = LETRA[Math.round(10 * (1 - plazas(REF)[1] / plazas(REF)[0]))];
    const unas = function (x) { return I.entero(Math.round(x / 50) * 50); };
    $('#plazas-nota').textContent = 'Parla es ' + deLas(ids, v, true) + '. De cada diez de sus plazas, ' + deC4 +
      (deC4 === 'una' ? ' es de ' : ' son de ') + laLinea(REF) + '. Cada hora, de 7 a 9, van a Madrid unas ' + unas(R[REF].vanMadrid) + ' personas de Parla y ' + unas(R[I.AQUI].vanMadrid) +
      ' de ' + NOMBRE[I.AQUI] + ', en cualquier medio: ' + pp(REF) + ' plazas por persona en Parla y ' + pp(I.AQUI) +
      ' en ' + NOMBRE[I.AQUI] + '.';

    I.botones('plazas', 'Las plazas hacia Madrid', function () {
      const dir = function (id) {
        return { q: NOMBRE[id], v: I.entero(plazas(id)[0]) + ' plazas en total cada hora', ref: id === REF };
      };
      return {
        pre: I.pre('Las plazas hacia Madrid'),
        antes: 'Plazas hacia Madrid, de 7 a 9 de la mañana',
        dos: window.CARTEL.frente(NOMBRE, REF, I.AQUI, function (id) { return num(v(id), 0); }, peorQue(v(REF), v(I.AQUI), 0, true)),
        que: 'plazas por hora, por cada 1.000 vecinos',
        sub: 'Tren, Metro y autobús que salen cada hora hacia Madrid. ' +
          entreLas(valores(ids, v), 'plazas por cada 1.000 vecinos'),
        cajas: [dir(REF), dir(I.AQUI), { q: 'Fuente', v: fuenteTp(true) }]
      };
    }, function (n) { return 'Las plazas hacia Madrid desde Parla y desde ' + n; }, 'plazas');
  }

  /* ── Si falla el tren: lo demás sin la línea principal, en una tabla ─ */

  function tabla() {
    const cont = $('#falla-tabla');
    if (!cont) return;
    vaciar(cont);
    const C = T.cobertura && T.cobertura.ciudades, K = T.casa;
    const filas = [
      { q: 'Viviendas con una estación a 15 minutos andando', v: function (id) {
        return C && C[id] && C[id].pctSin ? [C[id].pct['15'], C[id].pctSin['15']] : null;
      }, f: function (x) { return num(x, 0) + ' %'; }, puntos: true },
      { q: 'De la vivienda mediana a Atocha', v: function (id) {
        return K && K[id] && K[id].sin ? [K[id].todo[ATOCHA][0], K[id].sin[ATOCHA][0]] : null;
      }, f: function (x) { return x == null ? '—' : x + ' min'; } }
    ];
    const t = el('table', 'falla-t');
    t.appendChild(el('caption', 'oculto', 'Un día normal y sin la línea principal, en Parla y en ' + NOMBRE[I.AQUI] + '.'));
    const th = el('thead');
    /* Cada dato, con su pregunta en una fila a todo el ancho y las cifras
       debajo: en el móvil no cabe una columna de preguntas al lado. */
    const tr0 = el('tr');
    [[REF, 'referencia'], [I.AQUI, 'aqui']].forEach(function (g) {
      const h = el('th', null, NOMBRE[g[0]]);
      h.dataset.quien = g[1];
      h.colSpan = 3;
      h.scope = 'colgroup';
      tr0.appendChild(h);
    });
    th.appendChild(tr0);
    const tr1 = el('tr', 'falla-t__sub');
    [REF, I.AQUI].forEach(function (id) {
      const a = el('th', null, 'Un día normal');
      a.scope = 'col';
      tr1.appendChild(a);
      /* La flecha es un adorno: el lector de pantalla no la lee. */
      const f = el('td', 'falla-t__flecha', '');
      f.setAttribute('aria-hidden', 'true');
      tr1.appendChild(f);
      const b = el('th', null, 'Sin ' + laLinea(id));
      b.scope = 'col';
      tr1.appendChild(b);
    });
    th.appendChild(tr1);
    t.appendChild(th);
    /* Un grupo por dato: su pregunta encabeza las cifras de debajo. */
    filas.forEach(function (fi) {
      const tb = el('tbody');
      const trq = el('tr', 'falla-t__fq');
      const q = el('th', 'falla-t__q', fi.q);
      q.colSpan = 6;
      q.scope = 'rowgroup';
      trq.appendChild(q);
      tb.appendChild(trq);
      const tr = el('tr', 'falla-t__fv');
      [[REF, 'referencia'], [I.AQUI, 'aqui']].forEach(function (g) {
        const v = fi.v(g[0]);
        const sinC = el('td', 'falla-t__sin', v ? fi.f(v[1]) : '—');
        /* Y cuánto cambia: en los minutos, en %, +89 % son 89 de cada 100
           minutos más; en lo que ya es un %, en puntos: un −100 % sobre un
           50 % se lee mal. */
        if (v && v[0]) {
          const d = fi.puntos ? Math.round(v[1] - v[0]) : Math.round(100 * (v[1] - v[0]) / v[0]);
          sinC.appendChild(el('span', 'falla-t__dif', (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d) +
            (fi.puntos ? (Math.abs(d) === 1 ? '\u00a0punto' : '\u00a0puntos') : '\u00a0%')));
        }
        const flecha = el('td', 'falla-t__flecha', '→');
        flecha.setAttribute('aria-hidden', 'true');
        [el('td', 'falla-t__con', v ? fi.f(v[0]) : '—'), flecha, sinC]
          .forEach(function (n) { n.dataset.quien = g[1]; tr.appendChild(n); });
      });
      tb.appendChild(tr);
      t.appendChild(tb);
    });
    cont.appendChild(t);
  }

  /* Si falla el tren (capacidad.py): las plazas que salen
     cada hora hacia Madrid de 7 a 9 y lo que queda sin la línea de tren o
     de Metro que más lleva. No depende del destino ni de la casilla. */
  function falla() {
    const R = T.redundancia && T.redundancia.ciudades;
    if (!R || !R[REF] || !R[I.AQUI]) return;
    const ent = I.entero;
    const total = function (id) { return R[id].lineas.reduce(function (s, l) { return s + l[2]; }, 0); };
    /* La principal: la línea de tren o Metro con más plazas. */
    const principal = function (id) {
      return R[id].lineas.filter(function (l) { return l[0] !== 'autobús'; })
        .sort(function (a, b) { return b[2] - a[2]; })[0];
    };
    const queda = function (id) { return total(id) - principal(id)[2]; };
    const pct = function (id) { return 100 * queda(id) / total(id); };
    /* Sin partir «C-10» ni «Metro 10» al final de la línea. */
    const del = function (l) {
      return (/^C-/.test(l) ? 'la\u00a0' : 'el\u00a0') + l.replace('-', '\u2011').replace(' ', '\u00a0');
    };
    /* Si dos líneas llevan las mismas plazas (Majadahonda: la C-10 y la C-7), quitar una u otra deja lo mismo. */
    const sin = sinLaLinea;

    pareja('#falla-cifras', pct, function (v) { return num(v, 0) + '\u00a0%'; }, function (id) {
      return 'de las plazas hacia Madrid quedan ' + sin(id) + ': ' + ent(queda(id)) + ' de ' + ent(total(id)) + ' cada hora';
    });
    const ids = IDS.filter(function (id) { return R[id]; }).sort(function (a, b) { return pct(b) - pct(a); });
    const cont = $('#falla-filas');
    vaciar(cont);
    ids.forEach(function (id) {
      const li = el('li', 'mun__fila');
      li.dataset.quien = id === REF ? 'referencia' : id === I.AQUI ? 'aqui' : 'otro';
      li.appendChild(el('span', 'mun__q', NOMBRE[id] + ', ' + sin(id)));
      li.appendChild(el('span', 'mun__v', num(pct(id), 0) + ' %'));
      const b = el('span', 'mun__barra');
      const i = el('i');
      i.style.width = pct(id).toFixed(1) + '%';
      b.appendChild(i);
      li.appendChild(b);
      cont.appendChild(li);
    });

    /* Qué sale de cada ciudad, dicho con palabras. */
    const lista = function (id) {
      const p = R[id].lineas.map(function (l) {
        return l[0] === 'autobús' ? num(l[1], 0) + ' autobuses' : del(l[0]) + ' (' + num(l[1], l[1] % 1 ? 1 : 0) + ' trenes)';
      });
      return p.length > 1 ? p.slice(0, -1).join(', ') + ' y ' + p[p.length - 1] : p[0];
    };
    const porPersona = function (id) { return num(queda(id) / R[id].vanMadrid, 2); };
    const lugar = ids.indexOf(REF) === ids.length - 1 ? 'Parla es la que menos conserva de las ' + LETRA[ids.length] + '. '
      : 'Parla es la ' + (ids.indexOf(REF) + 1) + '.ª de las ' + LETRA[ids.length] + ' en lo que conserva. ';
    $('#falla-nota').textContent = lugar + 'Cada hora salen hacia Madrid, de Parla, ' + lista(REF) + '; de ' +
      NOMBRE[I.AQUI] + ', ' + lista(I.AQUI) + '. Por cada persona que va a Madrid a esa hora quedan ' + porPersona(REF) +
      ' plazas en Parla ' + sin(REF) + ' y ' + porPersona(I.AQUI) + ' en ' + NOMBRE[I.AQUI] + ' ' + sin(I.AQUI) + '.';

    I.botones('falla', 'Si falla el tren', function () {
      const dir = function (id) {
        const emp = principales(id).length > 1;
        return { q: NOMBRE[id], v: ent(queda(id)) + ' de ' + ent(total(id)) + ' cada hora' +
          (emp ? '. ' + principales(id).map(function (l) { return articuloDe(l[0]); }).join(' y ').replace(/^l/, 'L') +
            ' llevan las mismas plazas: queda lo mismo con cualquiera de las dos' : ''), ref: id === REF };
      };
      return {
        pre: I.pre('Si falla el tren'),
        antes: 'Si falla la línea principal, de las plazas hacia Madrid quedan',
        dos: window.CARTEL.frente(NOMBRE, REF, I.AQUI, function (id) { return num(pct(id), 0) + ' %'; },
          peorQue(pct(REF), pct(I.AQUI), 0, true), { nota: sinLaLinea }),
        sub: 'Las plazas de tren, Metro y autobús que salen cada hora de 7 a 9, con todo lo demás funcionando. ' +
          entreLas(valores(ids, pct), 'plazas que quedan sin su línea principal'),
        cajas: [dir(REF), dir(I.AQUI), { q: 'Fuente', v: fuenteTp(true) }]
      };
    }, function (n) { return 'Si falla el tren en Parla y en ' + n; }, 'falla');

    const pie = $('#falla-fuentes');
    vaciar(pie);
    pie.appendChild(document.createTextNode('Fuentes: horarios del '));
    const a1 = el('a', null, 'Consorcio Regional de Transportes de Madrid (GTFS)');
    a1.href = 'https://datos.crtm.es/';
    pie.appendChild(a1);
    pie.appendChild(document.createTextNode(', martes 27 de octubre de 2026; plazas por vehículo, de '));
    /* Una fuente por vehículo, cada una con su enlace. */
    const PL = T.redundancia.plazas;
    [['Renfe', PL.cercanias], ['AnsaldoBreda (serie 7000)', PL.metro10a], ['Vía Libre (series 8000', PL.metro10b],
      ['y 9000)', PL.metro11], ['Metro Ligero Oeste', PL.ligero], ['Consorcio (autobús)', PL.bus]]
      .forEach(function (x, k, xs) {
        if (!x[1] || !x[1].fuente) return;
        const a = el('a', null, x[0]);
        a.href = x[1].fuente;
        pie.appendChild(a);
        if (k < xs.length - 1) pie.appendChild(document.createTextNode(k === 2 ? ' ' : k === xs.length - 2 ? ' y ' : ', '));
      });
    pie.appendChild(document.createTextNode('; gente que va a Madrid, '));
    const a3 = el('a', null, 'Ministerio de Transportes, estudio básico de movilidad');
    a3.href = T.redundancia.demanda.fuente;
    pie.appendChild(a3);
    pie.appendChild(document.createTextNode(', 16 de octubre de 2024.'));

    const P = T.redundancia.plazas;
    $('#falla-cautela').textContent = 'Cuentan los trenes, metros y autobuses que salen de la ciudad entre las 7 y ' +
      'las 9 y llegan a Madrid capital, divididos entre dos para dar la hora. Un tren cuenta en todas las ciudades ' +
      'en las que para: los de la C-4 que salen de Parla son los mismos que luego paran en Getafe. Plazas por ' +
      'vehículo, sentadas y de pie: ' + ent(P.cercanias.plazas) + ' por tren de Cercanías (un Civia de cinco coches; ' +
      'el horario no dice si un tren va doble, y se cuenta simple), ' + ent(P.metro10a.plazas) + ' por tren de la línea 10 entre Alcorcón y Madrid, ' +
      ent(P.metro10b.plazas) + ' en la de Alcobendas, ' + ent(P.metro11.plazas) + ' en la 11, ' + ent(P.ligero.plazas) +
      ' por Metro Ligero y ' + ent(P.bus.plazas) + ' por autobús. Son las de cada fabricante u operador, que cuentan ' +
      'de cuatro a seis personas de pie por metro cuadrado; la de la línea 11 es la mitad de la de un tren de seis coches, ' +
      'y la del autobús, la de los últimos que ha incorporado el Consorcio. La gente que ' +
      'va a Madrid es la que sale de 7 a 9 en cualquier medio, también en coche, y viene de los teléfonos móviles. ' +
      'Los minutos sin la línea principal salen del mismo cálculo que el mapa de arriba, con los horarios de los ' +
      'autobuses, que no cuentan el tráfico: un día sin esa línea, con su gente en el autobús, se tardaría más.';
  }

  /* ── Los mapas, un día normal y sin la línea principal ───────────── */

  let pidiendo = 0, geo = null;
  function mapas() {
    if (!geo) return;
    const r = geo, res = {};
    [['parla', REF, r[0], r[2]], ['aqui', I.AQUI, r[1], r[3]]].forEach(function (g) {
      ['todo', 'sin'].forEach(function (mo) {
        res[g[0] + mo] = mapa($('#tj-' + g[0] + '-' + mo), g[1], g[2], g[3], mo);
        dato('#tj-dato-' + g[0] + '-' + mo, res[g[0] + mo]);
      });
    });
    frase(res);
  }

  function pintar() {
    const AQUI = I.AQUI, yo = ++pidiendo;
    leyenda();
    document.querySelectorAll('[data-linea]').forEach(function (n) {
      n.textContent = laLinea(n.dataset.linea === 'parla' ? REF : I.AQUI);
    });
    const fi = $('#falla-intro');
    if (fi && principal(REF) && principal(I.AQUI)) {
      fi.textContent = 'Lo de arriba, un día en que falla la línea de tren principal de cada ciudad, la que más ' +
        'plazas lleva hacia Madrid, con todo lo demás funcionando: las otras líneas de Cercanías, el Metro, el ' +
        'Metro Ligero y los autobuses. ' +
        (principal(I.AQUI)[0] === principal(REF)[0]
          ? 'En Parla y en ' + NOMBRE[I.AQUI] + ', ' + laLinea(REF) + ', que en Parla es la única línea de tren.'
          : 'En Parla, ' + laLinea(REF) + ', su única línea de tren; en ' + NOMBRE[I.AQUI] + ', ' + laLinea(I.AQUI) + '.');
    }
    cobertura();
    plazasCifras();
    tabla();
    falla();
    golpe();
    casa();
    /* Los tiempos de cada punto de la ciudad pesan cientos de kilobytes y
       solo los usan los mapas, casi al final: se piden al acercarse a ellos. */
    cerca($('#tj-parla-todo'), function () {
      if (yo !== pidiendo) return;
      Promise.all([I.cargar(REF), I.cargar(AQUI), cargar(REF), cargar(AQUI)]).then(function (r) {
        if (yo !== pidiendo) return;
        geo = r;
        mapas();
      }).catch(function () {
        $('#tj-parla-todo').textContent = 'No se pudo cargar el mapa.';
      });
    });
  }

  /* fn cuando n está a menos de dos pantallas; sin IntersectionObserver
     (la prueba en jsdom), en seguida. */
  function cerca(n, fn) {
    if (!n || !('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect();
      fn();
    }, { rootMargin: '1600px 0px' });
    io.observe(n);
  }

  fijo();
  I.alPintar(pintar);
  pintar();
})();
