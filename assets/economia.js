/* ═══════════════════════════════════════════════════════════════════════
   EL DINERO DE PARLA · el render de economia.html
   Los datos nuevos, en datos/economia.js (los escribe
   herramientas/economia.py); los de siempre del dinero, en
   DATOS.contexto.dinero, los mismos que resume la portada. Aquí solo se
   divide y se dibuja: Parla en azul, la ciudad elegida en gris.
   ═══════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const D = window.DATOS;
  const E = window.ECONOMIA;
  const C = E.ciudades;
  const REF = D.REFERENCIA;
  const NOMBRE = {};
  D.MUNICIPIOS.forEach(function (m) { NOMBRE[m.id] = m.nombre; });
  const IDS = D.MUNICIPIOS.map(function (m) { return m.id; });
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const linea = window.LINEA.dibujar;

  /* ── Formato ──────────────────────────────────────────────────────── */

  function num(n, dec) {
    return n.toLocaleString('es-ES',
      { useGrouping: true, minimumFractionDigits: dec, maximumFractionDigits: dec }).replace('-', '−');
  }  /* Euros por habitante: de 10 € para arriba, sin céntimos, que sobre 780 €
     son ruido; por debajo, con ellos, para que 0,02 € no se lea 0. Los
     recibos (lo que paga un vecino) van siempre con céntimos. */
  function eurHab(v) { return num(v, Math.abs(v) >= 10 || v === 0 ? 0 : 2); }

  function entero(n) { return num(Math.round(n), 0); }
  function euros(n) { return entero(n) + ' €'; }
  function pct(n, dec) { return num(n, dec == null ? 1 : dec) + ' %'; }
  const LETRA = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis',
    'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];
  const N = LETRA[IDS.length] || String(IDS.length);
  /* En los gráficos, «Pozuelo de Alarcón» y «Torrejón de Ardoz» no caben al final de la línea. */
  function corto(id) { return NOMBRE[id].split(' de ')[0]; }

  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  function vaciar(n) { while (n.firstChild) n.removeChild(n.firstChild); }

  /* ── Qué ciudad ───────────────────────────────────────────────────── */

  const RUTAS = document.documentElement.hasAttribute('data-rutas');
  const RAIZ_WEB = new URL('.', document.baseURI).pathname;
  function valida(id) { return !!(id && C[id] && NOMBRE[id] && id !== REF); }
  let AQUI = (function () {
    const fija = document.documentElement.getAttribute('data-ciudad');
    if (valida(fija)) return fija;
    const h = (location.hash || '').replace('#', '');
    if (valida(h)) return h;
    try {
      const g = localStorage.getItem('municipio');
      if (valida(g)) return g;
    } catch (e) { /* sin almacenamiento */ }
    return 'getafe';
  })();

  function enlace() {
    if (!history.replaceState) { location.hash = AQUI; return; }
    history.replaceState(null, '', RUTAS ? RAIZ_WEB + AQUI + '/economia/' : '#' + AQUI);
  }

  /* {N}, {ref}, {aqui} y lo que traiga vars, como en la portada. */
  function texto(t, vars) {
    const v = Object.assign({ aqui: NOMBRE[AQUI], ref: NOMBRE[REF] }, vars || {});
    return (t || '').replace(/\{N\}/g, N)
      .replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; });
  }

  /* Dónde queda Parla entre las once, de la cifra más alta a la más baja.
     Sin decir si es bueno o malo: eso lo dice la nota cuando hace falta. */
  function puesto(v) {
    const pv = v(REF);
    const k = IDS.filter(function (id) { return v(id) > pv; }).length + 1;
    if (k === IDS.length) return 'Parla tiene la cifra más baja de las ' + N + '.';
    if (k === 1) return 'Parla tiene la cifra más alta de las ' + N + '.';
    return 'Parla es la ' + k + '.ª de las ' + N + ', de la cifra más alta a la más baja.';
  }

  /* Un enlace a una fuente: de datos/economia.js o, si no está, de DATOS.fuentes. */
  function fuente(id) {
    const f = E.fuentes[id];
    if (f) return { t: f[0], url: f[1] };
    const g = D.fuentes[id];
    return g ? { t: g.t, url: g.url } : null;
  }
  function pieFuente(ids) {
    const p = el('p', 'ind__fuente');
    ids.forEach(function (id, i) {
      const f = fuente(id);
      if (!f) return;
      p.appendChild(document.createTextNode(i === 0 ? 'Fuente: ' : '. '));
      const a = el('a', null, f.t);
      a.href = f.url; a.target = '_blank'; a.rel = 'noopener';
      p.appendChild(a);
    });
    return p;
  }

  /* ── Las piezas ───────────────────────────────────────────────────── */

  /* Una ficha: título, pie, a veces una frase, las filas con barra (las
     medias de referencia, la ciudad elegida y Parla) y la nota. Es la misma pieza
     que el dinero de la portada. */
  function ficha(cont, f) {
    const art = el('article', 'plata' + (f.saldo ? ' plata--saldo' : ''));
    if (f.id) art.id = f.id;
    const h = el('h3', 'plata__h', f.titulo);
    const sen = f.sentido || (window.SENTIDO && f.id && window.SENTIDO.de(f.id));
    if (sen) h.dataset.sentido = sen;
    art.appendChild(h);
    if (f.pie) art.appendChild(el('p', 'plata__pie', f.pie));
    if (f.titular) {
      const t = el('p', 'plata__titular');
      t.innerHTML = f.titular;
      art.appendChild(t);
    }
    const filas = (f.medias || []).map(function (m) { return { q: m[0], v: m[1], quien: 'otro' }; });
    filas.push({ q: NOMBRE[REF], v: f.v(REF), quien: 'referencia' });
    filas.push({ q: NOMBRE[AQUI], v: f.v(AQUI), quien: 'aqui' });
    /* De mayor a menor; con empate, en el orden de arriba (sort es estable). */
    filas.sort(function (a, b) { return b.v - a.v; });
    const tope = filas.reduce(function (t, x) { return Math.max(t, x.v); }, 0);
    const ul = el('ul', 'mun');
    filas.forEach(function (x) {
      const li = el('li', 'mun__fila');
      li.dataset.quien = x.quien;
      li.appendChild(el('span', 'mun__q', x.q));
      li.appendChild(el('span', 'mun__v', f.fmt(x.v)));
      const b = el('span', 'mun__barra');
      const i = el('i');
      /* Un saldo negativo se queda sin barra: no hay nada que llenar. */
      i.style.width = (tope && x.v > 0 ? x.v / tope * 100 : 0).toFixed(1) + '%';
      b.appendChild(i);
      li.appendChild(b);
      ul.appendChild(li);
    });
    art.appendChild(ul);
    if (f.cartel && window.CARTEL) art.appendChild(botonesFicha(f));
    if (f.nota) art.appendChild(el('p', 'renta__nota', f.nota));
    if (f.fuentes) art.appendChild(pieFuente(f.fuentes));
    cont.appendChild(art);
  }

  /* El botón del cartel A4 (assets/cartel.js), con la ciudad elegida. */
  function cartel(id, titulo, datos) {
    return window.CARTEL.boton({
      id: id, datos: datos,
      ciudad: function () { return AQUI; },
      titulo: function () { return 'Parla y ' + NOMBRE[AQUI] + ' · ' + titulo; }
    });
  }

  /* El cartel y «Compartir esta sección» de una ficha, bajo sus barras. El
     enlace lleva a la ficha: /getafe/inversion/ publicado, economia.html?ir=
     desde la carpeta (la vista previa la escribe herramientas/compartir.mjs). */
  function botonesFicha(f) {
    const caja = el('div', 'seccion__botones');
    caja.id = f.cartel.id + '-botones';
    caja.appendChild(cartel(f.cartel.id, f.titulo, f.cartel.datos));
    if (f.cartel.enlace) {
      caja.appendChild(window.CARTEL.enlace({
        url: function () { return RUTAS ? RAIZ_WEB + AQUI + '/' + f.cartel.id + '/' : 'economia.html?ir=' + f.id + '#' + AQUI; },
        titulo: function () { return f.cartel.enlace(NOMBRE[AQUI]); }
      }));
    }
    return caja;
  }

  function fichas(sel, lista) {
    const cont = $(sel);
    vaciar(cont);
    lista.forEach(function (f) { ficha(cont, f); });
  }

  /* Las series del dinero de siempre, en forma de ficha. */
  function serieDinero(id) {
    return D.contexto.dinero.find(function (s) { return s.id === id; });
  }
  function enEuros(e, redondearMiles) {
    if (e >= 1e6) return num(e / 1e6, 1) + ' millones de euros';
    return entero(redondearMiles === false ? e : Math.round(e / 1000) * 1000) + ' euros';
  }
  /* La cifra de una serie, con los decimales de la ficha y sin la unidad. */
  function cifraDe(s) {
    return function (v) { return s.unidad === '%' ? num(v, s.decimales != null ? s.decimales : 2) : eurHab(v); };
  }
  /* Lo que Parla pondría al año al ritmo de la otra ciudad (la misma cuenta
     de la portada): dif > 0, le falta a Parla; igual, por debajo de un 1 %. */
  function anual(s) {
    const pob = D.BASES.total.valores[REF];
    const dif = (s.valores[AQUI] - s.valores[REF]) * pob;
    return { dif: dif, igual: Math.abs(dif) < s.valores[REF] * pob * 0.01 };
  }
  function fraseAnual(s) {
    const a = anual(s);
    return a.igual
      ? 'Con ' + s.alAnio.con + ' de ' + NOMBRE[AQUI] + ', Parla se quedaría prácticamente igual.'
      : 'Con ' + s.alAnio.con + ' de ' + NOMBRE[AQUI] + ', Parla ' + s.alAnio.verbo + ' ' + enEuros(Math.abs(a.dif)) + ' ' +
        (a.dif > 0 ? 'más' : 'menos') + ' al año.';
  }
  /* La fuente de una serie para el pie del cartel, como la lista del método. */
  function fuenteLinea(id) {
    const f = fuente(id);
    return f.t.replace(' · ', ', ').replace(/\s*\(XLSX\)/, '') + '.';
  }
  /* A Parla le va peor, con la cifra tal como se ve (el mismo redondeo que eurHab). */
  function mostrado(x) { return Math.abs(x) >= 10 || x === 0 ? Math.round(x) : Math.round(x * 100) / 100; }
  function peorQue(v, mejor) {
    if (!mejor) return false;
    const a = mostrado(v(REF)), b = mostrado(v(AQUI));
    return mejor === 'mas' ? a < b : a > b;
  }
  /* Las dos ciudades frente a frente en una cuenta del ayuntamiento por habitante.
     El rojo, en la columna de Parla, solo si el dato tiene sentido marcado
     (mejor: 'mas' o 'menos', el mismo de la ficha) y a Parla le va peor. */
  function datosCuenta(o) {
    return {
      pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · ' + o.seccion,
      antes: o.antes,
      dos: window.CARTEL.frente(NOMBRE, REF, AQUI, function (id) { return eurHab(o.v(id)); }, peorQue(o.v, o.mejor)),
      que: o.que || 'euros por habitante al año',
      sub: o.sub,
      cajas: o.cajas
    };
  }
  function desdeDinero(id) {
    const s = serieDinero(id);
    const cifra = cifraDe(s);
    const huecos = {};
    Object.keys(s.extra || {}).forEach(function (k) {
      huecos[k + 'Aqui'] = cifra(s.extra[k][AQUI]);
      huecos[k + 'Ref'] = cifra(s.extra[k][REF]);
    });
    const medias = [];
    if (s.mediaRegional != null) medias.push([s.refNombre, s.mediaRegional]);
    if (s.mediaSinCapital != null) medias.push(['Sin la capital', s.mediaSinCapital]);
    let titular = null;
    if (s.alAnio) {
      /* Lo de la otra ciudad por habitante, por los vecinos de Parla: lo que
         Parla tendría al año a ese ritmo. La misma cuenta que la portada. */
      const a = anual(s);
      titular = a.igual
        ? 'Con ' + s.alAnio.con + ' de ' + NOMBRE[AQUI] + ', Parla se quedaría prácticamente igual.'
        : 'Con ' + s.alAnio.con + ' de ' + NOMBRE[AQUI] + ', Parla ' + s.alAnio.verbo +
          ' <span class="cifra">' + enEuros(Math.abs(a.dif)) + '</span> ' + (a.dif > 0 ? 'más' : 'menos') + ' al año.';
    } else if (s.saldoEuros) {
      titular = 'Parla debe <span class="cifra">' + enEuros(s.saldoEuros[REF], false) + '</span>. ' +
        NOMBRE[AQUI] + ' debe ' + enEuros(s.saldoEuros[AQUI], false) + '.';
    }
    return {
      id: 'dinero-' + s.id,
      serie: s,
      titulo: s.titulo,
      pie: (s.pieCiudad && s.pieCiudad[AQUI]) || s.pie,
      titular: titular,
      saldo: !!s.saldoEuros,
      medias: medias,
      v: function (m) { return s.valores[m]; },
      fmt: s.unidad === '%'
        ? function (v) { return pct(v, s.decimales != null ? s.decimales : 2); }
        : function (v) { return cifra(v) + ' €'; },
      nota: texto(s.nota, huecos),
      fuentes: [s.fuenteId].concat((s.masFuentes || []).map(function (x) { return x[0]; }),
        s.saldoEuros ? ['deudaMetodo'] : [])
    };
  }

  /* El cartel de una serie de dinero (paro, renta, PIB): Parla y la otra
     ciudad frente a frente, con la cifra de la ficha y el puesto de Parla.
     `o`: clave, seccion (el título de la sección), que (lo que mide) y
     peor(a, b) (si Parla va peor), más el texto del enlace. */
  function cartelSerie(f, o) {
    const s = f.serie;
    f.cartel = { id: o.clave, enlace: o.enlace, datos: function () {
      const cifra = cifraDe(s), signo = s.unidad === '%' ? ' %' : '';
      return {
        pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · ' + o.seccion,
        antes: s.pie,
        dos: [{ quien: NOMBRE[REF], cifra: cifra(s.valores[REF]) + signo, rojo: o.peor(s.valores[REF], s.valores[AQUI]) },
          { quien: NOMBRE[AQUI], cifra: cifra(s.valores[AQUI]) + signo }],
        que: o.que,
        sub: puesto(function (id) { return s.valores[id]; }),
        cajas: [{ q: 'Fuente', v: fuenteLinea(s.fuenteId) }]
      };
    } };
    return f;
  }

  /* Dos cifras grandes, una por ciudad. */
  function pareja(nodo, fmt, v, pie) {
    vaciar(nodo);
    [[REF, 'referencia'], [AQUI, 'aqui']].forEach(function (g) {
      const c = el('div', 'cifra');
      c.dataset.quien = g[1];
      c.appendChild(el('p', 'cifra__quien', NOMBRE[g[0]]));
      c.appendChild(el('p', 'cifra__v', fmt(v(g[0]))));
      c.appendChild(el('p', 'cifra__que', pie(g[0])));
      nodo.appendChild(c);
    });
  }

  /* De cada 100: una barra partida por ciudad y debajo la tabla con las
     cifras de las dos, parte por parte. */
  function reparto(sel, partes, v, fmt) {
    const cont = $(sel);
    vaciar(cont);
    [[REF, 'referencia'], [AQUI, 'aqui']].forEach(function (g) {
      const fila = el('div', 'reparto__fila');
      fila.dataset.quien = g[1];
      fila.appendChild(el('p', 'reparto__quien', NOMBRE[g[0]]));
      const barra = el('div', 'reparto__barra');
      const xs = v(g[0]);
      barra.setAttribute('role', 'img');
      barra.setAttribute('aria-label', NOMBRE[g[0]] + ': ' + partes.map(function (p, i) {
        return p.toLowerCase() + ' ' + fmt(xs[i]);
      }).join(', '));
      xs.forEach(function (x, i) {
        const s = el('i', 'reparto__s reparto__s--' + i);
        s.style.flexGrow = Math.max(0, x);
        s.dataset.i = i;
        barra.appendChild(s);
      });
      fila.appendChild(barra);
      cont.appendChild(fila);
    });
    const t = el('table', 'reparto__tabla');
    const cab = el('tr');
    cab.appendChild(el('th', null, ''));
    cab.appendChild(el('th', 'reparto__th--referencia', corto(REF)));
    cab.appendChild(el('th', null, corto(AQUI)));
    const thead = el('thead');
    thead.appendChild(cab);
    t.appendChild(thead);
    const tb = el('tbody');
    const vr = v(REF), va = v(AQUI);
    partes.forEach(function (p, i) {
      const tr = el('tr');
      const th = el('th');
      th.scope = 'row';
      th.appendChild(el('i', 'reparto__marca reparto__s--' + i));
      th.appendChild(document.createTextNode(p));
      tr.appendChild(th);
      tr.appendChild(el('td', 'reparto__td--referencia', fmt(vr[i])));
      tr.appendChild(el('td', null, fmt(va[i])));
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    cont.appendChild(t);
    tipReparto(cont, partes, vr, va, fmt);
  }

  /* Al pasar el ratón o el dedo por una parte: el recuadro con esa parte en
     las dos ciudades, como el de los gráficos de líneas, y la misma parte
     marcada en las dos barras y en la tabla. */
  function tipReparto(cont, partes, vr, va, fmt) {
    const tip = el('div', 'graf__tip reparto__tip');
    tip.hidden = true;
    tip.setAttribute('aria-hidden', 'true');
    cont.appendChild(tip);
    const filas = cont.querySelectorAll('.reparto__tabla tbody tr');
    let actual = -1;
    function marcar(i) {
      cont.querySelectorAll('.reparto__s').forEach(function (s) {
        s.classList.toggle('reparto__s--foco', Number(s.dataset.i) === i);
      });
      filas.forEach(function (f, k) { f.classList.toggle('reparto__foco', k === i); });
    }
    function mostrar(seg) {
      const i = Number(seg.dataset.i);
      if (i !== actual) {
        actual = i;
        vaciar(tip);
        tip.appendChild(el('p', 'graf__tip-h', partes[i]));
        [[REF, 'referencia', vr], [AQUI, 'aqui', va]].forEach(function (g) {
          const p = el('p', 'graf__tip-f graf__tip-f--' + g[1]);
          p.appendChild(el('i', 'graf__tip-c'));
          p.appendChild(el('span', null, corto(g[0])));
          p.appendChild(el('b', null, fmt(g[2][i])));
          tip.appendChild(p);
        });
        marcar(i);
      }
      tip.hidden = false;
      /* Encima de la parte, centrado y sin salirse de la caja. */
      const rc = cont.getBoundingClientRect(), rs = seg.getBoundingClientRect();
      const ancho = tip.offsetWidth;
      const izq = Math.max(0, Math.min(rc.width - ancho, rs.left - rc.left + rs.width / 2 - ancho / 2));
      tip.style.left = izq + 'px';
      tip.style.top = (rs.top - rc.top - 8) + 'px';
    }
    function ocultar() {
      actual = -1;
      tip.hidden = true;
      marcar(-1);
    }
    cont.querySelectorAll('.reparto__s').forEach(function (seg) {
      seg.addEventListener('pointerenter', function () { mostrar(seg); });
      seg.addEventListener('pointerdown', function () { mostrar(seg); });
    });
    cont.querySelectorAll('.reparto__barra').forEach(function (b) {
      b.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') ocultar(); });
    });
    cont.ocultarTip = ocultar;
  }
  /* En el móvil, tocar fuera de las barras cierra el recuadro. */
  document.addEventListener('pointerdown', function (e) {
    if (e.target.closest('.reparto__barra')) return;
    document.querySelectorAll('.reparto').forEach(function (c) { if (c.ocultarTip) c.ocultarTip(); });
  });

  function anios(par) {
    const o = [];
    for (let a = par[0]; a <= par[1]; a++) o.push(String(a));
    return o;
  }
  function marcas(paso) {
    return function (n, e) {
      const o = [];
      const p = e ? paso * 2 : paso;
      for (let i = 0; i < n; i += p) o.push(i);
      /* El último año siempre, pero sin pisar al anterior: «20232024». */
      if (o[o.length - 1] !== n - 1) {
        if (n - 1 - o[o.length - 1] < p) o.pop();
        o.push(n - 1);
      }
      return o;
    };
  }
  const ultimo = function (xs) { return xs[xs.length - 1]; };

  /* ── La frase de arriba ───────────────────────────────────────────── */

  function golpe() {
    const p = C[REF].trabajo, a = C[AQUI].trabajo;
    const n = $('#golpe');
    vaciar(n);
    n.appendChild(document.createTextNode('Por cada 100 vecinos de Parla que trabajan hay '));
    n.appendChild(el('b', 'parla', num(ultimo(p.puestos), 1) + ' puestos de trabajo'));
    /* Y entre paréntesis, la tasa en palabras: «uno por cada tres» (assets/palabras.js). */
    const pal = function (v) {
      const t = window.PALABRAS && window.PALABRAS.unoPorCada(v, 100, 'm', 'vecino');
      return t ? ' (' + t + ')' : '';
    };
    n.appendChild(document.createTextNode(' en Parla' + pal(ultimo(p.puestos)) + '. En '));
    /* La otra ciudad, también en negrita (en tinta: el color es de Parla). */
    n.appendChild(el('b', 'otra', NOMBRE[AQUI] + ', ' + num(ultimo(a.puestos), 1) + pal(ultimo(a.puestos))));
    n.appendChild(document.createTextNode('.'));
  }

  /* ── Dónde se trabaja ─────────────────────────────────────────────── */

  function trabajo() {
    const t = function (id) { return C[id].trabajo; };
    pareja($('#trabajo-cifras'), function (v) { return num(v, 1); },
      function (id) { return ultimo(t(id).puestos); },
      function (id) {
        return 'puestos de trabajo en la ciudad por cada 100 vecinos que trabajan: ' +
          entero(t(id).enCentro) + ' puestos y ' + entero(t(id).residentes) + ' vecinos afiliados, a finales de 2025';
      });
    const bot = $('#trabajo-botones');
    vaciar(bot);
    /* «3 de cada 10»: los puestos por cada 100 vecinos que trabajan, dichos
       como se dicen. Con «1 de cada N», de 67 a 89 salía «1 de cada 1». */
    function deCada(v) { return v >= 100 ? 'todos' : Math.round(v / 10) + ' de cada 10'; }
    function paraQuien(v) {
      return v >= 100 ? 'para todos y sobra' : v >= 95 ? 'para casi todos' : 'para ' + deCada(v);
    }
    if (window.CARTEL) {
      bot.appendChild(cartel('trabajo', 'Dónde se trabaja', function () {
        const pu = function (id) { return ultimo(t(id).puestos); };
        const caja = function (id) {
          return { q: NOMBRE[id], v: entero(t(id).enCentro) + ' puestos para ' + entero(t(id).residentes) + ' vecinos afiliados', ref: id === REF };
        };
        /* «Para 6 de cada 10 vecinos que trabajan»: lo que decía el cartel de una sola cifra. */
        const paraTodos = function (v) { return paraQuien(v) + (v >= 95 ? '' : ' vecinos que trabajan'); };
        return {
          pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · Dónde se trabaja',
          antes: 'Por cada 100 vecinos que trabajan',
          dos: window.CARTEL.frente(NOMBRE, REF, AQUI, function (id) { return num(pu(id), 1); },
            num(pu(REF), 1) !== num(pu(AQUI), 1) && pu(REF) < pu(AQUI)),
          que: 'puestos de trabajo en la ciudad',
          sub: 'Parla tiene trabajo ' + paraTodos(pu(REF)) + '; ' + NOMBRE[AQUI] + ', ' + paraTodos(pu(AQUI)) + '.',
          cajas: [caja(REF), caja(AQUI), { q: 'Fuente', v: 'Afiliados a la Seguridad Social por centro de trabajo y por residencia, a finales de 2025. Comunidad de Madrid.' }]
        };
      }));
      bot.appendChild(window.CARTEL.enlace({
        url: function () { return RUTAS ? RAIZ_WEB + AQUI + '/trabajo/' : 'economia.html?ir=trabajo#' + AQUI; },
        titulo: function () { return 'Dónde se trabaja en Parla y en ' + NOMBRE[AQUI]; }
      }));
    }
    const pp = t(REF).puestos, pa = t(AQUI).puestos;
    linea($('#trabajo-graf'), {
      etiquetas: anios(E.anios.puestos),
      series: [
        { nombre: NOMBRE[AQUI], corto: corto(AQUI), quien: 'aqui', v: pa },
        { nombre: 'Parla', quien: 'referencia', v: pp }
      ],
      paso: function (mx) { return mx > 150 ? 50 : 25; },
      fmtEje: function (v) { return entero(v); },
      fmtValor: function (v) { return num(v, 1); },
      marcasX: marcas(2),
      descripcion: 'Puestos de trabajo por cada 100 vecinos que trabajan, de 2013 a 2025. Parla: de ' +
        num(pp[0], 1) + ' a ' + num(ultimo(pp), 1) + '. ' + NOMBRE[AQUI] + ': de ' + num(pa[0], 1) +
        ' a ' + num(ultimo(pa), 1) + '.',
      leyenda: 'Afiliaciones con centro de trabajo en la ciudad a 31 de diciembre por cada 100 vecinos ' +
        'afiliados a 1 de enero siguiente. Con 100, la ciudad tendría un puesto por cada vecino que trabaja.'
    });
    fichas('#trabajo-fichas', [
      { id: 'mismo-municipio', titulo: 'Quien trabaja en su propia ciudad',
        pie: 'De cada 100 vecinos ocupados, los que trabajan dentro del municipio, 2023',
        v: function (id) { return t(id).mismoMun; }, fmt: function (v) { return pct(v); },
        nota: 'En Parla, ' + entero(t(REF).ocupados) + ' vecinos tenían trabajo y ' +
          entero(t(REF).enSuCiudad) + ' lo tenían en Parla. ' +
          puesto(function (id) { return t(id).mismoMun; }),
        fuentes: ['censoTrabajo'] },
      parcial()
    ]);
  }

  /* A tiempo parcial: de los vecinos afiliados con tipo de jornada, los que
     trabajan a tiempo parcial. Cuenta nuestra con los datos de la Comunidad. */
  function parcial() {
    const P = E.pobreza.parcial, pa = function (id) { return C[id].pobreza.parcial; };
    const com = P.comunidad, desde = P.anios[0], hasta = P.anios[1];
    const pp = pa(REF).pct;
    const siempre = pp.every(function (v, i) { return IDS.every(function (id) { return pa(id).pct[i] <= v; }); });
    return { id: 'parcial', titulo: 'Quien trabaja a tiempo parcial',
      pie: 'De cada 100 vecinos afiliados a la Seguridad Social con tipo de jornada, los que trabajan a tiempo parcial, 1 de enero de ' + hasta,
      medias: [['Comunidad de Madrid', ultimo(com.pct)]],
      v: function (id) { return ultimo(pa(id).pct); }, fmt: function (v) { return pct(v); },
      nota: (siempre ? 'Parla tiene la cifra más alta de las ' + N + ' todos los años desde ' + desde + '. '
        : puesto(function (id) { return ultimo(pa(id).pct); }) + ' ') +
        'En ' + desde + ', ' + num(pp[0], 1) + ' de cada 100 en Parla, ' + num(pa(AQUI).pct[0], 1) + ' en ' + NOMBRE[AQUI] +
        ' y ' + num(com.pct[0], 1) + ' en la Comunidad. En Parla son ' + entero(pa(REF).n) + ' vecinos de ' +
        entero(pa(REF).conJornada) + '. La cuenta es nuestra: los que trabajan a tiempo parcial entre los que tienen jornada ' +
        'completa, parcial o de fijo discontinuo. Se quedan fuera los afiliados sin jornada, sobre todo autónomos.',
      fuentes: ['pobJornada'] };
  }

  /* En qué trabajan los vecinos: los nueve grandes grupos de ocupación del
     INE, juntados en cinco para que la barra se lea. */
  const OCUPACION = [
    ['Dirección y profesiones con carrera', [0, 1]],
    ['Técnicos de apoyo y oficina', [2, 3]],
    ['Hostelería, comercio, cuidados y seguridad', [4]],
    ['Oficios de obra, taller y fábrica, y conductores', [5, 6, 7]],
    ['Limpieza, peones y reparto', [8]]
  ];
  function ocupacion() {
    const o = function (id) {
      const p = C[id].ocupacion.pct;
      return OCUPACION.map(function (g) { return g[1].reduce(function (s, i) { return s + p[i]; }, 0); });
    };
    reparto('#ocupacion-reparto', OCUPACION.map(function (g) { return g[0]; }), o, function (v) { return pct(v); });
    /* Dónde queda Parla en las dos puntas, si está en una de ellas. */
    const extremo = function (i) {
      const vs = IDS.map(function (id) { return o(id)[i]; }), v = o(REF)[i];
      return v === Math.max.apply(null, vs) ? 'más' : v === Math.min.apply(null, vs) ? 'menos' : null;
    };
    const dichos = [0, 4].filter(extremo).map(function (i, k) {
      return 'la que ' + extremo(i) + (k ? '' : ' vecinos tiene') + ' en ' + OCUPACION[i][0].toLowerCase();
    });
    const r = C[REF].ocupacion;
    $('#ocupacion-nota').textContent =
      (dichos.length ? 'De las ' + N + ', Parla es ' + dichos.join(' y ') + '. ' : '') +
      'A ' + entero(r.sinOcupacion) + ' de los ' + entero(r.n) +
      ' vecinos de Parla con trabajo no les consta la ocupación.';
  }

  /* ── Quien no encuentra trabajo ───────────────────────────────────── */

  function paro() {
    const t = function (id) { return C[id].trabajo; };
    const pp = t(REF).paro, pa = t(AQUI).paro;
    linea($('#paro-graf'), {
      etiquetas: anios(E.anios.paro),
      series: [
        { nombre: NOMBRE[AQUI], corto: corto(AQUI), quien: 'aqui', v: pa },
        { nombre: 'Parla', quien: 'referencia', v: pp }
      ],
      paso: function () { return 5; },
      fmtEje: function (v) { return entero(v); },
      fmtValor: function (v) { return num(v, 1); },
      marcasX: marcas(2),
      descripcion: 'Parados registrados por cada 100 habitantes de 16 a 64 años, de 2015 a 2025. Parla: de ' +
        num(pp[0], 1) + ' a ' + num(ultimo(pp), 1) + '. ' + NOMBRE[AQUI] + ': de ' + num(pa[0], 1) +
        ' a ' + num(ultimo(pa), 1) + '.',
      leyenda: 'Parados registrados, media del año, por cada 100 habitantes de 16 a 64 años. Sin dato en 2020. ' +
        'Último mes publicado, ' + mes(t(REF).ultimoMes.mes) + ': ' + entero(t(REF).ultimoMes.n) + ' parados en Parla y ' +
        entero(t(AQUI).ultimoMes.n) + ' en ' + NOMBRE[AQUI] + '.'
    });
    fichas('#paro-fichas', [
      cartelSerie(desdeDinero('paro'), { clave: 'paro', seccion: 'Quien no encuentra trabajo',
        peor: function (a, b) { return a > b; },
        enlace: function (n) { return 'El paro en Parla y en ' + n; } }),
      { id: 'paro-registrado', titulo: 'Apuntados al paro', sentido: 'menos',
        pie: 'Parados registrados por cada 100 habitantes de 16 a 64 años, media de 2025',
        v: function (id) { return ultimo(t(id).paro); }, fmt: function (v) { return num(v, 2); },
        nota: (siempreArriba() ? 'Parla tiene la cifra más alta de las ' + N + ' todos los años desde 2015 en los que hay dato. ' :
          puesto(function (id) { return ultimo(t(id).paro); }) + ' ') +
          'En 2025 había de media ' + entero(t(REF).parados) + ' parados en Parla; el ' +
          num(t(REF).pctMujeres, 0) + ' % eran mujeres. Por cada 100 mujeres de 16 a 64 años, ' +
          num(t(REF).paroMujer, 2) + ' paradas en Parla y ' + num(t(AQUI).paroMujer, 2) + ' en ' + NOMBRE[AQUI] +
          '. Por cada 100 vecinos de 16 a 24 años, ' + num(t(REF).paroJoven, 2) + ' parados menores de 25 en Parla y ' +
          num(t(AQUI).paroJoven, 2) + ' en ' + NOMBRE[AQUI] + '; los jóvenes se apuntan poco, así que esta cifra se queda corta en todas.',
        fuentes: ['sepeParo', 'censoEdad'] },
      { id: 'indefinidos', titulo: 'Los contratos indefinidos', sentido: 'mas',
        pie: 'De cada 100 contratos firmados en 2025, los indefinidos y las conversiones a indefinido',
        v: function (id) { return t(id).indefinidos; }, fmt: function (v) { return pct(v); },
        nota: (IDS.every(function (id) { return t(id).indefinidos <= t(REF).indefinidos; })
          ? 'Aquí Parla sale mejor: tiene la cifra más alta de las ' + N + '.'
          : puesto(function (id) { return t(id).indefinidos; })) +
          ' Se firmaron ' + entero(t(REF).contratos) + ' contratos en Parla y ' + entero(t(AQUI).contratos) +
          ' en ' + NOMBRE[AQUI] + '. Cuentan los fijos discontinuos como indefinidos.',
        fuentes: ['sepeContratos'] }
    ]);
  }
  /* Si Parla tiene el paro registrado más alto todos los años con dato. */
  function siempreArriba() {
    return C[REF].trabajo.paro.every(function (v, i) {
      return v == null || IDS.every(function (id) { return C[id].trabajo.paro[i] == null || C[id].trabajo.paro[i] <= v; });
    });
  }
  /* Qué ciudades acaban 2024 con el remanente en negativo. */
  function enNegativo() {
    const neg = IDS.filter(function (id) { return C[id].cuentas.remanenteAjustado < 0; });
    if (neg.length === 1 && neg[0] === REF) return 'Parla es la única de las ' + N + ' en negativo.';
    if (!neg.length) return 'Ninguna de las ' + N + ' está en negativo.';
    return 'Están en negativo ' + neg.map(function (id) { return NOMBRE[id]; }).join(', ') + '.';
  }
  function mes(p) {
    const M = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
      'septiembre', 'octubre', 'noviembre', 'diciembre'];
    return M[Number(p.slice(5)) - 1] + ' de ' + p.slice(0, 4);
  }

  /* ── Lo que entra en casa ─────────────────────────────────────────── */

  function renta() {
    const r = function (id) { return C[id].renta; };
    const pp = r(REF).persona, pa = r(AQUI).persona;
    linea($('#renta-graf'), {
      etiquetas: anios(E.anios.renta),
      series: [
        { nombre: NOMBRE[AQUI], corto: corto(AQUI), quien: 'aqui', v: pa },
        { nombre: 'Parla', quien: 'referencia', v: pp }
      ],
      paso: function (mx) { return mx > 20000 ? 10000 : 5000; },
      fmtEje: function (v) { return v ? num(v / 1000, 0) + ' mil' : '0'; },
      fmtValor: function (v) { return euros(v); },
      marcasX: marcas(1),
      descripcion: 'Renta neta media por persona de 2015 a 2024. Parla: de ' + euros(pp[0]) + ' a ' +
        euros(ultimo(pp)) + '. ' + NOMBRE[AQUI] + ': de ' + euros(pa[0]) + ' a ' + euros(ultimo(pa)) + '.',
      leyenda: 'Euros al año por persona, después de impuestos y cotizaciones. En 2015 la de Parla era el ' +
        num(pp[0] / pa[0] * 100, 0) + ' % de la de ' + NOMBRE[AQUI] + '; en 2024, ' +
        (num(pp[0] / pa[0] * 100, 0) === num(ultimo(pp) / ultimo(pa) * 100, 0) ? 'también el ' : 'el ') +
        num(ultimo(pp) / ultimo(pa) * 100, 0) + ' %.'
    });
    const P = E.pobreza, po = function (id) { return C[id].pobreza; };
    const fRenta = desdeDinero('renta');
    fRenta.medias = [['Comunidad de Madrid', P.comunidad.rentaBruta]];
    fRenta.nota = puesto(fRenta.v) + ' La de Parla es el ' + num(fRenta.v(REF) / P.comunidad.rentaBruta * 100, 1) +
      ' % de la de la Comunidad de Madrid, y la de ' + NOMBRE[AQUI] + ', el ' + num(fRenta.v(AQUI) / P.comunidad.rentaBruta * 100, 1) + ' %.';
    fRenta.fuentes = ['rentaAdrh', 'pobRentaCcaa'];
    fichas('#renta-fichas', [
      cartelSerie(fRenta, { clave: 'renta', seccion: 'Lo que entra en casa', que: 'euros por persona',
        peor: function (a, b) { return a < b; },
        enlace: function (n) { return 'Lo que gana quien vive en Parla y en ' + n; } }),
      { id: 'renta-hogar', titulo: 'Lo que entra en un hogar', sentido: 'mas',
        pie: 'Renta neta media por hogar, 2024',
        v: function (id) { return r(id).hogar; }, fmt: euros,
        nota: puesto(function (id) { return r(id).hogar; }),
        fuentes: ['adrh'] },
      { id: 'irpf', titulo: 'Lo que se declara a Hacienda', sentido: 'mas',
        pie: 'Renta bruta media por declaración del IRPF, 2024',
        v: function (id) { return r(id).irpf.bruta; }, fmt: euros,
        nota: 'Después de impuestos, ' + euros(r(REF).irpf.disponible) + ' por declaración en Parla y ' +
          euros(r(AQUI).irpf.disponible) + ' en ' + NOMBRE[AQUI] + '. ' + puesto(function (id) { return r(id).irpf.bruta; }) +
          ' Lo que deja de media el trabajo o la pensión, después de gastos y reducciones: ' + euros(r(REF).irpf.trabajo) +
          ' por declaración en Parla, ' + euros(r(AQUI).irpf.trabajo) + ' en ' + NOMBRE[AQUI] + ' y ' +
          euros(P.irpf.trabajoNeto) + ' en la Comunidad de Madrid.',
        fuentes: ['irpf', 'pobIrpfCcaa'] },
      { id: 'gini', titulo: 'Cómo se reparte dentro', sentido: 'menos',
        medias: [['Comunidad de Madrid', P.comunidad.gini]],
        pie: 'Cuánto se parecen los ingresos dentro de la ciudad (índice de Gini de la renta por unidad de consumo), 2024',
        v: function (id) { return r(id).gini; }, fmt: function (v) { return num(v, 1); },
        nota: 'De 0, si todos los vecinos ingresaran lo mismo, a 100, si uno se lo llevara todo: cuanto más bajo, ' +
          'más parecidos son los ingresos dentro de la ciudad, sean altos o bajos. ' +
          puesto(function (id) { return r(id).gini; }) + ' Ordenados los vecinos por ingresos, quien está en el puesto 80 ' +
          'de cada 100 ingresa ' + num(r(REF).p80p20, 1) + ' veces lo que quien está en el puesto 20 en Parla, y ' +
          num(r(AQUI).p80p20, 1) + ' veces en ' + NOMBRE[AQUI] + '; en la Comunidad, ' + num(P.comunidad.p80p20, 1) + '.',
        fuentes: ['adrhGini', 'pobGiniCcaa'] }
    ]);
    reparto('#renta-reparto', ['Salario', 'Pensiones', 'Prestaciones por desempleo', 'Otras prestaciones', 'Otros ingresos'],
      function (id) { return r(id).fuentes; }, function (v) { return pct(v); });
  }

  /* ── Quien vive en riesgo de pobreza ──────────────────────────────────
     INE, Atlas de renta 2024 (herramientas/economia/pobreza.py). El umbral
     es el mismo para las once: el 60 % (o el 40 %) de la mediana de España.
     El 60 % y el 40 % van con el mismo peso, cada uno con su cartel. */

  function pobreza() {
    const P = E.pobreza, po = function (id) { return C[id].pobreza; };
    const com = P.comunidad, esp = P.espana;
    const umbral60 = euros(esp.mediana * 0.6), umbral40 = euros(esp.mediana * 0.4);
    const med = function (id) { return po(id).mediana; };
    const debajoEsp = IDS.filter(function (id) { return med(id) < esp.mediana; });
    const mediana = (debajoEsp.length === 1 && debajoEsp[0] === REF
      ? 'La de Parla, ' + euros(med(REF)) + ', es la única de las ' + N + ' por debajo de la de España; '
      : 'La de Parla es de ' + euros(med(REF)) + '; ') +
      'la de ' + NOMBRE[AQUI] + ', ' + euros(med(AQUI)) + ', y la de la Comunidad, ' + euros(com.mediana) + '.';
    $('#pobreza-intro').textContent = 'Se mide con la renta mediana de España, la del vecino que queda en medio si se ordena ' +
      'a todos por sus ingresos: ' + euros(esp.mediana) + ' al año en ' + P.anio + '. ' + mediana + ' Los ingresos de cada hogar ' +
      'se reparten según cuántos viven en él: el primer adulto cuenta 1, cada persona de 14 años o más, 0,5 y cada menor ' +
      'de 14 años, 0,3 (ingresos por unidad de consumo). Está en pobreza severa quien vive con menos del 40 % de esa ' +
      'mediana, ' + umbral40 + ' al año por unidad de consumo, y en riesgo de pobreza quien vive con menos del 60 %, ' +
      umbral60 + '. El umbral es el mismo para las ' + N + ', la Comunidad y España.';

    /* Las dos medidas, con el mismo peso: misma ficha, mismas filas, cartel cada una. */
    function medida(o) {
      const v = function (id) { return po(id)[o.k]; };
      const fmt = function (x) { return num(x, 1); };
      const f = {
        id: o.id, titulo: o.titulo, sentido: 'menos', pie: o.pie,
        medias: [['Comunidad de Madrid', com[o.k]], ['España', esp[o.k]]],
        v: v, fmt: function (x) { return pct(x, 1); },
        nota: puesto(v) + ' La de Parla es ' + num(v(REF) / com[o.k], 1) + ' veces la de la Comunidad de Madrid.' +
          (o.mas ? ' ' + o.mas : ''),
        fuentes: o.fuentes
      };
      f.cartel = { id: o.clave, enlace: o.enlace, datos: function () {
        return {
          pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · ' + o.seccion,
          antes: o.antes,
          dos: window.CARTEL.frente(NOMBRE, REF, AQUI, function (id) { return fmt(v(id)); },
            fmt(v(REF)) !== fmt(v(AQUI)) && v(REF) > v(AQUI)),
          que: 'de cada 100 vecinos',
          sub: puesto(v),
          cajas: [{ q: 'Comunidad de Madrid', v: fmt(com[o.k]) + ' de cada 100' }, { q: 'España', v: fmt(esp[o.k]) + ' de cada 100' },
            { q: 'Fuente', v: 'INE, Atlas de Distribución de Renta de los Hogares, ' + P.anio + '.' }]
        };
      } };
      return f;
    }
    const fijo = function (id) { return num(po(id).menos7500, 1); };
    fichas('#pobreza-fichas', [
      medida({ id: 'pobreza-severa', k: 'bajo40', clave: 'severa', titulo: 'Pobreza severa (bajo el 40 % de la mediana)',
        pie: 'De cada 100 vecinos, los que viven con menos de ' + umbral40 + ' al año por unidad de consumo, ' + P.anio,
        seccion: 'Pobreza severa', antes: 'De cada 100 vecinos, con ingresos por debajo del 40 % de la mediana de España',
        mas: 'Con un umbral fijo, que no depende de la mediana, menos de 7.500 € al año por unidad de consumo (625 € al mes ' +
          'para una persona sola): ' + fijo(REF) + ' de cada 100 en Parla, ' + fijo(AQUI) + ' en ' + NOMBRE[AQUI] + ' y ' +
          num(com.menos7500, 1) + ' en la Comunidad.',
        fuentes: ['pobUmbralesMun', 'pobUmbrales', 'pobFijo'],
        enlace: function (n) { return 'La pobreza severa en Parla y en ' + n; } }),
      medida({ id: 'dinero-pobreza', k: 'bajo60', clave: 'pobreza', titulo: 'Riesgo de pobreza (bajo el 60 % de la mediana)',
        pie: 'De cada 100 vecinos, los que viven con menos de ' + umbral60 + ' al año por unidad de consumo, ' + P.anio,
        seccion: 'Riesgo de pobreza', antes: 'De cada 100 vecinos, con ingresos por debajo del 60 % de la mediana de España',
        fuentes: ['pobUmbralesMun', 'pobUmbrales', 'pobRentaCcaa'],
        enlace: function (n) { return 'El riesgo de pobreza en Parla y en ' + n; } })
    ]);

    /* Por edad: una sola pieza, como la espera de sanidad.html. Parla y la
       ciudad elegida en dos columnas, una fila por grupo (bajo el 60 %, y el
       40 % debajo), y la Comunidad en la línea de cada grupo. */
    const EDADES = [['menores', 'Menores de 18 años', 'Menores de 18'], ['adultos', 'De 18 a 64 años', 'De 18 a 64'],
      ['mayores', '65 años o más', '65 o más']];
    const ed = function (id, k, i) { return po(id).edad[k][i]; };
    const cif = $('#pobreza-edad-cifras');
    vaciar(cif);
    [[REF, 'referencia'], [AQUI, 'aqui']].forEach(function (g) {
      const d = el('div', 'tp-cifra espera-tres__cab');
      d.dataset.quien = g[1];
      d.appendChild(el('p', 'tp-cifra__quien', NOMBRE[g[0]]));
      cif.appendChild(d);
    });
    EDADES.forEach(function (e) {
      const q = el('h3', 'espera-tres__q', e[1]);
      q.id = 'pobreza-' + e[0];
      cif.appendChild(q);
      [[REF, 'referencia'], [AQUI, 'aqui']].forEach(function (g) {
        const d = el('div', 'tp-cifra espera-tres__v');
        d.dataset.quien = g[1];
        const v = el('p', 'espera-tres__ahora');
        v.appendChild(el('span', 'tp-cifra__v', num(ed(g[0], e[0], 0), 1)));
        v.appendChild(el('span', 'tp-cifra__que', 'de cada 100'));
        d.appendChild(v);
        d.appendChild(el('p', 'tp-cifra__que', 'bajo el 40 %: ' + num(ed(g[0], e[0], 1), 1)));
        cif.appendChild(d);
      });
      cif.appendChild(el('p', 'pobreza-edad__com', 'Comunidad de Madrid: ' + num(com.edad[e[0]][0], 1) +
        ' de cada 100; bajo el 40 %, ' + num(com.edad[e[0]][1], 1) + '.'));
    });
    const primera = EDADES.filter(function (e) {
      return IDS.every(function (id) { return ed(id, e[0], 0) <= ed(REF, e[0], 0); });
    });
    const fraseEdad = primera.length === EDADES.length
      ? 'Parla tiene la cifra más alta de las ' + N + ' en los tres grupos.'
      : EDADES.map(function (e) { return e[1] + ': ' + puesto(function (id) { return ed(id, e[0], 0); }).toLowerCase(); }).join(' ');
    $('#pobreza-edad-txt').textContent = 'De cada 100 vecinos de cada edad, los que viven en riesgo de pobreza (bajo el 60 %) ' +
      'y, debajo, en pobreza severa (bajo el 40 %).';
    $('#pobreza-edad-pos').textContent = fraseEdad + ' En Parla, ' + num(ed(REF, 'menores', 0), 1) +
      ' de cada 100 menores de 18 años viven en riesgo de pobreza; en ' + NOMBRE[AQUI] + ', ' + num(ed(AQUI, 'menores', 0), 1) +
      ', y en la Comunidad, ' + num(com.edad.menores[0], 1) + '.';
    const fe = fuente('pobEdad');
    const pieE = $('#pobreza-edad-pie');
    vaciar(pieE);
    pieE.appendChild(document.createTextNode('Fuente: '));
    const ae = el('a', null, fe.t.replace(' · ', ', '));
    ae.href = fe.url;
    pieE.appendChild(ae);
    pieE.appendChild(document.createTextNode('.'));
    const bot = $('#edad-botones');
    vaciar(bot);
    if (window.CARTEL) {
      bot.appendChild(cartel('edad', 'La pobreza por edad', function () {
        return {
          pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · La pobreza por edad',
          antes: 'De cada 100 vecinos de cada edad, en riesgo de pobreza (bajo el 60 % de la mediana)',
          filas: {
            quien: [NOMBRE[REF], NOMBRE[AQUI]],
            filas: EDADES.map(function (e) {
              const a = num(ed(REF, e[0], 0), 1), b = num(ed(AQUI, e[0], 0), 1);
              return { q: e[2], v: [a, b], rojo: a !== b && ed(REF, e[0], 0) > ed(AQUI, e[0], 0) };
            })
          },
          sub: fraseEdad,
          cajas: [{ q: 'Comunidad de Madrid', v: EDADES.map(function (e) { return e[2] + ', ' + num(com.edad[e[0]][0], 1); }).join(' · ') },
            { q: 'Fuente', v: 'INE, Atlas de Distribución de Renta de los Hogares, ' + P.anio + '.' }]
        };
      }));
      bot.appendChild(window.CARTEL.enlace({
        url: function () { return RUTAS ? RAIZ_WEB + AQUI + '/edad/' : 'economia.html?ir=pobreza-edad#' + AQUI; },
        titulo: function () { return 'La pobreza por edad en Parla y en ' + NOMBRE[AQUI]; }
      }));
    }

    /* El Ingreso Mínimo Vital, frente a la pobreza severa: hogares que lo
       cobran por cada 100 vecinos bajo el 40 %. Cuenta nuestra, explicada. */
    const imvPor = function (id) { return po(id).imv.por10000; };
    const rel = function (id) { return imvPor(id) / po(id).bajo40; };
    const relCom = P.imv.por10000 / com.bajo40;
    fichas('#pobreza-mas', [
      { id: 'pobreza-imv', titulo: 'El Ingreso Mínimo Vital, frente a la pobreza severa',
        pie: 'Hogares que cobran el Ingreso Mínimo Vital por cada 100 vecinos en pobreza severa (cuenta nuestra)',
        medias: [['Comunidad de Madrid', relCom]],
        v: rel, fmt: function (x) { return num(x, 1); },
        nota: 'La cuenta es nuestra: los hogares con el ingreso por cada 10.000 habitantes, entre los vecinos en pobreza severa ' +
          'por cada 100. En Parla, ' + num(imvPor(REF), 1) + ' hogares por cada 10.000 habitantes y ' + num(po(REF).bajo40, 1) +
          ' de cada 100 vecinos bajo el 40 %: ' + num(rel(REF), 1) + '. En ' + NOMBRE[AQUI] + ', ' + num(imvPor(AQUI), 1) + ' y ' +
          num(po(AQUI).bajo40, 1) + ': ' + num(rel(AQUI), 1) + '. Mezcla hogares (los que cobraban el ingreso en junio de 2025, ' +
          'dato de prensa: elDiario.es lo pidió a la Seguridad Social por transparencia, porque solo se publica por provincia) ' +
          'y personas (el atlas de renta de ' + P.anio + '), y en un hogar cabe más de un vecino pobre: sirve para comparar ' +
          'unas ciudades con otras, y no es un porcentaje de cobertura. ' + puesto(rel) + ' La cifra de la Comunidad sale de ' +
          'sumar los hogares y los habitantes de sus ' + entero(P.imv.municipios) + ' municipios en la tabla. ' +
          'En España, sin País Vasco ni Navarra, lo cobran ' + Math.round(P.airef.cobertura) + ' de cada 100 hogares con derecho: ' +
          'en diciembre de ' + P.airef.anio + ' lo recibían ' + entero(P.airef.cobran) + ' de los ' + entero(P.airef.potenciales) +
          ' que podían recibirlo ese año. El ' + P.airef.noLoPiden + ' % de los hogares con derecho no lo pide. Es una ' +
          'estimación de la AIReF, la Autoridad Independiente de Responsabilidad Fiscal, que no la da por municipio.',
        fuentes: ['pobImv', 'pobUmbralesMun', 'pobAiref'] }
    ]);
    $('#pobreza-cautela').textContent = 'El atlas cuenta los ingresos que constan en Hacienda y en la Seguridad Social; ' +
      'lo que se cobra sin declarar se queda fuera, y tampoco cuenta como ingreso el alquiler que se ahorra quien vive en ' +
      'casa propia. La Encuesta de Condiciones de Vida del INE da otra tasa de riesgo de pobreza para la Comunidad, con otro ' +
      'método, y no baja a municipios: sus cifras no se mezclan con estas. ' +
      'Hasta la edición de 2023 el umbral era la mediana de otro conjunto (el territorio fiscal común), así que las cifras de ' +
      'años anteriores no se comparan con estas.';
  }

  /* ── Los barrios vulnerables ─────────────────────────────────────────
     Catálogo de Barrios Vulnerables 2021 (Ministerio de Vivienda y UPM). */

  function vulnerables() {
    const P = E.pobreza, b = function (id) { return C[id].pobreza.barrios; };
    const u = function (id) { return ultimo(b(id).pct); };
    const fmt = function (x) { return num(x, 1); };
    const tot = P.barrios;
    const enBarrio = function (id) {
      const n = ultimo(b(id).n);
      return n ? entero(ultimo(b(id).pob)) + ' vecinos en ' + (n === 1 ? 'un barrio' : n + ' barrios') : 'ningún barrio vulnerable';
    };
    $('#vulnerables-txt').textContent = 'El catálogo del Ministerio de Vivienda y la Universidad Politécnica de Madrid ' +
      'marca los barrios en los que la gente vive bastante peor que la media de España: muchos vecinos sin estudios, ' +
      'muchos con ingresos bajo el 60 % de la mediana, mucho paro o viviendas de poca calidad según el Catastro. Aquí, de cada 100 vecinos, ' +
      'los que viven en uno de esos barrios, con el Censo de ' + ultimo(tot.anios) + '.';
    const cont = $('#vulnerables-cifras');
    vaciar(cont);
    [[REF, 'referencia'], [AQUI, 'aqui']].forEach(function (g) {
      const d = el('div', 'tp-cifra');
      d.dataset.quien = g[1];
      d.appendChild(el('p', 'tp-cifra__quien', NOMBRE[g[0]]));
      d.appendChild(el('p', 'tp-cifra__v', fmt(u(g[0])) + '\u00a0%'));
      d.appendChild(el('p', 'tp-cifra__que', 'de los vecinos vive en un barrio vulnerable'));
      d.appendChild(el('p', 'tp-cifra__que', enBarrio(g[0])));
      cont.appendChild(d);
    });
    $('#vulnerables-pos').textContent = puesto(u) + ' En los ' + entero(tot.municipios) +
      ' municipios de la Comunidad que analiza el catálogo, Madrid capital incluida, ' + fmt(ultimo(tot.pct)) + ' de cada 100.';
    /* La serie de los catálogos anteriores, de las dos ciudades que se analizaron. */
    const serie = function (id) {
      const s = b(id), partes = [];
      tot.anios.forEach(function (a, i) { if (s.pct[i] != null && i < tot.anios.length - 1) partes.push(pct(s.pct[i], s.pct[i] ? 1 : 0) + ' en ' + a); });
      return partes.length ? NOMBRE[id] + ', ' + partes.slice(0, -1).join(', ') + (partes.length > 1 ? ' y ' : '') + ultimo(partes) : NOMBRE[id] + ' no se analizó antes de ' + ultimo(tot.anios);
    };
    $('#vulnerables-notas').textContent = 'En los catálogos anteriores: ' + serie(REF) + '; ' + serie(AQUI) + '. ' +
      'No se comparan sin más con ' + ultimo(tot.anios) + ': ese año el catálogo añadió los ingresos, del atlas de renta del INE, ' +
      'a los estudios, el paro y la vivienda, y cada catálogo analiza los municipios que pasaban de 50.000 habitantes ese año.';
    const f = fuente('pobBarrios');
    vaciar($('#vulnerables-pie'));
    $('#vulnerables-pie').appendChild(document.createTextNode('Fuente: '));
    const a = el('a', null, f.t.replace(' · ', ', '));
    a.href = f.url;
    $('#vulnerables-pie').appendChild(a);
    $('#vulnerables-pie').appendChild(document.createTextNode('. Población del Censo de 2021.'));
    const bot = $('#vulnerables-botones');
    vaciar(bot);
    if (!window.CARTEL) return;
    bot.appendChild(cartel('vulnerables', 'Los barrios vulnerables', function () {
      return {
        pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · Los barrios vulnerables',
        antes: 'De cada 100 vecinos, los que viven en un barrio vulnerable',
        dos: window.CARTEL.frente(NOMBRE, REF, AQUI, function (id) { return fmt(u(id)); }, fmt(u(REF)) !== fmt(u(AQUI)) && u(REF) > u(AQUI)),
        que: 'de cada 100 vecinos',
        sub: puesto(u),
        cajas: [{ q: NOMBRE[REF], v: enBarrio(REF), ref: true }, { q: NOMBRE[AQUI], v: enBarrio(AQUI) },
          { q: 'Fuente', v: 'Ministerio de Vivienda y Agenda Urbana y Universidad Politécnica de Madrid, Catálogo de Barrios Vulnerables ' + ultimo(tot.anios) + '.' }]
      };
    }));
    bot.appendChild(window.CARTEL.enlace({
      url: function () { return RUTAS ? RAIZ_WEB + AQUI + '/vulnerables/' : 'economia.html?ir=vulnerables#' + AQUI; },
      titulo: function () { return 'Los barrios vulnerables de Parla y de ' + NOMBRE[AQUI]; }
    }));
  }

  /* ── Lo que se produce ────────────────────────────────────────────── */

  function produce() {
    const e = function (id) { return C[id].empresas; };
    fichas('#produce-fichas', [
      cartelSerie(desdeDinero('pib'), { clave: 'produce', seccion: 'Lo que se produce', que: 'euros por habitante',
        peor: function (a, b) { return a < b; },
        enlace: function (n) { return 'Lo que se produce en Parla y en ' + n; } }),
      { id: 'empresas', titulo: 'Las empresas que hay', sentido: 'mas',
        pie: 'Empresas activas con sede en la ciudad por cada 1.000 habitantes, 1 de enero de 2025',
        v: function (id) { return e(id).por1000; }, fmt: function (v) { return num(v, 1); },
        nota: entero(e(REF).n) + ' empresas en Parla y ' + entero(e(AQUI).n) + ' en ' + NOMBRE[AQUI] + '. ' +
          puesto(function (id) { return e(id).por1000; }),
        fuentes: ['dirce', 'ine'] },
      { id: 'pib-construccion', titulo: 'El peso de la construcción',
        pie: 'De cada 100 euros del PIB municipal, los de la construcción, 2023',
        v: function (id) { return e(id).pibRamas[1]; }, fmt: function (v) { return pct(v, 1); },
        nota: puesto(function (id) { return e(id).pibRamas[1]; }) + ' Y de cada 100 puestos de trabajo de la ciudad, ' +
          num(e(REF).afilConstruccion, 1) +
          ' son de la construcción en Parla y ' + num(e(AQUI).afilConstruccion, 1) + ' en ' + NOMBRE[AQUI] +
          '. La industria pone ' + num(e(REF).pibRamas[0], 1) + ' de cada 100 euros en Parla y ' +
          num(e(AQUI).pibRamas[0], 1) + ' en ' + NOMBRE[AQUI] + '.',
        fuentes: ['pibRamas', 'afilRama'] }
    ]);
    reparto('#produce-reparto', ['Industria', 'Construcción', 'Comercio, transporte y hostelería', 'Resto de servicios'],
      function (id) { return e(id).sectores; }, function (v) { return pct(v); });
  }

  /* ── Las cuentas del ayuntamiento ─────────────────────────────────── */

  function ayuntamiento() {
    const fs = ['inversion', 'gasto', 'servicios-sociales', 'comunidad', 'deuda'].map(desdeDinero);
    const deuda = serieDinero('deuda');
    /* Lo que construye y lo que gasta: como en la portada, sin cartel si
       Parla se quedaría prácticamente igual. */
    [[0, 'inversion', 'Lo que construye', 'Lo que invierte cada ayuntamiento',
      function (n) { return 'Lo que construye el ayuntamiento en Parla y en ' + n; }],
    [1, 'gasto', 'Lo que gasta', 'Lo que gasta cada ayuntamiento',
      function (n) { return 'Lo que gasta el ayuntamiento en Parla y en ' + n; }]].forEach(function (x) {
      const f = fs[x[0]], s = f.serie;
      if (anual(s).igual) return;
      f.cartel = { id: x[1], enlace: x[4], datos: function () {
        const cifra = cifraDe(s);
        const medias = [];
        if (s.mediaRegional != null) medias.push({ q: s.refNombre, v: cifra(s.mediaRegional) + '\u00a0€ por vecino' });
        if (s.mediaSinCapital != null) medias.push({ q: 'Sin Madrid capital', v: cifra(s.mediaSinCapital) + '\u00a0€ por vecino' });
        return {
          pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · ' + x[2],
          antes: x[3],
          dos: window.CARTEL.frente(NOMBRE, REF, AQUI, function (id) { return cifra(s.valores[id]); }, anual(s).dif > 0),
          que: 'euros por vecino al año',
          sub: fraseAnual(s),
          cajas: medias.concat([{ q: 'Fuente', v: ((s.pieCiudad && s.pieCiudad[AQUI]) || s.pie) + '. ' + fuenteLinea(s.fuenteId) }])
        };
      } };
    });
    fs[4].cartel = { id: 'deuda', enlace: function (n) { return 'La deuda del ayuntamiento de Parla y la del de ' + n; }, datos: function () {
      const total = function (id) { return { q: NOMBRE[id], v: enEuros(deuda.saldoEuros[id], false) + ' en total', ref: id === REF }; };
      return datosCuenta({
        seccion: 'La deuda del ayuntamiento', antes: 'Deuda viva de cada ayuntamiento', mejor: 'menos',
        v: function (id) { return deuda.valores[id]; }, que: 'euros por vecino',
        sub: deuda.pie + '.',
        cajas: [total(REF), total(AQUI), { q: 'Fuente', v: fuenteLinea(deuda.fuenteId) }]
      });
    } };
    /* Lo que pone la Comunidad para invertir: Parla y la otra ciudad, y en la
       línea de debajo lo que ya dice la nota de la ficha, contando también los
       fondos del Estado y de la Unión Europea. */
    {
      const f = fs[3], s = f.serie;
      f.cartel = { id: 'comunidad', enlace: function (n) { return 'Lo que pone la Comunidad para invertir en Parla y en ' + n; },
        datos: function () {
          const cifra = cifraDe(s);
          const v = function (id) { return s.valores[id]; };
          return datosCuenta({
            seccion: 'Lo que pone la Comunidad para invertir', mejor: 'mas', v: v,
            antes: 'Transferencias de capital de la Comunidad de Madrid',
            sub: 'Contando también los fondos del Estado y de la Unión Europea, ' + NOMBRE[REF] + ' recibe ' + cifra(s.extra.capital[REF]) +
              '\u00a0€ por habitante y ' + NOMBRE[AQUI] + ', ' + cifra(s.extra.capital[AQUI]) + '\u00a0€.',
            cajas: [{ q: 'Fuente', v: ((s.pieCiudad && s.pieCiudad[AQUI]) || s.pie) + '. ' + fuenteLinea(s.fuenteId) }]
          });
        } };
    }
    fichas('#ayto-fichas', fs);
    const imp = D.contexto.impuestosDirectos;
    $('#ayto-cierre').textContent = texto(D.contexto.dineroNota, {
      impuestosAqui: entero(imp[AQUI]), impuestosRef: entero(imp[REF])
    });
    cuentas();
  }

  /* ── Lo que paga un vecino ───────────────────────────────────────────
     El IBI y el impuesto de un coche de 12 a 15,99 caballos, en 2026, con
     los tipos de cada ayuntamiento (herramientas/impuestos.py). Dos casos:
     la misma casa en las once, para que solo cambie lo que cobra cada uno, y
     la casa media de cada ciudad. Las basuras, aparte. */
  function paga() {
    const P = window.IMPUESTOS;
    const caja = $('#paga');
    if (!P || !P.ciudades[REF] || !P.ciudades[AQUI]) { if (caja) caja.hidden = true; return; }
    const c = function (id) { return P.ciudades[id]; };
    const misma = function (id) { return c(id).comunIbi + c(id).coche; };
    const suya = function (id) { return c(id).ibi + c(id).coche; };
    /* Con espacio duro: la cifra y su unidad no se separan de línea. */
    const eur = function (v) { return num(v, 2) + '\u00a0€'; };
    const tipo = function (v) {
      return v.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) + '\u00a0%';
    };
    /* El puesto de la más barata a la más cara; los empates lo comparten. */
    const barato = function (v, id) { return 1 + IDS.filter(function (x) { return v(x) < v(id) - 0.005; }).length; };

    function todas(f) {
      const ids = IDS.slice().sort(function (a, b) { return f.v(a) - f.v(b); });
      const art = el('article', 'plata');
      if (f.id) art.id = f.id;
      const h = el('h3', 'plata__h', f.titulo);
      if (f.sentido) h.dataset.sentido = f.sentido;
      art.appendChild(h);
      art.appendChild(el('p', 'plata__pie', f.pie));
      const t = el('p', 'plata__titular');
      t.innerHTML = f.titular;
      art.appendChild(t);
      const tope = f.v(ids[ids.length - 1]);
      const ul = el('ul', 'mun');
      ids.forEach(function (id) {
        const li = el('li', 'mun__fila');
        li.dataset.quien = id === REF ? 'referencia' : id === AQUI ? 'aqui' : 'otro';
        li.appendChild(el('span', 'mun__q', NOMBRE[id]));
        li.appendChild(el('span', 'mun__v', eur(f.v(id))));
        const b = el('span', 'mun__barra');
        const i = el('i');
        i.style.width = (f.v(id) / tope * 100).toFixed(1) + '%';
        b.appendChild(i);
        li.appendChild(b);
        ul.appendChild(li);
      });
      art.appendChild(ul);
      if (f.nota) art.appendChild(el('p', 'renta__nota', f.nota));
      return art;
    }
    const cont = $('#paga-fichas');
    vaciar(cont);
    const k1 = barato(misma, REF), k2 = barato(suya, REF);
    cont.appendChild(todas({
      id: 'paga-misma', titulo: 'La misma casa en las once', v: misma, sentido: 'menos',
      pie: 'IBI y coche al año, ' + P.anio + ', para una vivienda de ' + entero(P.comun.vc) +
        ' € de valor catastral (la mediana de las once) y un coche de 12 a 15,99 caballos fiscales',
      titular: 'Con la misma casa, en Parla se pagan <b>' + eur(misma(REF)) + '</b>; en ' + NOMBRE[AQUI] + ', <b>' +
        eur(misma(AQUI)) + '</b>. Parla es la ' + k1 + '.ª más barata de las ' + N + '.',
      nota: 'El tipo del IBI de Parla es del ' + tipo(c(REF).tipo) + '; el de ' + NOMBRE[AQUI] + ', del ' +
        tipo(c(AQUI).tipo) + '. ' +
        'De las ' + N + ', ' + IDS.filter(function (id) { return c(id).tipo < c(REF).tipo; }).length + ' cobran un tipo más bajo que Parla.'
    }));
    cont.appendChild(todas({
      id: 'paga-suya', titulo: 'La casa media de cada ciudad', v: suya, sentido: 'menos',
      pie: 'IBI de la vivienda media de cada ciudad y el mismo coche, ' + P.anio,
      titular: 'Con su casa media, un vecino de Parla paga <b>' + eur(suya(REF)) + '</b>; uno de ' + NOMBRE[AQUI] +
        ', <b>' + eur(suya(AQUI)) + '</b>. Parla es la ' + k2 + '.ª más barata de las ' + N + '.',
      nota: 'Para el Catastro, la vivienda media vale ' + entero(c(REF).vc) + ' € en Parla y ' + entero(c(AQUI).vc) +
        ' € en ' + NOMBRE[AQUI] + '. El recibo es antes de bonificaciones, como la de familia numerosa.'
    }));
    /* El cierre dice qué pesa más, el tipo o el valor de las casas, solo si
       los dos puestos lo dicen. */
    const lugar = 'Con la misma casa, Parla es la ' + k1 + '.ª más barata de las ' + N + '; con la suya, la ' + k2 + '.ª. ';
    $('#paga-cierre').textContent = lugar + (k2 < k1
      ? 'Los tipos son los mismos en las dos cuentas; lo que cambia es el valor de la casa. Para el Catastro, la vivienda media de Parla es la ' +
        barato(function (id) { return c(id).vc; }, REF) + '.ª más barata de las ' + N + '.'
      : k2 > k1 ? 'Los tipos son los mismos en las dos cuentas; lo que cambia es el valor de la casa.' : '');

    const ul = $('#paga-basuras');
    vaciar(ul);
    const tb = Math.max.apply(null, IDS.map(function (id) { return c(id).basuras || 0; }));
    [[REF, 'referencia'], [AQUI, 'aqui']].forEach(function (g) {
      const x = c(g[0]);
      const li = el('li', 'mun__fila');
      li.dataset.quien = g[1];
      li.appendChild(el('span', 'mun__q', NOMBRE[g[0]]));
      li.appendChild(el('span', 'mun__v', x.basuras == null ? 'sin calcular' : x.basuras ? eur(x.basuras) : 'no hay'));
      const b = el('span', 'mun__barra');
      const i = el('i');
      i.style.width = ((x.basuras || 0) / tb * 100).toFixed(1) + '%';
      b.appendChild(i);
      li.appendChild(b);
      ul.appendChild(li);
    });
    const pie = $('#paga-basuras-pie');
    vaciar(pie);
    pie.appendChild(document.createTextNode('Para la casa media de cada ciudad y tres vecinos empadronados, sin reducciones. '));
    [REF, AQUI].forEach(function (id) {
      pie.appendChild(document.createTextNode(NOMBRE[id] + ': '));
      const a = el('a', null, c(id).basurasNota);
      a.href = c(id).basurasFuente;
      pie.appendChild(a);
      pie.appendChild(document.createTextNode(' '));
    });
    pie.appendChild(document.createTextNode('Tipos: '));
    const f1 = el('a', null, P.fuentes.tipos[0]);
    f1.href = P.fuentes.tipos[1];
    pie.appendChild(f1);
    pie.appendChild(document.createTextNode('. Valor de las viviendas: '));
    const f2 = el('a', null, P.fuentes.valor[0]);
    f2.href = P.fuentes.valor[1];
    pie.appendChild(f2);
    pie.appendChild(document.createTextNode('.'));

    /* El cartel y el enlace con su vista previa (/getafe/impuestos/). */
    const bot = $('#paga-botones');
    vaciar(bot);
    if (!window.CARTEL) return;
    bot.appendChild(cartel('impuestos', 'Lo que paga un vecino', function () {
      return {
        pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · Lo que paga un vecino, ' + P.anio,
        antes: 'IBI y coche de la vivienda media de cada ciudad',
        dos: [{ quien: NOMBRE[REF], cifra: num(suya(REF), 2), rojo: num(suya(REF), 2) !== num(suya(AQUI), 2) && suya(REF) > suya(AQUI) },
          { quien: NOMBRE[AQUI], cifra: num(suya(AQUI), 2) }],
        que: 'euros al año',
        sub: 'Un vecino con su casa media y un coche de 12 a 15,99 caballos fiscales.',
        cajas: [{ q: 'Con la misma casa en las dos', v: 'Parla ' + eur(misma(REF)) + '; ' + NOMBRE[AQUI] + ' ' + eur(misma(AQUI)) },
          window.CARTEL.fuente([P.fuentes.tipos[0], P.fuentes.valor[0]])]
      };
    }));
    bot.appendChild(window.CARTEL.enlace({
      url: function () { return RUTAS ? RAIZ_WEB + AQUI + '/impuestos/' : 'economia.html?ir=paga#' + AQUI; },
      titulo: function () { return 'Lo que paga un vecino de Parla y uno de ' + NOMBRE[AQUI]; }
    }));
  }

  /* Lo que añade cuentas.json: lo que se paga por la deuda, los ingresos y
     el plazo de pago. Si no está, la sección se queda con lo de siempre. */
  function cuentas() {
    const cont = $('#ayto-mas');
    vaciar(cont);
    if (!C[REF].cuentas) { cont.hidden = true; return; }
    cont.hidden = false;
    const k = function (id) { return C[id].cuentas; };
    const medias = function (c) {
      return [['Media de la Comunidad', E.media.con_capital[c]], ['Sin la capital', E.media.sin_capital[c]]];
    };
    const eur = function (v) { return eurHab(v) + '\u00a0€'; };
    const pie = function (t) {
      return AQUI === 'pozuelo' ? t + ' (Pozuelo de Alarcón, media de 2021 y 2024)' : t;
    };
    /* Cartel y enlace de una ficha: id de los botones, texto del enlace y datos. */
    const conCartel = function (id, enlace, datos) {
      return { id: id, enlace: function (n) { return enlace + n; }, datos: datos };
    };
    const fuenteCuenta = function (texto) { return { q: 'Fuente', v: texto + '. ' + fuenteLinea('conprel') }; };
    fichas('#ayto-mas', [
      { id: 'dinero-deuda-anual',
        titulo: 'Lo que se va en la deuda cada año', sentido: 'menos',
        pie: pie('Intereses y devolución de préstamos por habitante, media de 2021 a 2024'),
        medias: medias('deuda_3_mas_9'),
        v: function (id) { return k(id).deuda; }, fmt: eur,
        nota: puesto(function (id) { return k(id).deuda; }) + ' Son los capítulos 3 y 9 del gasto: ' +
          num(k(REF).pctDeuda, 1) + ' de cada 100 euros que gasta Parla y ' +
          num(k(AQUI).pctDeuda, 1) + ' en ' + NOMBRE[AQUI] + '. En intereses, ' + eur(k(REF).intereses) + ' en Parla y ' + eur(k(AQUI).intereses) + ' en ' + NOMBRE[AQUI] + '; ' +
          (IDS.every(function (id) { return k(id).intereses <= k(REF).intereses; }) ? 'Parla paga más que ninguna de las ' + N + ', y de ellos ' : 'de los de Parla, ') +
          eur(k(REF).demora) + ' son intereses de demora, los que se pagan por pagar tarde. En devolución de préstamos, Parla pone ' +
          eur(k(REF).amortizacion) + ' al año; en 2022 y 2023 recibió ' + num(k(REF).prestamos2223 / 1e6, 0) + ' millones de euros en préstamos nuevos.',
        fuentes: ['conprel'],
        cartel: conCartel('deuda-anual', 'Lo que se va en la deuda cada año en Parla y en ', function () {
          const v = function (id) { return k(id).deuda; };
          const caja = function (id) {
            return { q: NOMBRE[id], v: num(k(id).pctDeuda, 1) + ' de cada 100 euros que gasta', ref: id === REF };
          };
          return datosCuenta({
            seccion: 'Lo que se va en la deuda', mejor: 'menos', v: v,
            antes: 'Intereses y devolución de préstamos',
            sub: puesto(v) + ' Son los capítulos 3 y 9 del gasto.',
            cajas: [caja(REF), caja(AQUI), fuenteCuenta(pie('Intereses y devolución de préstamos por habitante, media de 2021 a 2024'))]
          });
        }) },
      { id: 'ingresos-propios', titulo: 'Lo que recauda',
        pie: pie('Impuestos, tasas y otros ingresos propios por habitante, media de 2021 a 2024'),
        medias: medias('i123_propios'),
        v: function (id) { return k(id).propios; }, fmt: eur,
        nota: puesto(function (id) { return k(id).propios; }) + ' Son los capítulos 1, 2 y 3 de ingresos. En tasas y precios públicos, ' +
          eur(k(REF).tasas) + ' por habitante en Parla y ' + eur(k(AQUI).tasas) + ' en ' + NOMBRE[AQUI] + '.',
        fuentes: ['conprel'],
        cartel: conCartel('ingresos-propios', 'Lo que recauda el ayuntamiento de Parla y el de ', function () {
          const v = function (id) { return k(id).propios; };
          return datosCuenta({
            seccion: 'Lo que recauda', v: v,
            antes: 'Impuestos, tasas y otros ingresos propios',
            sub: puesto(v) + ' Son los capítulos 1, 2 y 3 de ingresos.',
            cajas: [fuenteCuenta(pie('Impuestos, tasas y otros ingresos propios por habitante, media de 2021 a 2024'))]
          });
        }) },
      { id: 'estado', titulo: 'Lo que llega del Estado',
        pie: pie('Transferencias corrientes del Estado por habitante, media de 2021 a 2024'),
        medias: medias('i4_art42_estado'),
        v: function (id) { return k(id).estado; }, fmt: eur,
        nota: 'El artículo 42 de ingresos, sobre todo la participación en los tributos del Estado. Las ciudades de ' +
          'más de 75.000 habitantes la reciben con un sistema distinto del de las pequeñas, y la media de la Comunidad ' +
          'mezcla los dos' + (D.BASES.total.valores[AQUI] < 75000 ? '; ' + NOMBRE[AQUI] + ', con menos de 75.000, está en el otro sistema' : '') +
          '. ' + puesto(function (id) { return k(id).estado; }),
        fuentes: ['conprel'] },
      { id: 'pmp', titulo: 'Lo que tarda en pagar', sentido: 'menos',
        pie: 'Días que tarda de media en pagar sus facturas (periodo medio de pago a proveedores), media de septiembre de 2025 a agosto de 2026',
        medias: [['Máximo legal', 30]],
        v: function (id) { return k(id).pmp; }, fmt: function (v) { return entero(v) + ' días'; },
        nota: 'Los días que pasan de media desde que el ayuntamiento da por buena una factura hasta que la paga. En ' + mes(k(REF).pmpPeriodo) +
          ', ' + entero(k(REF).pmpUltimo) + ' días en Parla. ' + puesto(function (id) { return k(id).pmp; }) +
          (k(AQUI).pmpN < 12 ? ' ' + NOMBRE[AQUI] + ' lo publica por trimestres: es la media de cuatro.' : ''),
        fuentes: ['pmp'],
        cartel: { id: 'pmp', enlace: function (n) { return 'Lo que tarda en pagar el ayuntamiento de Parla y el de ' + n; }, datos: function () {
          const pmp = function (id) { return k(id).pmp; };
          return {
            pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · Lo que tarda en pagar',
            antes: 'Lo que tarda cada ayuntamiento en pagar',
            dos: window.CARTEL.frente(NOMBRE, REF, AQUI, function (id) { return entero(pmp(id)); }, entero(pmp(REF)) !== entero(pmp(AQUI)) && Math.round(pmp(REF)) > Math.round(pmp(AQUI))),
            que: 'días',
            sub: 'De media a sus proveedores. La ley pide 30.',
            cajas: [{ q: 'Máximo legal', v: '30 días' }, { q: 'Fuente', v: 'Periodo medio de pago a proveedores, media de septiembre de 2025 a agosto de 2026. ' + fuenteLinea('pmp') }]
          };
        } } },
      { id: 'remanente', titulo: 'Lo que le queda en caja', sentido: 'mas',
        pie: 'Lo que le queda en caja, por habitante (remanente de tesorería, descontadas las facturas pendientes de aplicar), 31 de diciembre de 2024',
        v: function (id) { return k(id).remanenteAjustado; }, fmt: eur,
        nota: 'Lo que tendría el ayuntamiento si cobrara lo que le deben y pagara lo que debe a corto plazo. ' +
          enNegativo() + ' A Parla le faltaban ' + num(-k(REF).remanenteEuros['2024'] / 1e6, 1) +
          ' millones de euros, después de llegar a ' + num(-k(REF).remanenteEuros['2021'] / 1e6, 0) + ' millones ' +
          'en 2021. Sin descontar las facturas pendientes, ' + eur(k(REF).remanente) + ' por habitante. Solo cuenta el ' +
          'ayuntamiento, sin sus organismos autónomos.',
        fuentes: ['conprel'],
        cartel: conCartel('remanente', 'Lo que le queda en caja al ayuntamiento de Parla y al de ', function () {
          const v = function (id) { return k(id).remanenteAjustado; };
          const hayNegativo = mostrado(v(REF)) < 0 || mostrado(v(AQUI)) < 0;
          return datosCuenta({
            seccion: 'Lo que queda en caja', mejor: 'mas', v: v,
            antes: 'Remanente de tesorería a 31 de diciembre de 2024', que: 'euros por habitante',
            sub: 'Lo que tendría el ayuntamiento si cobrara lo que le deben y pagara lo que debe a corto plazo' +
              (hayNegativo ? '; el signo menos es un saldo en contra. ' : '. ') + puesto(v) + ' ' + enNegativo(),
            cajas: [fuenteCuenta('Remanente de tesorería por habitante, descontadas las facturas pendientes de aplicar, 31 de diciembre de 2024')]
          });
        }) }
    ]);
  }

  /* ── Las fuentes del método ───────────────────────────────────────── */

  function fuentesMetodo() {
    const ul = $('#metodo-fuentes');
    vaciar(ul);
    Object.keys(E.fuentes).concat(['conprel', 'deudaViva', 'paro', 'rentaAdrh', 'pobreza', 'pib', 'ine'])
      .forEach(function (id) {
        const f = fuente(id);
        if (!f) return;
        const li = el('li');
        const a = el('a', null, f.t);
        a.href = f.url;
        li.appendChild(a);
        ul.appendChild(li);
      });
    document.querySelectorAll('a[data-fuente]').forEach(function (a) {
      const f = fuente(a.getAttribute('data-fuente'));
      if (!f) return;
      a.href = f.url;
      a.textContent = f.t.replace(' · ', ', ');
    });
  }

  /* ── Pintar ───────────────────────────────────────────────────────── */

  function comun() {
    $('#sel-texto').textContent = NOMBRE[AQUI];
    /* Los nombres largos («Majadahonda») van más pequeños para caber en un móvil. */
    document.querySelector('.portada__titulo .t3').dataset.largo = NOMBRE[AQUI].length > 9 ? '1' : '0';
    document.querySelectorAll('[data-aqui]').forEach(function (n) { n.textContent = NOMBRE[AQUI]; });
    const vuelta = RUTAS ? RAIZ_WEB + AQUI + '/' : 'index.html#' + AQUI;
    document.querySelectorAll('.js-volver').forEach(function (a) { a.href = vuelta; });
    document.title = 'El dinero de Parla y el dinero de ' + NOMBRE[AQUI] + ' · ' + D.NOMBRE_WEB;
  }

  function pintar() {
    window.LINEA.olvidar();
    comun();
    golpe();
    trabajo();
    ocupacion();
    paro();
    renta();
    pobreza();
    vulnerables();
    produce();
    ayuntamiento();
    paga();
    if (window.INDICE) window.INDICE.refrescar({ ciudad: AQUI, nombre: NOMBRE[AQUI] });
  }

  const sel = $('#sel-municipio');
  D.MUNICIPIOS.filter(function (x) { return valida(x.id); }).forEach(function (x) {
    const o = document.createElement('option');
    o.value = x.id; o.textContent = x.nombre; o.selected = x.id === AQUI;
    sel.appendChild(o);
  });
  sel.addEventListener('change', function () {
    AQUI = sel.value;
    try { localStorage.setItem('municipio', AQUI); } catch (e) { /* sin almacenamiento */ }
    enlace();
    pintar();
  });
  fuentesMetodo();
  if (window.CIUDAD_ELEGIDA) enlace();
  pintar();
})();
