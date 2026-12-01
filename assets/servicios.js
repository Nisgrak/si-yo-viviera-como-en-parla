/* ═══════════════════════════════════════════════════════════════════════
   SANIDAD · sanidad.html,  EDUCACIÓN · educacion.html  y
   INCLUSIÓN · inclusion.html
   Un solo script para las tres páginas: cada una pinta las secciones que
   tiene (<body data-pagina>). Arriba, lo que hay de su área en el recuento
   (los mismos indicadores de datos/datos.js, con la misma base); después,
   lo que no cuenta el recuento:
     sanidad    la espera en el hospital (datos/sanidad.js), el médico de
                cabecera (datos/primaria.js) y la salud mental
                (datos/discapacidad.js)
     educación  la escuela infantil de 0 a 2 años (datos/infantil.js)
     inclusión  todo es de fuera del recuento: las plazas para la
                discapacidad intelectual (datos/discapacidad.js)
   Cada sección lleva su cartel y su enlace con vista previa.
   ═══════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const D = window.DATOS;
  const REF = D.REFERENCIA;
  const NOMBRE = {};
  D.MUNICIPIOS.forEach(function (m) { NOMBRE[m.id] = m.nombre; });
  const PAGINA = document.body.getAttribute('data-pagina');
  const $ = function (s, r) { return (r || document).querySelector(s); };

  /* ¿Tiene la portada una ficha de este indicador para la ciudad elegida? (donde Parla está igual no la hay) */
  function hayFicha(id) {
    if (!window.CALCULO) return true;
    return window.CALCULO.fichas(D, AQUI).some(function (f) { return f.c.ind.id === id; });
  }
  function entero(n) { return n.toLocaleString('es-ES', { useGrouping: true }); }
  function num(n, dec) {
    if (dec === undefined) dec = Math.abs(n - Math.round(n)) < 0.05 ? 0 : 1;
    return n.toLocaleString('es-ES', { useGrouping: true, minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  function vaciar(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  /* Por debajo de media unidad, «prácticamente los mismos»: ni hueco en la tira ni «faltan». */
  const UMBRAL = 0.5;
  const CIFRA_LETRA = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis',
    'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];
  function letra(n) { return CIFRA_LETRA[n] || String(n); }
  /* El rojo del cartel, solo en la columna de Parla: si el dato tiene sentido marcado en la página
     (data-sentido de sus cifras), la cifra se ve distinta y a Parla le va peor. */
  function parlaPeor(sel, fmt, p, o) {
    const e = $(sel), sen = e && e.dataset.sentido;
    return fmt(p) !== fmt(o) && (sen === 'mas' ? p < o : sen === 'menos' ? p > o : false);
  }

  /* ── Qué ciudad ───────────────────────────────────────────────────── */

  const RUTAS = document.documentElement.hasAttribute('data-rutas');
  const RAIZ_WEB = new URL('.', document.baseURI).pathname;
  function valida(id) { return !!(id && NOMBRE[id] && id !== REF); }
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
    history.replaceState(null, '', RUTAS ? RAIZ_WEB + AQUI + '/' + PAGINA + '/' : '#' + AQUI);
  }

  /* El cartel A4 y «Compartir esta sección» al final de una sección. La
     vista previa de /<ciudad>/<clave>/ la escribe herramientas/compartir.mjs. */
  function botones(sel, clave, titulo, datos, tituloEnlace, ir) {
    const bot = $(sel);
    if (!bot) return;
    vaciar(bot);
    if (!window.CARTEL) return;
    bot.appendChild(window.CARTEL.boton({
      id: clave, datos: datos, ciudad: function () { return AQUI; },
      titulo: function () { return 'Parla y ' + NOMBRE[AQUI] + ' · ' + titulo; }
    }));
    bot.appendChild(window.CARTEL.enlace({
      url: function () { return RUTAS ? RAIZ_WEB + AQUI + '/' + clave + '/' : PAGINA + '.html?ir=' + (ir || clave) + '#' + AQUI; },
      titulo: function () { return tituloEnlace; }
    }));
  }

  /* ── Lo que hay: los indicadores del recuento de esta área ───────────
     Los mismos números y la misma base que el recuento; aquí solo Parla y
     la ciudad elegida, con el enlace al apartado de cada uno. */
  const GRUPO = { sanidad: 'Sanidad', educacion: 'Educación' }[PAGINA];
  function hay() {
    const cont = $('#hay-listas');
    if (!cont) return;
    vaciar(cont);
    /* Las camas no: en sanidad.html van arriba, contra la gente que atiende el
       hospital, y dos cifras de camas distintas se leerían como un error. */
    D.indicadores.filter(function (i) { return i.grupo === GRUPO && i.id !== 'camas'; }).forEach(function (ind) {
      const base = D.BASES[ind.base];
      const tasa = function (id) { return ind.datos[id].n / base.valores[id] * base.por; };
      const todas = IDS_TODAS();
      const tope = Math.max.apply(null, todas.map(tasa));
      const dec = function (v) { return num(v, v >= 100 ? 0 : v >= 10 ? 1 : 2); };
      const cuenta = function (id) { return ' · ' + entero(ind.datos[id].n) + ' en total'; };
      filasPar(cont, ind.titulo + ', por cada ' + entero(base.por) + ' ' + (base.etiqueta || 'habitantes'),
        [['Parla' + cuenta(REF), tasa(REF), 'referencia'], [NOMBRE[AQUI] + cuenta(AQUI), tasa(AQUI), 'aqui']], tope, dec,
        (window.SENTIDO && window.SENTIDO.de(ind.id)) || 'mas', 'hay-' + ind.id);
      /* Solo si el recuento de esta ciudad tiene la ficha: donde Parla está igual no la hay. */
      if (hayFicha(ind.id)) {
        const ir = el('a', 'hay__ir', 'Ver en el recuento');
        ir.href = (RUTAS ? RAIZ_WEB : 'index.html') + '?ir=ind-' + ind.id + '#' + AQUI;
        cont.appendChild(ir);
      }
    });
  }

  /* ── La espera: las listas del hospital de cada ciudad ───────────────
     Los datos los escribe herramientas/sanidad.py. Se compara el hospital
     que le corresponde a cada ciudad (Pinto no tiene: le toca el de
     Getafe), con la demora media de los que siguen en lista. Las tres
     listas pesan lo mismo: operarse, la primera consulta con el especialista
     y una prueba. Contar solo una sería escoger la que conviene.
     Cada cifra sale una vez: debajo de la de este año, el mismo mes de cada
     año en barras pequeñas (miniEspera), en vez de un gráfico aparte que la repita.
     Un cartel para la sección, con las tres listas. Los enlaces de antes a
     /getafe/consultas/ y /getafe/pruebas/ siguen llevando aquí (compartir.mjs). */
  const LISTAS_ESPERA = ['quirurgica', 'consultas', 'pruebas'];
  const TEXTO_LISTA = {
    quirurgica: { corto: 'Para operarse', puesto: 'para operarse', cartel: 'Para operarse' },
    consultas: { corto: 'Primera consulta con el especialista', puesto: 'para la primera consulta', cartel: 'Primera consulta' },
    pruebas: { corto: 'Una prueba: escáner, resonancia, ecografía…', puesto: 'para una prueba', cartel: 'Una prueba' }
  };
  function sinArticulo(c) { return c.corto.replace(/^(el|la) /, ''); }

  /* Los hospitales distintos de las once ciudades, una vez cada uno. */
  function hospitalesEspera(S) {
    const vistos = {};
    return Object.keys(S.ciudades).map(function (id) { return S.ciudades[id]; }).filter(function (c) {
      if (vistos[c.hid]) return false;
      vistos[c.hid] = true;
      return true;
    });
  }
  /* «el de menos espera», «el 2.º con menos espera», «el 3.º con más espera»: desde el lado más cercano. */
  function puestoEspera(S, k, c) {
    const hs = hospitalesEspera(S).filter(function (h) { return h[k]; });
    const menos = hs.filter(function (h) { return h[k].dias < c[k].dias; }).length;
    const mas = hs.filter(function (h) { return h[k].dias > c[k].dias; }).length;
    const lado = menos <= mas ? 'menos' : 'más';
    const p = (menos <= mas ? menos : mas) + 1;
    return { texto: (p === 1 ? 'el de ' : 'el ' + p + '.º con ') + lado + ' espera', n: hs.length };
  }

  /* Si la lista de un hospital se ha quedado en menos del 60 % de los pacientes de hace un año, su
     media se compara mal: se dice, con lo que se sabe de dónde sale la bajada (desglosePruebas). */
  function avisoLista(S, k, c) {
    const ps = c[k].pacSerie || [];
    const p1 = ps[ps.length - 1], p0 = ps[ps.length - 2];
    if (p0 == null || p1 == null || p1 >= 0.6 * p0) return null;
    const ds = k === 'pruebas' && S.desglosePruebas ? S.desglosePruebas[c.hid] : null;
    const lista = { quirurgica: 'para operarse', consultas: 'de primeras consultas', pruebas: 'de pruebas' }[k];
    const nota = el('p', 'tp-nota espera__ojo');
    nota.appendChild(el('strong', null, 'La lista ' + lista + ' ' + del_(c.corto) + ' ha encogido. '));
    nota.appendChild(document.createTextNode('Ha pasado de ' + entero(p0) + ' pacientes en ' + S.mes.split(' de ')[0] + ' de ' +
      S.anios[S.anios.length - 2] + ' a ' + entero(p1) + ' en ' + S.mes +
      (ds && ds.bajan.length ? ', sobre todo en ' + listaY(ds.bajan.map(function (b) {
        return b[0] + ' (de ' + entero(b[1]) + ' a ' + entero(b[2]) + ')';
      })) : '') + '. El SERMAS no dice por qué. Puede ser que el hospital atienda a más gente o que derive pacientes a otros centros; ' +
      'con estos datos no se distingue. Por eso su media de días se compara mal con la de antes y con la de otros hospitales.' +
      (ds && ds.noPublica.length ? ' Además, ' + c.corto + ' no publica ' + listaY(ds.noPublica).replace(/ y ([^ ]+)$/, ' ni $1') +
        ', que no entran en su media.' : '')));
    return nota;
  }

  /* Bajo la cifra de una lista, el mismo mes de cada año en barras. La de este año va en color y con
     el año en negrita, sin número encima: su número es la cifra grande de arriba. */
  function miniEspera(S, x, tope, c, k) {
    const g = el('div', 'espera-mini');
    g.setAttribute('role', 'img');
    g.setAttribute('aria-label', mayuscula(c.corto) + ', ' + TEXTO_LISTA[k].puesto + ', cada ' + S.mes.split(' de ')[0] + ': ' +
      S.anios.map(function (y, i) { const v = x.serie[i]; return y + ', ' + (v == null ? 'sin dato' : num(v, 1) + ' días'); }).join('; '));
    S.anios.forEach(function (y, i) {
      const v = x.serie[i], ultimo = i === S.anios.length - 1;
      const col = el('div', 'espera-mini__col' + (ultimo ? ' espera-mini__col--ultimo' : ''));
      if (!ultimo) col.appendChild(el('span', 'espera-mini__v', v == null ? '—' : num(v, 0)));
      const barra = el('span', 'espera-mini__barra');
      barra.style.height = (v == null ? 0 : v / tope * 100).toFixed(1) + '%';
      col.appendChild(barra);
      col.appendChild(el('span', 'espera-mini__y', y));
      g.appendChild(col);
    });
    return g;
  }

  function espera() {
    const S = window.SANIDAD;
    const caja = $('#espera');
    if (!S || !S.ciudades[REF] || !S.ciudades[AQUI]) { if (caja) caja.hidden = true; return; }
    if (caja) caja.hidden = false;
    const r = S.ciudades[REF], a = S.ciudades[AQUI];
    const misma = r.hid === a.hid;
    const previos = S.anios.slice(0, -1);
    $('#espera-txt').textContent = 'Lo que llevan esperando de media los que siguen en lista en el hospital que ' +
      'le toca a cada ciudad, en ' + S.mes + ': para operarse, para la primera consulta con el especialista y para una prueba. ' +
      'Debajo de cada cifra, en barras, la del mismo mes de ' + listaY(previos) + '.';

    /* Las tres listas frente a frente: el nombre de cada ciudad una vez y, debajo, una fila por lista. */
    const cif = $('#espera-cifras');
    vaciar(cif);
    [[REF, r, 'referencia'], [AQUI, a, 'aqui']].forEach(function (g) {
      const d = el('div', 'tp-cifra espera-tres__cab');
      d.dataset.quien = g[2];
      d.appendChild(el('p', 'tp-cifra__quien', NOMBRE[g[0]]));
      d.appendChild(el('p', 'tp-cifra__que', mayuscula(g[1].corto)));
      cif.appendChild(d);
    });
    let menos = 0, mas = 0, comparadas = 0;
    const peores = [];
    LISTAS_ESPERA.forEach(function (k) {
      const q = el('h3', 'espera-tres__q', TEXTO_LISTA[k].corto);
      q.id = 'espera-' + k;            /* adonde llevan /getafe/consultas/ y /getafe/pruebas/ */
      /* Sin data-sentido: «Cuanto menos, mejor» va una vez, el de toda la rejilla (#espera-cifras). */
      cif.appendChild(q);
      /* La misma escala para las dos columnas de la fila: la espera más larga de sus barras. */
      const tope = Math.max.apply(null, [r, a].reduce(function (s, c) {
        return s.concat(c[k] ? c[k].serie.filter(function (v) { return v != null; }) : []);
      }, [1]));
      [[r, 'referencia'], [a, 'aqui']].forEach(function (g) {
        const x = g[0][k];
        const d = el('div', 'tp-cifra espera-tres__v' + (x ? '' : ' tp-cifra--sin'));
        d.dataset.quien = g[1];
        const v = el('p', 'espera-tres__ahora');
        v.appendChild(el('span', 'tp-cifra__v', x ? num(x.dias, 1) : 'sin dato'));
        if (x) v.appendChild(el('span', 'tp-cifra__que', 'días'));
        d.appendChild(v);
        if (x) d.appendChild(miniEspera(S, x, tope, g[0], k));
        cif.appendChild(d);
      });
      if (r[k] && a[k]) {
        comparadas++;
        if (r[k].dias < a[k].dias) menos++; else if (r[k].dias > a[k].dias) { mas++; peores.push(k); }
      }
      [r].concat(misma ? [] : [a]).forEach(function (c) {
        const n = c[k] && avisoLista(S, k, c);
        if (n) cif.appendChild(n);
      });
    });

    /* Dónde queda el hospital de Parla entre los de las once, lista a lista. */
    const pos = LISTAS_ESPERA.filter(function (k) { return r[k]; }).map(function (k) {
      const p = puestoEspera(S, k, r);
      return { k: k, texto: p.texto, n: p.n };
    });
    const nHosp = pos.length ? pos[0].n : 0;
    $('#espera-puesto').textContent = pos.length ? 'De los ' + letra(nHosp) + ' hospitales que les tocan a las ' +
      letra(IDS_TODAS().length) + ' ciudades, el Infanta Cristina es ' + listaY(pos.map(function (p) {
        return p.texto + ' ' + TEXTO_LISTA[p.k].puesto;
      })) + '.' : '';

    /* El balance de las tres listas, sin adornos. Un empate no cuenta ni como menos ni como más. */
    const cuantas = ['ninguna', 'una', 'dos', 'tres'];
    $('#espera-cuenta').textContent = misma || !comparadas ? '' : comparadas === 1
      ? 'En la única lista que publican los dos, se espera ' + (menos ? 'menos' : mas ? 'más' : 'lo mismo') + ' en el hospital de Parla.'
      : menos === comparadas ? 'En las ' + cuantas[comparadas] + ' listas se espera menos en el hospital de Parla.'
      : mas === comparadas ? 'En las ' + cuantas[comparadas] + ' listas se espera más en el hospital de Parla.'
      : 'En ' + cuantas[menos] + ' de las ' + cuantas[comparadas] + ' listas se espera menos en el hospital de Parla' +
        (mas ? '; ' + listaY(peores.map(function (k) { return TEXTO_LISTA[k].puesto; })) + ', más.' : '.');

    const pie = $('#espera-pie');
    vaciar(pie);
    pie.appendChild(document.createTextNode('Demora media, en días naturales, de los que seguían en lista en ' + S.mes +
      ', y la del mismo mes de los dos años anteriores (las listas cambian con la época del año). ' +
      'Con la libre elección, cualquiera puede pedir otro hospital, así que en la lista de cada uno hay también gente de fuera de su zona. ' +
      'Pacientes en lista por cada 1.000 personas que tiene asignadas cada hospital, en ' + r.corto + (misma ? '' : ' y en ' + a.corto) + ': ' +
      LISTAS_ESPERA.filter(function (k) { return r[k] && a[k]; }).map(function (k) {
        return TEXTO_LISTA[k].puesto + ', ' + num(r[k].por1000, 1) + (misma ? '' : ' y ' + num(a[k].por1000, 1));
      }).join('; ') + '. '));
    const f1 = el('a', null, S.fuentes.consulta[0]);
    f1.href = S.fuentes.consulta[1];
    pie.appendChild(f1);
    pie.appendChild(document.createTextNode('; población asignada, memorias de 2024 '));
    [r, a].filter(function (c, i, xs) { return xs.indexOf(c) === i && (i === 0 || c.hid !== r.hid); }).forEach(function (c, i) {
      if (i) pie.appendChild(document.createTextNode(' y '));
      const m = el('a', null, c.corto.replace(/^el /, 'del ').replace(/^la /, 'de la '));
      m.href = S.memorias[c.hid];
      pie.appendChild(m);
    });
    pie.appendChild(document.createTextNode('.'));

    /* El cartel de la sección y el enlace con su vista previa (/getafe/espera/): las tres listas, frente a frente. */
    const bot = $('#espera-botones');
    vaciar(bot);
    if (!window.CARTEL) return;
    bot.appendChild(window.CARTEL.boton({
      id: 'espera', ciudad: function () { return AQUI; },
      titulo: function () { return 'Parla y ' + NOMBRE[AQUI] + ' · La espera'; },
      datos: function () {
        return {
          pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · La espera, ' + S.mes,
          antes: 'Días de espera media en el hospital',
          filas: {
            quien: [NOMBRE[REF], NOMBRE[AQUI]], nota: [sinArticulo(r), sinArticulo(a)],
            filas: LISTAS_ESPERA.map(function (k) {
              return { q: TEXTO_LISTA[k].cartel,
                v: [r[k] ? num(r[k].dias, 1) : '—', a[k] ? num(a[k].dias, 1) : '—'],
                rojo: !!(r[k] && a[k]) && num(r[k].dias, 1) !== num(a[k].dias, 1) && r[k].dias > a[k].dias };
            })
          },
          sub: 'Lo que llevan de media en lista los que siguen esperando, en el hospital que le toca a cada ciudad, en ' + S.mes + '.',
          cajas: [cajaFuente([S.fuentes.consulta])]
        };
      }
    }));
    bot.appendChild(window.CARTEL.enlace({
      url: function () { return RUTAS ? RAIZ_WEB + AQUI + '/espera/' : 'sanidad.html?ir=espera#' + AQUI; },
      titulo: function () { return 'La espera en el hospital de Parla y en el que le toca a ' + NOMBRE[AQUI]; }
    }));
  }

  /* Dos filas con barra (Parla y la ciudad elegida, y si hace falta una tercera
     de referencia), con un título encima: lo que usan el médico de cabecera
     y la escuela infantil. La barra va contra la mayor de las once. */
  function filasPar(cont, titulo, filas, tope, fmt, sentido, id) {
    const h = el('h3', 'espera__h', titulo);
    if (id) h.id = id;   /* el nombre en clave del enlace de la cadena (indice.js) */
    if (sentido) h.dataset.sentido = sentido;
    cont.appendChild(h);
    const ul = el('ul', 'mun salir__filas espera__filas');
    filas.forEach(function (f) {
      const li = el('li', 'mun__fila');
      li.setAttribute('data-quien', f[2]);
      li.appendChild(el('span', 'mun__q', f[0]));
      li.appendChild(el('span', 'mun__v', fmt(f[1])));
      const b = el('span', 'mun__barra');
      const i = el('i');
      i.style.width = (f[1] / tope * 100).toFixed(1) + '%';
      b.appendChild(i);
      li.appendChild(b);
      ul.appendChild(li);
    });
    cont.appendChild(ul);
  }
  /* El puesto de Parla de la cifra más baja a la más alta; los empates lo comparten. */
  function deMenos(v) { return 1 + IDS_TODAS().filter(function (id) { return v(id) < v(REF); }).length; }
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function fechaLarga(iso) { const f = iso.split('-'); return +f[2] + ' de ' + MESES[+f[1] - 1] + ' de ' + f[0]; }
  function IDS_TODAS() { return D.MUNICIPIOS.map(function (m) { return m.id; }); }
  /* El padrón por edades de las bases (INE, tabla 68543): un solo título y su fecha. */
  function fuenteEdades() {
    return [D.fuentes.edades.t.replace(/(\d{1,2}) enero (\d{4})/, '$1 de enero de $2'), D.fuentes.edades.url];
  }
  function padronEdades() {
    const m = fuenteEdades()[0].match(/(\d{1,2} de enero de \d{4})$/);
    return m ? m[1] : '1 de enero';
  }
  /* La caja «Fuente» del cartel: las mismas fuentes que lleva el pie de la sección, sin el enlace. */
  function cajaFuente(fuentes) {
    return window.CARTEL.fuente(fuentes.map(function (f) { return f[0]; }));
  }
  function pieFuentes(pie, texto, fuentes) {
    vaciar(pie);
    pie.appendChild(document.createTextNode(texto + ' '));
    fuentes.forEach(function (f, i) {
      if (i) pie.appendChild(document.createTextNode('; '));
      const a = el('a', null, f[0]);
      a.href = f[1];
      pie.appendChild(a);
    });
    pie.appendChild(document.createTextNode('.'));
  }

  /* ── El hospital ──────────────────────────────────────────────────────
     Las camas del hospital que le toca a cada ciudad, contra toda la gente que
     tiene asignada. La cuenta está en assets/hospitales.js, la misma de la
     portada y de las vistas previas. */
  const HOSP = window.HOSPITALES;
  function hospitalDe(id) { return HOSP.de(D, window.SANIDAD, id); }
  /* «el Hospital de Getafe» → «del Hospital de Getafe»; «la Fundación…» → «de la Fundación…». */
  function del_(t) { return t.replace(/^el /, 'del ').replace(/^la /, 'de la '); }
  function mayuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function listaY(xs) { return xs.length > 1 ? xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1] : xs[0]; }
  /* «31/12/2023» → «31 de diciembre de 2023». */
  function fechaBarra(f) { const x = f.split('/'); return +x[0] + ' de ' + MESES[+x[1] - 1] + ' de ' + x[2]; }
  /* La fecha de la población asignada: la de Parla, y aparte la de los hospitales
     cuya memoria la da a otra fecha (la del Hospital de Torrejón es de 2023). */
  function fechasPoblacion(S, hids) {
    const base = S.ciudades[REF].pobFecha;
    const vistos = {}, otras = [];
    Object.keys(S.ciudades).forEach(function (id) {
      const c = S.ciudades[id];
      if (vistos[c.hid] || (hids && hids.indexOf(c.hid) < 0)) return;
      vistos[c.hid] = true;
      if (c.pobFecha && c.pobFecha !== base) otras.push('la ' + del_(c.corto) + ', a ' + fechaBarra(c.pobFecha));
    });
    return 'a ' + fechaBarra(base) + (otras.length ? ' (' + listaY(otras) + ')' : '');
  }

  function hospital() {
    const S = window.SANIDAD;
    const caja = $('#hospital');
    if (!S || !S.ciudades[REF] || !S.ciudades[AQUI]) { if (caja) caja.hidden = true; return; }
    if (caja) caja.hidden = false;
    const ic = D.indicadores.find(function (i) { return i.id === 'camas'; });
    const r = hospitalDe(REF), a = hospitalDe(AQUI);
    const misma = r === a;

    const cif = $('#hospital-cifras');
    vaciar(cif);
    [[REF, r, 'referencia'], [AQUI, a, 'aqui']].forEach(function (g) {
      const d = el('div', 'tp-cifra');
      d.dataset.quien = g[2];
      d.appendChild(el('p', 'tp-cifra__quien', NOMBRE[g[0]]));
      d.appendChild(el('p', 'tp-cifra__v', g[1].por1000 != null ? num(g[1].por1000, 1) : 'sin dato'));
      d.appendChild(el('p', 'tp-cifra__que', g[1].por1000 != null
        ? 'camas por cada 1.000 personas asignadas · ' + mayuscula(g[1].corto) + ': ' + entero(g[1].camas) +
          ' camas para ' + entero(g[1].pob) + ' personas'
        : mayuscula(g[1].corto) + ': el catálogo no da sus camas'));
      cif.appendChild(d);
    });

    /* Todos los hospitales, de más a menos camas por persona. */
    const lista = HOSP.clasificacion(D, S).map(function (h) {
      return h.hid === r.hid ? r : h.hid === a.hid ? a : h;
    });
    const puesto = lista.indexOf(r) + 1;
    const tope = lista[0].por1000;
    const ul = $('#hospital-filas');
    vaciar(ul);
    lista.forEach(function (h) {
      const li = el('li', 'mun__fila');
      li.setAttribute('data-quien', h === r ? 'referencia' : h === a ? 'aqui' : 'otro');
      li.appendChild(el('span', 'mun__q', mayuscula(h.corto) + ' · ' +
        listaY(h.ciudades.map(function (id) { return NOMBRE[id]; }))));
      li.appendChild(el('span', 'mun__v', num(h.por1000, 1)));
      const b = el('span', 'mun__barra');
      const i = el('i');
      i.style.width = (h.por1000 / tope * 100).toFixed(1) + '%';
      b.appendChild(i);
      li.appendChild(b);
      ul.appendChild(li);
    });

    const ultimo = puesto === lista.length;
    /* Los de las once son más que los que tienen cifra de camas por persona. */
    const total = HOSP.cuantos(D, S);
    const conCifra = total === lista.length ? '' : ' de los ' + letra(lista.length) + ' con cifra';
    $('#hospital-txt').textContent = 'De los ' + letra(total) + ' hospitales públicos de las ' + letra(IDS_TODAS().length) +
      ' ciudades, el de Parla es ' + (ultimo ? 'el que menos camas tiene por persona' : 'el ' + puesto + '.º en camas por persona') +
      conCifra + '. ' +
      (misma ? ''
        : a.por1000 == null ? ''
        : 'Con las camas por persona ' + del_(a.corto) + ', el Infanta Cristina tendría ' +
          entero(Math.round(a.por1000 * r.pob / 1000)) + ' camas; tiene ' + entero(r.camas) + '.');
    const fuentesH = [[D.fuentes[ic.fuenteId].t, D.fuentes[ic.fuenteId].url],
      ['Población asignada: memoria de 2024 ' + del_(r.corto), S.memorias[r.hid]]].concat(misma ? []
      : [['memoria de 2024 ' + del_(a.corto), S.memorias[a.hid]]]);
    pieFuentes($('#hospital-pie'), 'Camas instaladas, del Catálogo Nacional de Hospitales; población asignada ' +
      fechasPoblacion(S) + ', de la memoria de cada hospital. Las personas asignadas incluyen ' +
      'a los pueblos de alrededor que les tocan. Del Infanta Sofía, el hospital de Alcobendas, el catálogo no da camas; del Rey Juan Carlos, el segundo de Móstoles, ' +
      'no se cuenta la población asignada.',
      fuentesH);

    botones('#hospital-botones', 'hospital', 'El hospital', function () {
      /* Con camas por persona de los dos hospitales, frente a frente; si falta el de la otra ciudad, Parla sola. */
      if (!misma && a.por1000 != null) {
        return {
          pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · El hospital',
          antes: 'Camas del hospital público por cada 1.000 personas que atiende',
          dos: window.CARTEL.frente(NOMBRE, REF, AQUI, function (id) { return num((id === REF ? r : a).por1000, 1); },
            parlaPeor('#hospital-cifras', function (x) { return num(x, 1); }, r.por1000, a.por1000),
            { nota: function (id) { return mayuscula((id === REF ? r : a).corto); } }),
          que: 'camas',
          sub: 'El hospital de Parla tiene ' + entero(r.camas) + ' camas para ' + entero(r.pob) + ' personas; ' + a.corto + ', ' +
            entero(a.camas) + ' para ' + entero(a.pob) + '.',
          cajas: [{ q: 'El Infanta Cristina', v: entero(r.camas) + ' camas para ' + entero(r.pob) + ' personas', ref: true }, cajaFuente(fuentesH)]
        };
      }
      return {
        pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · El hospital',
        antes: 'El hospital de Parla tiene', cifra: entero(r.camas), que: 'camas',
        sub: 'para ' + entero(r.pob) + ' personas. ' + (a.camas != null && a !== r
          ? mayuscula(a.corto) + ' tiene ' + entero(a.camas) + ' para ' + entero(a.pob) + '.' : ''),
        cajas: [{ q: 'El Infanta Cristina', v: entero(r.camas) + ' camas para ' + entero(r.pob) + ' personas', ref: true }, cajaFuente(fuentesH)]
      };
    }, 'Las camas del hospital de Parla y del que le toca a ' + NOMBRE[AQUI]);
  }

  /* ── Lo que le falta al hospital ─────────────────────────────────────
     Las unidades asistenciales que declara el hospital de la otra ciudad y
     el de Parla no (datos/datos.js, «hospitales»), ordenadas de más a menos
     grave. Si la ciudad no tiene hospital, el que le toca. */
  function cartera() {
    const S = window.SANIDAD;
    const caja = $('#cartera');
    const k = S && S.ciudades[AQUI] ? HOSP.cartera(D, S, AQUI) : null;
    if (!k) { if (caja) caja.hidden = true; return; }
    caja.hidden = false;
    const h = k.hospital, duena = k.duena, faltan = k.faltan, solo = k.soloParla, parla = k.parla;
    const graves = k.graves;
    /* En Móstoles la cartera es la de sus dos hospitales juntos. */
    const quien = k.varios > 1 ? 'los ' + letra(k.varios) + ' hospitales de ' + NOMBRE[duena] : h.corto;
    const tiene = k.varios > 1 ? 'tienen' : 'tiene', declara = k.varios > 1 ? 'declaran' : 'declara';
    const de = duena === AQUI ? quien : quien + ' (el que le toca a ' + NOMBRE[AQUI] + ')';
    const unaN = function (n) { return n === 1 ? 'una' : letra(n); };

    $('#cartera-intro').textContent = 'Las especialidades y unidades que declara cada hospital en el registro de la ' +
      'Comunidad de Madrid. Lo que no tiene un hospital hay que ir a buscarlo a otro.';
    const cif = $('#cartera-cifra');
    vaciar(cif);
    cif.appendChild(el('p', 'cartera-cifra__v', String(faltan.length)));
    cif.appendChild(el('p', 'cartera-cifra__que', (faltan.length === 1 ? 'unidad que ' : 'unidades que ') +
      tiene + ' ' + de + ' y el Infanta Cristina no'));

    const t = $('#cartera-tira');
    vaciar(t);
    t.appendChild(tira(parla, faltan.length));
    const ley = el('p', 'marcador__ley');
    ley.setAttribute('aria-hidden', 'true');
    ley.innerHTML = '<span class="ley ley--hay"></span>' + parla + ' unidades en el Infanta Cristina' +
      (faltan.length ? ' <span class="ley ley--hueco"></span>' + faltan.length + ' que no tiene' : '');
    t.appendChild(ley);

    const ul = $('#cartera-huecos');
    vaciar(ul);
    /* En rojo, las de la cabeza de la lista de gravedad (assets/hospitales.js). */
    faltan.forEach(function (u) {
      const li = el('li', 'hueco-nombre' + (k.esGrave(u) ? ' hueco-nombre--grave' : ''));
      li.appendChild(el('span', 'hueco-nombre__m'));
      li.appendChild(el('span', null, u));
      ul.appendChild(li);
    });

    const antes = graves.length
      ? 'En rojo, ' + (graves.length === 1 ? 'la más grave' : 'las ' + letra(graves.length) + ' más graves') +
        ': lo que atiende una urgencia vital o una cirugía compleja. '
      : faltan.length ? ''
      : 'El Infanta Cristina declara todo lo que ' + declara + ' ' + quien + '. ';
    $('#cartera-txt').textContent = antes +
      (solo.length ? (antes ? 'Al revés, el' : 'El') + ' Infanta Cristina declara ' + unaN(solo.length) + ' que ' + quien + ' no: ' +
        listaY(solo.map(function (u) { return u.toLowerCase(); })) + '.' : '') +
      (k.varios > 1 ? ' En ' + NOMBRE[duena] + ' se suman las carteras de sus ' + letra(k.varios) + ' hospitales.' : '');
    botones('#cartera-botones', 'cartera', 'Lo que le falta al hospital', function () {
      const muestra = (graves.length ? graves : faltan).slice(0, 3);
      return {
        pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · Lo que le falta al hospital',
        cifra: String(faltan.length), que: faltan.length === 1 ? 'unidad' : 'unidades',
        sub: 'que ' + tiene + ' ' + quien + ' y el de Parla no.',
        cajas: muestra.map(function (u) { return { q: 'Falta', v: u }; }).concat([cajaFuente([[D.fuentes.sanitarios.t]])])
      };
    }, 'Lo que tiene el hospital que le toca a ' + NOMBRE[AQUI] + ' y el de Parla no');
    pieFuentes($('#cartera-pie'), 'Unidades asistenciales que declara cada hospital. No se cuentan «Otras unidades asistenciales», ' +
      'que no dice qué servicio es, ni el laboratorio clínico y la vacunación, que el Infanta Cristina declara con otros nombres. ' +
      'El orden de gravedad es nuestro, y está en el repositorio.',
      [[D.fuentes.sanitarios.t, D.fuentes.sanitarios.url]]);
  }

  /* La tira de la web: lo que hay en negro y un hueco por lo que falta. */
  function tira(hay, falta) {
    const n = hay + Math.ceil(falta);
    const cont = el('div', 'tira tira--quieta' + (n > 70 ? ' tira--microscopica' : n > 24 ? ' tira--densa' : ''));
    cont.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < hay; i++) cont.appendChild(el('span', 'u'));
    const enteros = Math.floor(falta + 1e-9);
    for (let j = 0; j < enteros; j++) cont.appendChild(el('span', 'u u--hueco'));
    const parte = falta - enteros;
    if (parte > 0.04) {
      const u = el('span', 'u u--hueco u--hueco-parte');
      u.style.setProperty('--parte', (parte * 100).toFixed(1) + '%');
      cont.appendChild(u);
    }
    return cont;
  }

  /* ── El médico de cabecera ────────────────────────────────────────────
     Tarjetas sanitarias por cada plaza de médico de familia y de pediatra
     en los centros de salud de cada ciudad (herramientas/primaria.py). Más
     tarjetas por plaza es más gente para cada médico. */
  function cabecera() {
    const P = window.PRIMARIA;
    const caja = $('#cabecera');
    if (!P || !P.ciudades[REF] || !P.ciudades[AQUI]) { if (caja) caja.hidden = true; return; }
    if (caja) caja.hidden = false;
    const c = function (id) { return P.ciudades[id]; };
    $('#cabecera-txt').textContent = 'La gente que le toca a cada médico de familia en los centros de salud: las tarjetas ' +
      'sanitarias de 14 años o más por cada plaza. Cuantas más, menos tiempo para cada paciente.';
    const cif = $('#cabecera-cifras');
    vaciar(cif);
    [[REF, 'referencia'], [AQUI, 'aqui']].forEach(function (g) {
      const d = el('div', 'tp-cifra');
      d.dataset.quien = g[1];
      d.appendChild(el('p', 'tp-cifra__quien', NOMBRE[g[0]]));
      d.appendChild(el('p', 'tp-cifra__v', entero(c(g[0]).familia)));
      d.appendChild(el('p', 'tp-cifra__que', 'tarjetas sanitarias de 14 años o más por cada médico de familia · ' +
        entero(c(g[0]).medicos) + ' plazas'));
      cif.appendChild(d);
    });
    /* Y la media de la Comunidad, que no depende de la ciudad elegida. */
    cif.classList.add('tp-cifras--tres');
    const m = el('div', 'tp-cifra');
    m.dataset.quien = 'otro';
    m.appendChild(el('p', 'tp-cifra__quien', 'Toda la Comunidad'));
    m.appendChild(el('p', 'tp-cifra__v', entero(P.comunidad.familia)));
    const dif = c(REF).familia - P.comunidad.familia;
    m.appendChild(el('p', 'tp-cifra__que', 'de media; en Parla, ' + (dif === 0 ? 'las mismas tarjetas por médico'
      : entero(Math.abs(dif)) + (dif > 0 ? ' tarjetas más por médico' : ' tarjetas menos por médico'))));
    cif.appendChild(m);
    /* Con las tarjetas por médico de la otra ciudad, cuántos médicos de
       familia tendría Parla: la misma cuenta que el recuento. */
    const tendria = c(REF).tsiAdultos / c(AQUI).familia;
    const faltan = tendria - c(REF).medicos;
    const tt = $('#cabecera-tira');
    vaciar(tt);
    tt.appendChild(tira(c(REF).medicos, faltan > UMBRAL ? faltan : 0));
    const ley = el('p', 'marcador__ley');
    ley.setAttribute('aria-hidden', 'true');
    ley.innerHTML = '<span class="ley ley--hay"></span>' + c(REF).medicos + ' plazas de médico de familia' +
      (faltan > UMBRAL ? ' <span class="ley ley--hueco"></span>' + num(faltan) + ' que faltan' : '');
    tt.appendChild(ley);
    $('#cabecera-faltan-txt').textContent = 'Con la gente que tiene cada médico en ' + NOMBRE[AQUI] + ', Parla tendría ' +
      num(tendria) + ' médicos de familia. Tiene ' + c(REF).medicos + (faltan > UMBRAL ? ': le faltan ' + num(faltan) + '.'
        : faltan < -UMBRAL ? ': tiene ' + num(-faltan) + ' de más.' : ': prácticamente los mismos.');

    const cont = $('#cabecera-listas');
    vaciar(cont);
    [['pediatria', 'Tarjetas de 0 a 13 años por plaza de pediatra']].forEach(function (L) {
      const k = L[0];
      const tope = Math.max.apply(null, IDS_TODAS().map(function (id) { return c(id)[k]; }));
      filasPar(cont, L[1], [['Parla', c(REF)[k], 'referencia'], [NOMBRE[AQUI], c(AQUI)[k], 'aqui'],
        ['Toda la Comunidad de Madrid', P.comunidad[k], 'otro']], tope, entero, 'menos', 'cabecera-' + k);
    });
    /* Pediatría, con su cartel y su vista previa (/getafe/pediatras/). */
    botones('#pediatras-botones', 'pediatras', 'Los pediatras', function () {
      const pu = deMenos(function (id) { return c(id).pediatria; });
      return {
        pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · Los pediatras',
        antes: 'Tarjetas de 0 a 13 años por cada plaza de pediatra',
        dos: [{ quien: NOMBRE[REF], cifra: entero(c(REF).pediatria), rojo: c(REF).pediatria > c(AQUI).pediatria },
          { quien: NOMBRE[AQUI], cifra: entero(c(AQUI).pediatria) }],
        que: 'tarjetas por plaza',
        sub: 'Ordenadas de menos a más tarjetas por plaza, Parla es la ' + pu + '.ª de las ' + letra(IDS_TODAS().length) +
          ' en pediatría.',
        cajas: [{ q: 'Toda la Comunidad de Madrid', v: entero(P.comunidad.pediatria) + ' tarjetas por plaza' },
          { q: 'Fuente', v: P.fuentes.plantilla[0].replace(' · ', ', ') + '; ' + P.fuentes.tarjetas[0].replace(' · ', ', ') + '.' }]
      };
    }, 'Los pediatras en Parla y en ' + NOMBRE[AQUI], 'cabecera-pediatria');
    $('#cabecera-cuenta').textContent = 'Ordenadas de menos a más tarjetas por plaza, Parla es la ' +
      deMenos(function (id) { return c(id).familia; }) + '.ª de las ' + letra(IDS_TODAS().length) + ' en medicina de familia y la ' +
      deMenos(function (id) { return c(id).pediatria; }) + '.ª en pediatría.';
    botones('#cabecera-botones', 'cabecera', 'El médico de cabecera', function () {
      return {
        pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · El médico de cabecera',
        antes: 'Tarjetas sanitarias de 14 años o más por cada plaza de médico de familia',
        dos: window.CARTEL.frente(NOMBRE, REF, AQUI, function (id) { return entero(c(id).familia); },
          parlaPeor('#cabecera-cifras', entero, c(REF).familia, c(AQUI).familia)),
        que: 'tarjetas por médico',
        cajas: [{ q: 'Pediatría en Parla', v: entero(c(REF).pediatria) + ' tarjetas por plaza', ref: true },
          { q: 'Pediatría en ' + NOMBRE[AQUI], v: entero(c(AQUI).pediatria) + ' tarjetas por plaza' },
          cajaFuente([P.fuentes.plantilla, P.fuentes.tarjetas])]
      };
    }, 'El médico de cabecera en Parla y en ' + NOMBRE[AQUI]);
    pieFuentes($('#cabecera-pie'), 'Se cuentan las plazas de la plantilla del Servicio Madrileño de Salud a ' +
      fechaLarga(P.fechaPlantilla) + '; una plaza puede estar vacante. Las tarjetas son de ' + P.anioTarjetas +
      ': donde haya más vecinos desde entonces, hoy habrá más tarjetas por plaza. Entran los centros de salud de cada ' +
      'término, que pueden atender también a vecinos de al lado.', [P.fuentes.plantilla, P.fuentes.tarjetas]);
  }

  /* ── Piezas comunes: cifras grandes y clasificación de las once ─────── */

  /* Dos cifras grandes, Parla y la otra, como en infraestructura.html. */
  function cifrasPar(cont, valor, que) {
    vaciar(cont);
    [[REF, 'referencia'], [AQUI, 'aqui']].forEach(function (g) {
      const d = el('div', 'tp-cifra');
      d.dataset.quien = g[1];
      d.appendChild(el('p', 'tp-cifra__quien', NOMBRE[g[0]]));
      d.appendChild(el('p', 'tp-cifra__v', valor(g[0])));
      d.appendChild(el('p', 'tp-cifra__que', que(g[0])));
      cont.appendChild(d);
    });
  }

  /* Las once, de más a menos: Parla en azul, la elegida en tinta, las demás
     apagadas. Devuelve el puesto de Parla. */
  function clasificacion(ul, valor, fmt) {
    vaciar(ul);
    const ids = IDS_TODAS().slice().sort(function (x, y) { return valor(y) - valor(x); });
    const tope = valor(ids[0]) || 1;
    ids.forEach(function (id) {
      const li = el('li', 'mun__fila');
      li.setAttribute('data-quien', id === REF ? 'referencia' : id === AQUI ? 'aqui' : 'otro');
      li.appendChild(el('span', 'mun__q', NOMBRE[id]));
      li.appendChild(el('span', 'mun__v', fmt(valor(id))));
      const b = el('span', 'mun__barra');
      const i = el('i');
      i.style.width = (valor(id) / tope * 100).toFixed(1) + '%';
      b.appendChild(i);
      li.appendChild(b);
      ul.appendChild(li);
    });
    return ids.indexOf(REF) + 1;
  }
  function puestoDe(p, total) {
    return p === 1 ? 'la primera' : p === total ? 'la última' : p === total - 1 ? 'la penúltima' : 'la ' + p + '.ª';
  }

  /* ── Después del instituto ────────────────────────────────────────────
     Quién tiene campus universitario público y conservatorio profesional
     (los del recuento), y los alumnos de FP pública por cada 100 jóvenes. */
  function indDe(id) { return D.indicadores.find(function (i) { return i.id === id; }); }
  function despues() {
    const uni = indDe('universidad'), con = indDe('conservatorio'), fp = indDe('fp');
    const tiene = function (ind, id) { return ind.datos[id].n > 0; };
    const cuantos = function (id) { return (tiene(uni, id) ? 1 : 0) + (tiene(con, id) ? 1 : 0); };
    const m = $('#despues-matriz');
    vaciar(m);
    const tabla = el('table', 'matriz__t');
    const cab = el('tr');
    ['', 'Campus universitario público', 'Conservatorio profesional'].forEach(function (t) { cab.appendChild(el('th', null, t)); });
    const thead = el('thead'); thead.appendChild(cab); tabla.appendChild(thead);
    const tb = el('tbody');
    IDS_TODAS().slice().sort(function (x, y) {
      return (cuantos(y) - cuantos(x)) || NOMBRE[x].localeCompare(NOMBRE[y], 'es');
    }).forEach(function (id) {
      const tr = el('tr');
      tr.dataset.quien = id === REF ? 'referencia' : id === AQUI ? 'aqui' : 'otro';
      tr.appendChild(el('th', null, NOMBRE[id]));
      [uni, con].forEach(function (ind) {
        const td = el('td');
        const si = tiene(ind, id);
        const marca = el('span', 'matriz__m' + (si ? '' : ' matriz__m--no'));
        marca.setAttribute('aria-label', si ? (ind.datos[id].lista || [])[0] || 'Sí' : 'No');
        marca.setAttribute('role', 'img');
        if (si) marca.title = (ind.datos[id].lista || []).join(' · ');
        td.appendChild(marca);
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    tabla.appendChild(tb);
    m.appendChild(tabla);
    const nUni = IDS_TODAS().filter(function (id) { return tiene(uni, id); }).length;
    const nCon = IDS_TODAS().filter(function (id) { return tiene(con, id); }).length;
    /* «Getafe tiene uno: …», «Pinto tampoco» (si Parla no lo tiene) o «Pinto no». */
    const suyo = function (ind) {
      return tiene(ind, AQUI) ? NOMBRE[AQUI] + ' tiene uno: ' + ind.datos[AQUI].lista[0].replace(' · ', ', ') + '.'
        : NOMBRE[AQUI] + (tiene(ind, REF) ? ' no.' : ' tampoco.');
    };
    const once = letra(IDS_TODAS().length);
    $('#despues-txt').textContent =
      (tiene(uni, REF) ? 'Parla tiene campus universitario público, como otras ' + letra(nUni - 1) + '. '
        : 'Parla no tiene campus universitario público: lo tienen ' + letra(nUni) + ' de las ' + once + '. ') + suyo(uni) + ' ' +
      (tiene(con, REF) ? 'Tiene conservatorio profesional de música, como otras ' + letra(nCon - 1) + '. '
        : (tiene(uni, REF) ? 'No tiene' : 'Tampoco tiene') + ' conservatorio profesional de música: lo tienen ' + letra(nCon) + '. ') +
      suyo(con);

    /* La FP pública, por cada 100 jóvenes de 12 a 17 años. */
    const base = D.BASES[fp.base];
    const v = function (id) { return fp.datos[id].n / base.valores[id] * 100; };
    cifrasPar($('#fp-cifras'), function (id) { return num(v(id), 1); }, function (id) {
      return 'alumnos de FP pública por cada 100 chicos y chicas de 12 a 17 años · ' + entero(fp.datos[id].n) + ' alumnos';
    });
    const p = clasificacion($('#fp-filas'), v, function (x) { return num(x, 1); });
    const tendria = v(AQUI) / 100 * base.valores[REF];
    $('#fp-txt').textContent = 'Parla es ' + puestoDe(p, IDS_TODAS().length) + ' de las ' + letra(IDS_TODAS().length) +
      ' en alumnos de FP pública. ' + (tendria > fp.datos[REF].n
        ? 'Con la proporción de ' + NOMBRE[AQUI] + ', tendría ' + entero(Math.round(tendria)) + ' alumnos; tiene ' +
          entero(fp.datos[REF].n) + '.'
        : 'Con la proporción de ' + NOMBRE[AQUI] + ', tendría menos: ' + entero(Math.round(tendria)) + '.');
    botones('#fp-botones', 'fp', 'La FP pública', function () {
      return {
        pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · La FP pública',
        antes: 'Alumnos de FP pública por cada 100 chicos y chicas de 12 a 17 años',
        dos: window.CARTEL.frente(NOMBRE, REF, AQUI, function (id) { return num(v(id), 1); },
          parlaPeor('#fp-cifras', function (x) { return num(x, 1); }, v(REF), v(AQUI))),
        que: 'alumnos de FP',
        sub: 'Parla tiene ' + entero(fp.datos[REF].n) + ' para ' + entero(base.valores[REF]) + ' jóvenes. ' + NOMBRE[AQUI] + ' tiene ' +
          entero(fp.datos[AQUI].n) + ' para ' + entero(base.valores[AQUI]) + '.',
        cajas: [{ q: 'Parla', v: puestoDe(p, IDS_TODAS().length) + ' de las ' + letra(IDS_TODAS().length), ref: true },
          { q: 'Y en Parla', v: (uni.datos[REF].n ? 'con' : 'sin') + ' campus universitario público' },
          cajaFuente([[D.fuentes[fp.fuenteId].t], [D.fuentes[base.fuenteId].t]])]
      };
    }, 'La FP pública en Parla y en ' + NOMBRE[AQUI]);
    pieFuentes($('#despues-pie'), 'Campus y conservatorios dentro de cada término; alumnos de FP presencial en centros públicos, ' +
      'donde se estudia, contra los jóvenes de 12 a 17 años del padrón.',
      [[D.fuentes[uni.fuenteId].t, D.fuentes[uni.fuenteId].url], [D.fuentes[con.fuenteId].t, D.fuentes[con.fuenteId].url],
        [D.fuentes[fp.fuenteId].t, D.fuentes[fp.fuenteId].url], [D.fuentes[base.fuenteId].t, D.fuentes[base.fuenteId].url]]);
  }

  /* ── Música, idiomas y artes ──────────────────────────────────────── */
  function artes() {
    const ind = indDe('artes');
    const pob = D.BASES.total.valores;
    const v = function (id) { return ind.datos[id].n / pob[id] * 1000; };
    cifrasPar($('#artes-cifras'), function (id) { return num(v(id), 1); }, function (id) {
      return 'alumnos por cada 1.000 vecinos · ' + entero(ind.datos[id].n) + ' alumnos';
    });
    const p = clasificacion($('#artes-filas'), v, function (x) { return num(x, 1); });
    const tendria = v(AQUI) / 1000 * pob[REF];
    $('#artes-txt').textContent = 'Parla es ' + puestoDe(p, IDS_TODAS().length) + ' de las ' + letra(IDS_TODAS().length) + '. ' +
      'Con la proporción de ' + NOMBRE[AQUI] + ', estudiarían música, idiomas o artes en Parla ' +
      entero(Math.round(tendria)) + ' personas; lo hacen ' + entero(ind.datos[REF].n) + '.';
    botones('#artes-botones', 'artes', 'Música, idiomas y artes', function () {
      return {
        pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · Música, idiomas y artes',
        antes: 'Alumnos de música, idiomas y artes',
        dos: window.CARTEL.frente(NOMBRE, REF, AQUI, function (id) { return num(v(id), 1); },
          parlaPeor('#artes-cifras', function (x) { return num(x, 1); }, v(REF), v(AQUI))),
        que: 'por cada 1.000 vecinos',
        sub: 'En Parla estudian ' + entero(ind.datos[REF].n) + ' de ' + entero(D.BASES.total.valores[REF]) + ' vecinos. En ' +
          NOMBRE[AQUI] + ', ' + entero(ind.datos[AQUI].n) + ' de ' + entero(D.BASES.total.valores[AQUI]) + '.',
        cajas: [{ q: 'Parla', v: puestoDe(p, IDS_TODAS().length) + ' de las ' + letra(IDS_TODAS().length), ref: true },
          cajaFuente([[D.fuentes[ind.fuenteId].t], [D.fuentes[D.BASES.total.fuenteId].t]])]
      };
    }, 'La música, los idiomas y las artes en Parla y en ' + NOMBRE[AQUI]);
    pieFuentes($('#artes-pie'), 'Mide alumnos matriculados y suma lo autonómico (escuelas oficiales de idiomas, conservatorios) ' +
      'con lo municipal (escuelas de música y danza).', [[D.fuentes[ind.fuenteId].t, D.fuentes[ind.fuenteId].url]]);
  }

  /* ── Colegios e institutos: lo que hay en Parla y lo que tendría ─────── */
  function escuelas() {
    const cont = $('#hay-listas');
    vaciar(cont);
    ['escuelas-infantiles', 'colegios', 'institutos'].forEach(function (k) {
      const ind = indDe(k);
      const base = D.BASES[ind.base];
      const hay = ind.datos[REF].n;
      const tendria = ind.datos[AQUI].n / base.valores[AQUI] * base.valores[REF];
      const falta = tendria - hay;
      const h = el('h3', 'espera__h', ind.titulo);
      h.id = 'hay-' + k;
      cont.appendChild(h);
      cont.appendChild(tira(hay, falta > UMBRAL ? falta : 0));
      const ley = el('p', 'marcador__ley');
      ley.setAttribute('aria-hidden', 'true');
      ley.innerHTML = '<span class="ley ley--hay"></span>' + hay + ' en Parla' +
        (falta > UMBRAL ? ' <span class="ley ley--hueco"></span>' + num(falta) + ' que faltan' : '');
      cont.appendChild(ley);
      cont.appendChild(el('p', 'tp-nota tp-nota--corta', 'Con la proporción de ' + NOMBRE[AQUI] + ', Parla tendría ' +
        num(tendria) + ' para sus ' + entero(base.valores[REF]) + ' ' + base.etiqueta + '. Tiene ' + hay +
        (falta > UMBRAL ? ': le faltan ' + num(falta) + '.' : falta < -UMBRAL ? ': tiene ' + num(-falta) + ' de más.' : ': prácticamente los mismos.')));
      if (hayFicha(k)) {
        const ir = el('a', 'hay__ir', 'Ver los nombres en el recuento');
        ir.href = (RUTAS ? RAIZ_WEB : 'index.html') + '?ir=ind-' + k + '#' + AQUI;
        cont.appendChild(ir);
      }
    });
  }

  /* ── La escuela infantil ─────────────────────────────────────────────
     Quién se queda sin plaza en la pública de 0 a 2 años, en el proceso
     de admisión, y cuántos niños van a ella (herramientas/infantil.py). */
  function infantil() {
    const I = window.INFANTIL;
    const caja = $('#infantil');
    if (!I || !I.ciudades[REF] || !I.ciudades[AQUI]) { if (caja) caja.hidden = true; return; }
    if (caja) caja.hidden = false;
    const c = function (id) { return I.ciudades[id]; };
    const frase = function (id) {
      return entero(c(id).solicitudes) + ' solicitudes y ' + entero(c(id).admitidos) + ' admitidos; sin plaza, unos ' +
        entero(c(id).sinPlaza) + ', ' + num(c(id).pctSinPlaza, 1) + ' de cada 100';
    };
    $('#infantil-txt').textContent = 'Cuántos niños de 0 a 2 años van a una escuela infantil pública, y cuántas familias ' +
      'que la piden se quedan sin plaza.';
    /* En grande, los niños que van; debajo, los que se quedan sin plaza. */
    cifrasPar($('#infantil-cifras'), function (id) { return num(c(id).matriculadosPor100, 1); }, function (id) {
      return 'de cada 100 niños de 0 a 2 años van a una escuela infantil pública · ' + entero(c(id).matriculados) + ' niños';
    });
    const cont = $('#infantil-listas');
    vaciar(cont);
    const todas = IDS_TODAS();
    [['pctSinPlaza', 'De cada 100 solicitudes, sin plaza', 'menos', 'infantil-sin-plaza']].forEach(function (L) {
      const k = L[0];
      const tope = Math.max.apply(null, todas.map(function (id) { return c(id)[k]; }));
      filasPar(cont, L[1], [['Parla', c(REF)[k], 'referencia'], [NOMBRE[AQUI], c(AQUI)[k], 'aqui']], tope,
        function (v) { return num(v, 1); }, L[2], L[3]);
    });
    $('#infantil-cuenta').textContent = 'De las ' + letra(todas.length) + ', Parla es la ' +
      deMenos(function (id) { return c(id).pctSinPlaza; }) + '.ª que menos solicitudes deja sin plaza. En Parla se presentan ' +
      num(c(REF).solicitudesPor100, 0) + ' solicitudes por cada 100 niños de 0 a 2 años; en ' + NOMBRE[AQUI] + ', ' +
      num(c(AQUI).solicitudesPor100, 0) + '.';
    botones('#infantil-botones', 'infantil', 'La escuela infantil', function () {
      return {
        pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · La escuela infantil',
        antes: 'Niños de 0 a 2 años que van a una escuela infantil pública, curso ' + I.cursoMatricula,
        dos: window.CARTEL.frente(NOMBRE, REF, AQUI, function (id) { return num(c(id).matriculadosPor100, 1); },
          parlaPeor('#infantil-cifras', function (x) { return num(x, 1); }, c(REF).matriculadosPor100, c(AQUI).matriculadosPor100)),
        que: 'de cada 100 niños',
        cajas: [{ q: 'Parla, sin plaza en la admisión ' + I.cursoAdmision, v: num(c(REF).pctSinPlaza, 1) + ' de cada 100 solicitudes', ref: true },
          { q: NOMBRE[AQUI] + ', sin plaza en la admisión ' + I.cursoAdmision, v: num(c(AQUI).pctSinPlaza, 1) + ' de cada 100 solicitudes' },
          cajaFuente([I.fuentes.buscador, fuenteEdades()])]
      };
    }, 'La escuela infantil en Parla y en ' + NOMBRE[AQUI]);
    pieFuentes($('#infantil-pie'), 'Solicitudes y sin plaza: proceso ordinario de admisión del curso ' + I.cursoAdmision +
      '. Sin plaza es una estimación: las solicitudes no admitidas menos las que entraron desde la ' +
      'lista de otra escuela de la ciudad. Solo cuenta el proceso ordinario: no están los niños que siguen del curso anterior ni ' +
      'las familias que no piden plaza. Niños en la escuela infantil pública: matriculados en el curso ' + I.cursoMatricula +
      ', contra los niños de 0 a 2 años del padrón a ' + padronEdades() + '.', [I.fuentes.buscador, fuenteEdades()]);
  }


  /* ── La discapacidad ──────────────────────────────────────────────────
     Plazas de la red pública (centros públicos y concertados) en cada
     ciudad, del registro de centros de la Comunidad, y colegios de
     educación especial (herramientas/discapacidad.py). Cada cosa, contra
     quien la usa: la discapacidad intelectual, contra quien la tiene
     reconocida; la atención temprana, contra los niños de 0 a 5 años; la
     salud mental (en sanidad.html), contra los vecinos de 18 a 64; los
     colegios (en educacion.html), contra los de 3 a 17. Nada suma al
     recuento. */
  const X_ = function () { return window.DISCAPACIDAD.ciudades; };
  const INTEL = { base: function (id) { return X_()[id].intelectual; }, por: 100,
    baseTxt: 'personas con discapacidad intelectual reconocida', baseCorto: 'personas' };
  const PIE_INTEL = 'Personas con discapacidad intelectual o trastorno del desarrollo reconocida, de todas las edades.';
  const DIS = {
    residencia: Object.assign({ k: 'residencial', titulo: 'Dónde vivir',
      enlace: 'Dónde vivir con discapacidad intelectual en Parla y en ',
      intro: 'Las residencias y las viviendas con apoyo para personas con discapacidad intelectual que no viven con su familia.' }, INTEL),
    dia: Object.assign({ k: 'dia', titulo: 'El centro de día',
      enlace: 'Los centros de día para la discapacidad intelectual en Parla y en ',
      intro: 'Los centros de día atienden durante el día a personas con discapacidad intelectual que necesitan apoyo continuo y duermen en casa.' }, INTEL),
    ocupacional: Object.assign({ k: 'ocupacional', titulo: 'El centro ocupacional',
      enlace: 'Los centros ocupacionales en Parla y en ',
      intro: 'Los centros ocupacionales dan talleres y formación a adultos con discapacidad intelectual que no tienen un empleo.' }, INTEL),
    temprana: { k: 'temprana', titulo: 'La atención temprana',
      base: function (id) { return X_()[id].ninos0a5; }, por: 1000, baseTxt: 'niños de 0 a 5 años', baseCorto: 'niños',
      enlace: 'La atención temprana en Parla y en ',
      intro: 'Los centros de atención temprana tratan a niños de 0 a 5 años con un trastorno del desarrollo o con riesgo de tenerlo: estimulación, fisioterapia, logopedia.' },
    mental: { k: 'mental', titulo: 'La salud mental', base: adultos, por: 10000, baseTxt: 'vecinos de 18 a 64 años', baseCorto: 'vecinos',
      enlace: 'La red de salud mental en Parla y en ',
      intro: 'La red de atención social a personas con enfermedad mental grave: residencias y pisos supervisados, centros de día y centros de rehabilitación psicosocial y laboral.' },
    especial: { k: 'especial', titulo: 'La educación especial', unidad: 'alumnos', m: true,
      ninguno: 'ningún alumno de educación especial',
      base: escolares, por: 1000, baseTxt: 'niños y jóvenes de 3 a 17 años', baseCorto: 'niños y jóvenes',
      lista: 'Los colegios de educación especial de ',
      enlace: 'La educación especial en Parla y en ',
      intro: 'Los alumnos que estudian en educación especial, en un colegio específico o en un aula de educación especial ' +
        'dentro de un colegio ordinario, porque necesitan más apoyo del que da una clase ordinaria. Debajo, los colegios específicos.',
      pie: function (X) {
        return ['Alumnos de educación especial en centros públicos y concertados, donde estudian, en el curso ' + X.cursoEspecial +
          '. Los colegios, públicos y concertados, en alta. Tienen también alumnos de otras ciudades, y de hasta 21 años. ' +
          'Niños y jóvenes de 3 a 17 años a ' + padronEdades() + '.',
          [X.fuentes.alumnos, X.fuentes.colegios, fuenteEdades()]];
      } },
    tea: { k: 'tea', titulo: 'Las aulas TEA', unidad: 'aulas', pocos: true,
      base: escolares, por: 10000, baseTxt: 'niños y jóvenes de 3 a 17 años', baseCorto: 'niños y jóvenes',
      enlace: 'Las aulas TEA en Parla y en ',
      intro: 'Las aulas de apoyo para alumnos con trastorno del espectro autista dentro de colegios e institutos ordinarios: ' +
        'pasan parte del día en ellas y el resto en su clase.',
      pie: function (X) {
        return ['Aulas de apoyo de los centros de atención preferente para alumnado con TEA, públicos y concertados, en el ' +
          'término de cada ciudad, según la lista de la Comunidad de Madrid. Niños y jóvenes de 3 a 17 años a ' + padronEdades() + '.',
          [X.fuentes.tea, fuenteEdades()]];
      } },
    ppme: { k: 'ppme', titulo: 'La FP de modalidad especial', unidad: 'programas', m: true, pocos: true,
      base: function (id) { return D.BASES.secundaria.valores[id]; }, por: 10000, baseTxt: 'chicos y chicas de 12 a 17 años',
      baseCorto: 'chicos y chicas',
      enlace: 'La FP de modalidad especial en Parla y en ',
      intro: 'Los programas profesionales de modalidad especial: dos cursos de formación para un oficio, para alumnos con ' +
        'discapacidad que no pueden seguir la FP Básica y no tienen el título de la ESO, desde los 16 años y hasta los 21. ' +
        'Cada programa es un grupo pequeño, de hasta 15 alumnos.',
      pie: function (X) {
        return ['Programas de la oferta del curso ' + X.cursoPpme + ', la última que ha publicado la Comunidad de Madrid, en el ' +
          'término de cada ciudad; cada perfil cuenta como un programa. Se cuentan contra los chicos y chicas de 12 a 17 años, ' +
          'que son quienes llegarán a ellos.', [X.fuentes.ppme, fuenteEdades()]];
      } }
  };
  /* Los niños y jóvenes de 3 a 17 años. */
  function escolares(id) { return D.BASES.primaria.valores[id] + D.BASES.secundaria.valores[id]; }
  /* Los vecinos de 18 a 64 años: todos menos los tramos de edad que ya se usan. */
  function adultos(id) {
    const E = D.contexto.edades;
    return E.tramos.reduce(function (t, x) { return t - x.valores[id]; }, E.total[id]);
  }
  function seccionDis(clave) {
    const X = window.DISCAPACIDAD, cfg = DIS[clave];
    const unidad = cfg.unidad || 'plazas';
    const sing = unidad.replace(/s$/, '');
    const de = function (k) { return entero(k) + ' ' + (k === 1 ? sing : unidad); };
    const c = function (id) { return X.ciudades[id]; };
    const cuantos = function (id) { return c(id)[cfg.k][unidad]; };
    const base = cfg.base, por = cfg.por;
    const v = function (id) { return cuantos(id) / base(id) * por; };
    const dec = function (x) { return num(x, x === 0 ? 0 : 1); };
    /* Cuando son pocos, «tendría 2,6» dice más que redondear. */
    const n = function (x) { return cfg.pocos ? num(x) : entero(Math.round(x)); };
    /* «ninguna plaza», «ningún programa», «ningún alumno de educación especial». */
    const ninguno = cfg.ninguno || (cfg.m ? 'ningún ' : 'ninguna ') + sing;

    $('#' + clave + '-txt').textContent = cfg.intro;
    cifrasPar($('#' + clave + '-cifras'), function (id) { return dec(v(id)); }, function (id) {
      return unidad + ' por cada ' + entero(por) + ' ' + cfg.baseTxt + ' · ' + de(cuantos(id)) + ' para ' +
        entero(base(id)) + (cfg.baseCorto ? ' ' + cfg.baseCorto : '');
    });
    const tendria = v(AQUI) / por * base(REF);
    const igual = cuantos(REF) > 0 && Math.abs(tendria - cuantos(REF)) < 0.5;
    $('#' + clave + '-nota').textContent = (cuantos(REF) === 0 ? 'Parla no tiene ' + ninguno + '. ' : '') +
      (cuantos(AQUI) === 0 ? NOMBRE[AQUI] + (cuantos(REF) === 0 ? ' tampoco.' : ' no tiene ' + ninguno + '.')
        : 'Con la proporción de ' + NOMBRE[AQUI] + ', Parla tendría ' + (igual
          ? 'prácticamente ' + (cfg.m ? 'los mismos' : 'las mismas') + ': ' + n(tendria) + '; tiene ' + entero(cuantos(REF)) + '.'
          : n(tendria) + ' ' + unidad + (cuantos(REF) === 0 ? '.'
            : tendria < cuantos(REF) ? ', menos de ' + (cfg.m ? 'los ' : 'las ') + entero(cuantos(REF)) + ' que tiene.'
            : '; tiene ' + entero(cuantos(REF)) + '.')));

    const p = clasificacion($('#' + clave + '-filas'), v, dec);
    const todas = IDS_TODAS();
    const ceros = todas.filter(function (id) { return cuantos(id) === 0; });
    $('#' + clave + '-cuenta').textContent = cuantos(REF) === 0
      ? (ceros.length === 1 ? 'Parla es la única de las ' + letra(todas.length) + ' sin ' + ninguno + '.'
        : 'Parla es una de las ' + letra(ceros.length) + ' sin ' + ninguno + ', con ' +
          listaY(ceros.filter(function (id) { return id !== REF; }).map(function (id) { return NOMBRE[id]; })) + '.')
      : 'Parla es ' + puestoDe(p, todas.length) + ' de las ' + letra(todas.length) + '.' + (function () {
        /* La ciudad elegida ya va en la nota de arriba: aquí, las demás. */
        const otras = ceros.filter(function (id) { return id !== AQUI; });
        if (!otras.length) return '';
        return ' ' + listaY(otras.map(function (id) { return NOMBRE[id]; })) +
          (cuantos(AQUI) === 0 ? (otras.length === 1 ? ' tampoco tiene ' : ' tampoco tienen ')
            : (otras.length === 1 ? ' no tiene ' : ' no tienen ')) + ninguno + '.';
      })();

    /* Lo que hay en Parla, a la vista; lo de la otra ciudad, plegado. */
    const cont = $('#' + clave + '-centros');
    vaciar(cont);
    const lista = function (id) { return c(id)[cfg.k].centros; };
    const nombres = function (id) {
      const ul = el('ul', 'nombres');
      lista(id).forEach(function (x) {
        const li = el('li', 'nombre');
        li.appendChild(el('span', 'nombre__m'));
        li.appendChild(el('span', 'nombre__t', x[0]));
        li.appendChild(el('span', 'nombre__p', (x[1] == null ? '' : de(x[1]) + ' · ') + x[2]));
        ul.appendChild(li);
      });
      return ul;
    };
    /* Con más de seis, también plegado: si no, la lista tapa la sección. */
    if (lista(REF).length > 6) {
      const detP = el('details', 'plegable');
      detP.appendChild(el('summary', null, (cfg.lista || 'Los centros de ') + 'Parla'));
      detP.appendChild(nombres(REF));
      cont.appendChild(detP);
    } else if (lista(REF).length) {
      cont.appendChild(el('p', 'nombres__rot', (cfg.lista || 'Los centros de ') + 'Parla'));
      cont.appendChild(nombres(REF));
    }
    if (lista(AQUI).length) {
      const det = el('details', 'plegable');
      det.appendChild(el('summary', null, (cfg.lista || 'Los centros de ') + NOMBRE[AQUI]));
      det.appendChild(nombres(AQUI));
      cont.appendChild(det);
    }

    const pies = {
      mental: ['Vecinos de 18 a 64 años a ' + padronEdades() + '.', [fuenteEdades()]],
      temprana: ['Niños de 0 a 5 años a 1 de enero de ' + X.anioPadron + '.', [X.fuentes.ninos]]
    };
    /* Las fuentes del pie, que son también las de la caja «Fuente» del cartel. */
    let fuentesPie;
    if (cfg.pie) {
      const pp = cfg.pie(X);
      fuentesPie = pp[1];
      pieFuentes($('#' + clave + '-pie'), pp[0], fuentesPie);
    } else {
      const pie = pies[clave] || [PIE_INTEL, [X.fuentes.reconocidas]];
      fuentesPie = [X.fuentes.registro].concat(pie[1]);
      pieFuentes($('#' + clave + '-pie'), 'Plazas autorizadas en centros públicos o con plazas concertadas, en el término de cada ' +
        'ciudad. Las adjudica la Comunidad de Madrid y atienden también a gente de otras ciudades. ' + pie[0], fuentesPie);
    }

    botones('#' + clave + '-botones', clave, cfg.titulo, function () {
      return {
        pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · ' + cfg.titulo,
        antes: mayuscula(unidad) + ' por cada ' + entero(por) + ' ' + cfg.baseTxt,
        dos: window.CARTEL.frente(NOMBRE, REF, AQUI, function (id) { return dec(v(id)); },
          parlaPeor('#' + clave + '-cifras', dec, v(REF), v(AQUI))),
        que: unidad,
        sub: 'Parla tiene ' + de(cuantos(REF)) + ' para ' + entero(base(REF)) + (cfg.baseCorto ? ' ' + cfg.baseCorto : '') + '; ' +
          NOMBRE[AQUI] + ', ' + de(cuantos(AQUI)) + ' para ' + entero(base(AQUI)) + '.',
        cajas: [{ q: 'Parla', v: cuantos(REF) === 0 && ceros.length === 1 ? 'la única de las ' + letra(todas.length) + ' sin ' + ninguno
          : puestoDe(p, todas.length) + ' de las ' + letra(todas.length), ref: true }, cajaFuente(fuentesPie)]
      };
    }, cfg.enlace + NOMBRE[AQUI]);
  }

  /* Cuánta gente tiene reconocida una discapacidad en cada ciudad, por cada
     1.000 vecinos: el punto de partida, sin «más» ni «menos» mejor. */
  function personas() {
    const X = window.DISCAPACIDAD, c = function (id) { return X.ciudades[id]; };
    const pob = D.BASES.total.valores;
    const v = function (id) { return c(id).total / pob[id] * 1000; };
    const vi = function (id) { return c(id).intelectual / pob[id] * 1000; };
    const jov = function (id) { return c(id).menos65 / c(id).total * 100; };
    $('#personas-txt').textContent = 'Las personas a las que la Comunidad de Madrid ha reconocido una discapacidad, ' +
      'de cualquier tipo y edad, por cada 1.000 vecinos.';
    cifrasPar($('#personas-cifras'), function (id) { return num(v(id), 1); }, function (id) {
      return 'personas con discapacidad reconocida por cada 1.000 vecinos · ' + entero(c(id).total) + ' personas';
    });
    clasificacion($('#personas-filas'), v, function (x) { return num(x, 1); });
    const cont = $('#personas-listas');
    vaciar(cont);
    const topeI = Math.max.apply(null, IDS_TODAS().map(vi));
    filasPar(cont, 'Con discapacidad intelectual o trastorno del desarrollo, por cada 1.000 vecinos',
      [['Parla · ' + entero(c(REF).intelectual) + ' personas', vi(REF), 'referencia'],
        [NOMBRE[AQUI] + ' · ' + entero(c(AQUI).intelectual) + ' personas', vi(AQUI), 'aqui']], topeI,
      function (x) { return num(x, 1); }, null, 'personas-intelectual');
    $('#personas-cuenta').textContent = 'De las personas con discapacidad reconocida, en Parla ' + num(jov(REF), 0) +
      ' de cada 100 tienen menos de 65 años; en ' +
      NOMBRE[AQUI] + ', ' + num(jov(AQUI), 0) + '. Ordenadas de más a menos personas con discapacidad intelectual ' +
      'reconocida por vecino, Parla es ' + puestoDe(deMenos(function (id) { return -vi(id); }), IDS_TODAS().length) +
      ' de las ' + letra(IDS_TODAS().length) + '.';
    botones('#personas-botones', 'personas', 'Cuánta gente', function () {
      return {
        pre: 'Parla frente a ' + NOMBRE[AQUI] + ' · Cuánta gente',
        antes: 'Personas con discapacidad reconocida',
        dos: [{ quien: NOMBRE[REF], cifra: num(v(REF), 1) }, { quien: NOMBRE[AQUI], cifra: num(v(AQUI), 1) }],
        que: 'por cada 1.000 vecinos',
        sub: 'En total, ' + entero(c(REF).total) + ' personas en Parla y ' + entero(c(AQUI).total) + ' en ' + NOMBRE[AQUI] + '.',
        cajas: [{ q: 'Fuente', v: X.fuentes.reconocidas[0].replace(' · ', ', ') + '; ' +
          D.fuentes[D.BASES.total.fuenteId].t.replace(' · ', ', ') + '.' }]
      };
    }, 'Cuánta gente tiene una discapacidad reconocida en Parla y en ' + NOMBRE[AQUI]);
    pieFuentes($('#personas-pie'), 'Personas valoradas por los Centros Base de la Comunidad de Madrid, a 31 de diciembre de ' +
      X.anio + ', contra los vecinos del padrón.',
      [X.fuentes.reconocidasEdad, X.fuentes.reconocidas, [D.fuentes[D.BASES.total.fuenteId].t, D.fuentes[D.BASES.total.fuenteId].url]]);
  }

  /* ── Volver a estudiar y la orientación ─────────────────────────────
     Quién tiene en su término una UFIL, un CEPA y los equipos de orientación
     de la Comunidad (del directorio de centros educativos). Son uno o dos
     por ciudad y atienden a una zona, así que se dice si los hay, sin
     cocientes, como el campus y el conservatorio. */
  /* La cabecera dice qué es, y debajo la sigla oficial: [clave, qué es, sigla]. */
  const ORIENTA = [['ufil', 'Jóvenes sin la ESO', 'UFIL'], ['cepa', 'Adultos', 'CEPA'], ['eoep', 'Orientación'],
    ['eoepTemprana', 'Atención temprana']];
  function orientacion() {
    const X = window.DISCAPACIDAD, o = function (id) { return X.ciudades[id].orientacion; };
    const cuantos = function (id) { return ORIENTA.filter(function (k) { return o(id)[k[0]].length; }).length; };
    const m = $('#orientacion-matriz');
    vaciar(m);
    const tabla = el('table', 'matriz__t');
    const cab = el('tr');
    cab.appendChild(el('th', null, ''));
    ORIENTA.forEach(function (k) {
      const th = el('th', null, k[1]);
      if (k[2]) th.appendChild(el('span', 'matriz__sigla', '(' + k[2] + ')'));
      cab.appendChild(th);
    });
    const thead = el('thead'); thead.appendChild(cab); tabla.appendChild(thead);
    const tb = el('tbody');
    IDS_TODAS().slice().sort(function (x, y) {
      return (cuantos(y) - cuantos(x)) || NOMBRE[x].localeCompare(NOMBRE[y], 'es');
    }).forEach(function (id) {
      const tr = el('tr');
      tr.dataset.quien = id === REF ? 'referencia' : id === AQUI ? 'aqui' : 'otro';
      tr.appendChild(el('th', null, NOMBRE[id]));
      ORIENTA.forEach(function (k) {
        const td = el('td');
        const lista = o(id)[k[0]];
        const marca = el('span', 'matriz__m' + (lista.length ? '' : ' matriz__m--no'));
        marca.setAttribute('role', 'img');
        marca.setAttribute('aria-label', lista.length ? lista.join(', ') : 'No');
        if (lista.length) marca.title = lista.join(' · ');
        td.appendChild(marca);
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    tabla.appendChild(tb);
    m.appendChild(tabla);
    const con = function (k) { return IDS_TODAS().filter(function (id) { return o(id)[k].length; }); };
    const ufil = con('ufil'), cepa = con('cepa');
    const tiene = function (id, k) { return o(id)[k].length > 0; };
    const total = IDS_TODAS().length, once = letra(total);
    const otras = function (n) { return n === 1 ? 'otra' : 'otras ' + letra(n); };
    const sedes = [];
    if (tiene(REF, 'eoep')) sedes.push('un equipo de orientación general');
    if (tiene(REF, 'eoepTemprana')) sedes.push(sedes.length ? 'uno de atención temprana' : 'un equipo de atención temprana');
    $('#orientacion-txt').textContent = (tiene(REF, 'ufil')
      ? 'Parla tiene una UFIL, ' + o(REF).ufil[0] + (ufil.length === 1 ? ': es la única de las ' + once
        : ': ' + (ufil.length * 2 < total ? 'solo ' : '') + 'la tienen ' + letra(ufil.length) + ' de las ' + once) +
        (tiene(AQUI, 'ufil') ? '; ' + NOMBRE[AQUI] + ', también. ' : '; ' + NOMBRE[AQUI] + ', no. ')
      : 'Parla no tiene UFIL. ') +
      (tiene(REF, 'cepa') ? (cepa.length === 1 ? 'Es la única con CEPA. ' : 'Tiene CEPA, como ' + otras(cepa.length - 1) + '. ')
        : 'No tiene CEPA. ') +
      (sedes.length ? 'En Parla ' + (sedes.length > 1 ? 'tienen' : 'tiene') + ' su sede ' + listaY(sedes) + '.' : '');
    pieFuentes($('#orientacion-pie'), 'Centros dados de alta en el directorio de la Comunidad de Madrid, en el término de cada ' +
      'ciudad. Las UFIL y los CEPA reciben también a gente de otras ciudades, y cada equipo de orientación atiende a los ' +
      'colegios de una zona que puede abarcar varias.', [window.DISCAPACIDAD.fuentes.colegios]);
  }

  function discapacidad() {
    if (!window.DISCAPACIDAD) return;
    ['residencia', 'dia', 'ocupacional', 'temprana', 'especial', 'tea', 'ppme'].forEach(seccionDis);
    personas();
  }

  /* ── Pintar ───────────────────────────────────────────────────────── */

  const TITULO = { sanidad: 'La sanidad de', educacion: 'La educación de', inclusion: 'La inclusión en' }[PAGINA];
  function golpe() {
    const n = $('#golpe');
    if (!n) return;
    vaciar(n);
    if (PAGINA === 'sanidad' && window.SANIDAD && window.SANIDAD.ciudades[REF] && window.SANIDAD.ciudades[AQUI]) {
      const r = hospitalDe(REF), a = hospitalDe(AQUI);
      /* En escritorio, la misma cifra en grande a la derecha del titular. */
      const dato = $('#portada-dato');
      if (dato) {
        vaciar(dato);
        dato.appendChild(el('p', 'portada__dato-v', num(r.por1000, 1)));
        dato.appendChild(el('p', 'portada__dato-que', 'camas por cada 1.000 personas que atiende el hospital de Parla'));
        if (a !== r && a.por1000 != null) {
          dato.appendChild(el('p', 'portada__dato-otra', mayuscula(a.corto) + ': ' + num(a.por1000, 1)));
        }
      }
      n.appendChild(document.createTextNode('El hospital de Parla tiene '));
      n.appendChild(el('b', 'parla', num(r.por1000, 1) + ' camas por cada 1.000 personas'));
      /* «el Severo Ochoa» no dice de dónde es: se añade la ciudad. */
      const deQuien = a.corto.indexOf(NOMBRE[AQUI].split(' ')[0]) >= 0 ? ''
        : a.duena === AQUI ? ', el de ' + NOMBRE[AQUI] : ', el que le toca a ' + NOMBRE[AQUI];
      /* Y en palabras, cuántas veces las del de Parla (assets/palabras.js). */
      const enPalabras = a !== r && a.por1000 != null && r.por1000 > 0 && window.PALABRAS
        ? window.PALABRAS.veces(a.por1000 / r.por1000) : null;
      /* La otra ciudad, también en negrita: su cifra y la comparación en palabras. */
      if (a !== r && a.por1000 != null) {
        n.appendChild(document.createTextNode(' que atiende; '));
        n.appendChild(el('b', 'otra', a.corto + deQuien + ', ' + num(a.por1000, 1) + (enPalabras ? ': ' + enPalabras : '')));
        n.appendChild(document.createTextNode('.'));
      } else n.appendChild(document.createTextNode(' que atiende.'));
    } else if (PAGINA === 'educacion') {
      const fp = indDe('fp'), base = D.BASES[fp.base];
      const v = function (id) { return fp.datos[id].n / base.valores[id] * 100; };
      const uni = indDe('universidad');
      n.appendChild(document.createTextNode('Parla ' + (uni.datos[REF].n ? 'tiene' : 'no tiene') + ' campus universitario público, y en FP pública tiene '));
      n.appendChild(el('b', 'parla', num(v(REF), 1) + ' alumnos por cada 100 jóvenes'));
      n.appendChild(document.createTextNode('. '));
      n.appendChild(el('b', 'otra', NOMBRE[AQUI] + ', ' + num(v(AQUI), 1)));
      n.appendChild(document.createTextNode('.'));
      const dato = $('#portada-dato');
      if (dato) {
        vaciar(dato);
        dato.appendChild(el('p', 'portada__dato-v', num(v(REF), 1)));
        dato.appendChild(el('p', 'portada__dato-que', 'alumnos de FP pública por cada 100 jóvenes de 12 a 17 años en Parla'));
        dato.appendChild(el('p', 'portada__dato-otra', NOMBRE[AQUI] + ': ' + num(v(AQUI), 1)));
      }
    } else if (PAGINA === 'inclusion' && window.DISCAPACIDAD) {
      const X = window.DISCAPACIDAD.ciudades, r = X[REF], a = X[AQUI];
      const plazas = function (n, conNombre) {
        return n === 0 ? 'ninguna' + (conNombre ? ' plaza' : '') : entero(n) + (conNombre ? (n === 1 ? ' plaza' : ' plazas') : '');
      };
      const enDos = function (x) {
        return plazas(x.residencial.plazas, true) + ' en residencias y ' + plazas(x.dia.plazas, x.residencial.plazas === 0) +
          ' en centros de día';
      };
      n.appendChild(document.createTextNode('En Parla hay ' + entero(r.intelectual) + ' personas con discapacidad intelectual reconocida, y '));
      n.appendChild(el('b', 'parla', r.residencial.plazas === 0 && r.dia.plazas === 0
        ? 'ninguna plaza para ellas en una residencia ni en un centro de día' : enDos(r)));
      n.appendChild(document.createTextNode('. ' + NOMBRE[AQUI] + ', con ' + entero(a.intelectual) + ', tiene '));
      n.appendChild(el('b', 'otra', enDos(a)));
      n.appendChild(document.createTextNode('.'));
      const dato = $('#portada-dato');
      if (dato) {
        vaciar(dato);
        dato.appendChild(el('p', 'portada__dato-v', entero(r.residencial.plazas)));
        dato.appendChild(el('p', 'portada__dato-que', 'plazas en residencias para personas con discapacidad intelectual en Parla'));
        dato.appendChild(el('p', 'portada__dato-otra', NOMBRE[AQUI] + ': ' + entero(a.residencial.plazas)));
      }
    }
  }
  function comun() {
    $('#sel-texto').textContent = NOMBRE[AQUI];
    /* Los nombres largos («Majadahonda») van más pequeños para caber en un móvil. */
    document.querySelector('.portada__titulo .t3').dataset.largo = NOMBRE[AQUI].length > 9 ? '1' : '0';
    document.querySelectorAll('[data-aqui]').forEach(function (n) { n.textContent = NOMBRE[AQUI]; });
    const vuelta = RUTAS ? RAIZ_WEB + AQUI + '/' : 'index.html#' + AQUI;
    document.querySelectorAll('.js-volver').forEach(function (a) { a.href = vuelta; });
    document.title = (PAGINA === 'inclusion' ? TITULO + ' Parla y en '
      : TITULO + ' Parla y ' + TITULO.replace(/ de$/, '').toLowerCase() + ' de ') + NOMBRE[AQUI] + ' · ' + D.NOMBRE_WEB;
  }
  function pintar() {
    comun();
    golpe();
    if (PAGINA === 'sanidad') { hay(); hospital(); cartera(); cabecera(); espera(); if (window.DISCAPACIDAD) seccionDis('mental'); }
    if (PAGINA === 'educacion') { despues(); artes(); escuelas(); infantil(); if (window.DISCAPACIDAD) { ['especial', 'tea', 'ppme'].forEach(seccionDis); orientacion(); } }
    if (PAGINA === 'inclusion') discapacidad();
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
  window.addEventListener('hashchange', function () {
    const h = (location.hash || '').replace('#', '');
    if (valida(h) && h !== AQUI) { sel.value = h; sel.dispatchEvent(new Event('change')); }
  });
  if (window.CIUDAD_ELEGIDA) enlace();
  pintar();
})();
