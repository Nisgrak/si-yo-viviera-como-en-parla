/* ═══════════════════════════════════════════════════════════════════════
   PARLA, A LA COLA · la cuenta
   Todo lo que decide qué se pierde, qué se gana y cuánto suma la portada.
   Sin nada de pantalla: lo usan la web (app.js) y el build
   (herramientas/compartir.mjs), que escribe la cifra de cada ciudad en su
   vista previa. Una sola cuenta, así que no pueden decir cosas distintas.
   ═══════════════════════════════════════════════════════════════════════ */

(function (raiz) {
  'use strict';

  /* Por debajo de este umbral la diferencia es ruido, no una pérdida */
  const UMBRAL = 0.15;

  /* Casi todos los indicadores cuentan cosas; el verde mide superficie. */
  function esSuperficie(c) { return c.ind.medida === 'superficie'; }

  /* Por debajo del umbral es empate. En superficie, 0,15 m² no significa nada:
     el umbral es un 2 % de lo que hay. */
  function umbral(c) { return esSuperficie(c) ? c.n * 0.02 : UMBRAL; }

  function comparar(D, AQUI) {
    const REF = D.REFERENCIA;
    const calculados = D.indicadores.map(function (ind) {
      const a = ind.datos[AQUI];
      const b = ind.datos[REF];
      const base = D.BASES[ind.base || 'total'];
      const baseA = base.valores[AQUI];
      const baseB = base.valores[REF];
      const equivalente = (b.n / baseB) * baseA;
      const delta = a.n - equivalente;              /* > 0 se pierde */
      const total = D.BASES.total.valores;
      const deltaTotal = a.n - (b.n / total[REF]) * total[AQUI];
      /* La superficie se lee por habitante, no por cada 100.000. */
      const por = ind.medida === 'superficie' ? 1 : base.por;
      return {
        ind: ind, base: base, baseA: baseA, baseB: baseB,
        n: a.n, nRef: b.n, lista: a.lista,
        equivalente: equivalente, delta: delta, deltaTotal: deltaTotal,
        pct: a.n > 0 ? delta / a.n : 0,
        por: por,
        tasaA: (a.n / baseA) * por,
        tasaB: (b.n / baseB) * por
      };
    });

    /* Por la parte de lo que hay que se pierde: quedarse sin la única
       universidad pesa más que perder 3 institutos de 13. */
    const perdidas = calculados
      .filter(function (c) { return c.delta > umbral(c); })
      .sort(function (x, y) {
        const ax = x.ind.enTotal === false ? 1 : 0;
        const ay = y.ind.enTotal === false ? 1 : 0;
        return (ax - ay) || (y.pct - x.pct) || (y.delta - x.delta);
      });

    const ganancias = calculados.filter(function (c) { return c.delta < -umbral(c); })
      .sort(function (x, y) { return x.delta - y.delta; });
    const empates = calculados.filter(function (c) { return Math.abs(c.delta) <= umbral(c); });
    /* La cartera del hospital entra en las listas como una ficha más. */
    const k = cartera(D, AQUI);
    if (k.delta > 0) perdidas.push(k);
    else if (k.delta < 0) ganancias.push(k);
    /* Las ganancias, como las pérdidas: primero lo que suma y, detrás, lo que
       no, junto a lo de su misma área. */
    ganancias.sort(function (x, y) {
      const ax = x.ind.enTotal === false ? 1 : 0;
      const ay = y.ind.enTotal === false ? 1 : 0;
      return (ax - ay) || (ax ? x.ind.grupo.localeCompare(y.ind.grupo, 'es') : 0) ||
        (x.delta - y.delta);
    });

    const TOTAL = perdidas.filter(function (c) { return c.ind.enTotal !== false; })
      .reduce(function (s, c) { return s + c.delta; }, 0);
    /* Lo que se gana, en las mismas unidades que el total. No se le resta: la
       portada da lo que se pierde, y esto va al lado para que no se esconda. */
    const GANADO = -ganancias.reduce(function (t, c) {
      return t + (c.ind.enTotal === false ? 0 : c.delta);
    }, 0);
    return {
      calculados: calculados, perdidas: perdidas, ganancias: ganancias, empates: empates,
      TOTAL: TOTAL, GANADO: GANADO
    };
  }

  /* La cartera del hospital va como una ficha de Sanidad, pero no sale de la
     tasa por habitante: un hospital no se reparte. Se compara qué unidades
     asistenciales declara uno y no el otro. Tiene la forma de un cálculo para
     que la recorran las mismas listas, el recuento y el cartel. */
  const CARTERA = {
    id: 'hospital', medida: 'cartera', enTotal: false, gen: 'f',
    grupo: 'Sanidad', titulo: 'Servicios del hospital público',
    mide: 'unidades asistenciales', fuenteId: 'sanitarios',
    nota: 'Un hospital no se reparte por habitante, así que aquí se comparan las unidades ' +
      'asistenciales que el Registro de Centros Sanitarios de la Comunidad de Madrid declara en ' +
      'cada uno. Algunas diferencias menores pueden deberse a cómo declara cada centro su cartera. ' +
      'No se cuentan «Otras unidades asistenciales», que no dice qué servicio es, ni el laboratorio ' +
      'clínico y la vacunación, que el hospital de Parla declara con otros nombres.'
  };

  function cartera(D, AQUI) {
    const REF = D.REFERENCIA;
    const fuera = D.hospitales.noComparables;
    const vale = function (u) { return fuera.indexOf(u) < 0; };
    const h = D.hospitales[AQUI];
    /* De más a menos grave, que es lo que decide qué cabe en el cartel. */
    const orden = D.hospitales.gravedad || [];
    const puesto = function (u) { const i = orden.indexOf(u); return i < 0 ? orden.length : i; };
    const caen = h.faltanEnReferencia.filter(vale).sort(function (x, y) {
      return (puesto(x) - puesto(y)) || x.localeCompare(y, 'es');
    });
    const nuevas = h.faltanAqui.filter(vale);
    const delta = caen.length ? caen.length : -nuevas.length;
    /* Del total solo se quita lo que la ciudad declara: lo que Parla no tiene. */
    const n = h.unidades ? h.unidades - (h.faltanEnReferencia.length - caen.length) : 0;
    return {
      ind: CARTERA, n: n, nRef: D.hospitales[REF].unidades,
      lista: caen, nuevas: nuevas, delta: delta,
      pct: n > 0 ? delta / n : 0
    };
  }

  /* ── Parla en el centro ──────────────────────────────────────────────
     La misma cuenta, mirada desde Parla: con la proporción de OTRA, cuántos
     equipamientos tendría Parla y cuántos le faltan.
       lo que tendría = servicios(otra) / base(otra) × base(Parla)
       falta          = lo que tendría − servicios(Parla)
     Es comparar() con los papeles cambiados, con nombres que no dejan dudas
     de quién es quién. La cartera del hospital va aparte: allí se compara qué
     unidades declara cada uno, y eso no depende de quién mida a quién. */
  function faltan(D, OTRA) {
    const PARLA = D.REFERENCIA;
    const r = comparar(Object.assign({}, D, { REFERENCIA: OTRA }), PARLA);
    const leer = function (c) {
      return {
        ind: c.ind, base: c.base, por: c.por,
        parla: c.n, otra: c.nRef, lista: c.lista,
        baseParla: c.baseA, baseOtra: c.baseB,
        tasaParla: c.tasaA, tasaOtra: c.tasaB,
        tendria: c.equivalente,
        falta: -c.delta,                       /* > 0 le falta a Parla */
        faltaTotal: -c.deltaTotal,
        /* La parte de lo que le correspondería que no tiene: no tener
           ninguna estación de Metro pesa más que tener 28 farmacias de 43. */
        pct: c.equivalente > 0 ? -c.delta / c.equivalente : 0
      };
    };
    const cuenta = function (c) { return c.ind.enTotal !== false; };
    const noCartera = function (c) { return c.ind.medida !== 'cartera'; };
    const falta = r.ganancias.filter(noCartera).map(leer);
    const sobra = r.perdidas.filter(noCartera).map(leer);
    const empates = r.empates.map(leer);

    /* Del hospital: lo que la otra declara y Parla no, y al revés. */
    const fuera = D.hospitales.noComparables;
    const vale = function (u) { return fuera.indexOf(u) < 0; };
    const h = D.hospitales[OTRA];
    const orden = D.hospitales.gravedad || [];
    const puesto = function (u) { const i = orden.indexOf(u); return i < 0 ? orden.length : i; };
    const leFaltan = h.faltanEnReferencia.filter(vale).sort(function (x, y) {
      return (puesto(x) - puesto(y)) || x.localeCompare(y, 'es');
    });
    const soloParla = h.faltanAqui.filter(vale);
    /* Como en cartera(): del total de cada uno se quita lo que no se compara. */
    const otra = h.unidades ? h.unidades - (h.faltanEnReferencia.length - leFaltan.length) : 0;
    const parla = D.hospitales[PARLA].unidades - (h.faltanAqui.length - soloParla.length);
    const hospital = {
      ind: CARTERA, nombre: h.nombre, frase: h.frase, plural: !!h.plural,
      parla: parla, otra: otra,
      lista: leFaltan, soloParla: soloParla,
      falta: leFaltan.length ? leFaltan.length : -soloParla.length,
      pct: otra ? leFaltan.length / otra : 0
    };
    if (hospital.falta > 0) falta.push(hospital);
    else if (hospital.falta < 0) sobra.push(hospital);

    falta.sort(function (x, y) {
      const ax = cuenta(x) ? 0 : 1, ay = cuenta(y) ? 0 : 1;
      return (ax - ay) || (y.pct - x.pct) || (y.falta - x.falta);
    });
    sobra.sort(function (x, y) {
      const ax = cuenta(x) ? 0 : 1, ay = cuenta(y) ? 0 : 1;
      return (ax - ay) || (x.falta - y.falta);
    });
    const suma = function (l) {
      return l.filter(cuenta).reduce(function (t, c) { return t + c.falta; }, 0);
    };
    /* Lo que hay en Parla, en las mismas unidades que el total. */
    const tiene = D.indicadores.filter(function (i) { return i.enTotal !== false; })
      .reduce(function (t, i) { return t + i.datos[PARLA].n; }, 0);
    return {
      falta: falta, sobra: sobra, empates: empates,
      TOTAL: suma(falta), SOBRA: -suma(sobra), TIENE: tiene
    };
  }

  /* ── Cómo se escribe una ficha ───────────────────────────────────────
     Las cifras y el titular de cada ficha del recuento. Los usan app.js, que
     las pinta, y compartir.mjs, que las escribe en la vista previa de cada
     ficha: una sola forma de redondear y de decir el hueco. */
  function entero(n) { return n.toLocaleString('es-ES', { useGrouping: true }); }
  /* useGrouping explícito: el formato es-ES por defecto deja los cuatro
     dígitos sin punto («1345») y aquí conviven cifras de tres y de seis. */
  function num(n, dec) {
    if (dec === undefined) dec = Math.abs(n - Math.round(n)) < 0.05 ? 0 : 1;
    return n.toLocaleString('es-ES',
      { useGrouping: true, minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  /* Dos decimales sobre 281 es ruido; sobre 1,45 es información. */
  function numTasa(v) { return num(v, v >= 100 ? 0 : v >= 10 ? 1 : 2); }
  /* Una superficie, en la unidad que se lea: kilómetros cuadrados, hectáreas o
     metros, según el tamaño. `redonda` quita los decimales, para el cartel. */
  function unidadSuperficie(m2) { return m2 >= 1000000 ? 'km2' : m2 >= 10000 ? 'ha' : 'm2'; }
  /* `unidad` fuerza una unidad, para que dos cifras de una misma frase vayan
     en la misma. Entre cifra y unidad, espacio duro: no se parten de línea. */
  function enSuperficie(m2, redonda, unidad) {
    const u = unidad || unidadSuperficie(m2);
    if (u === 'km2') return num(m2 / 1000000, redonda ? 1 : 2) + ' km²';
    if (u === 'ha') return num(m2 / 10000, redonda ? 0 : 1) + ' ha';
    return entero(Math.round(m2)) + ' m²';
  }
  /* La cuenta de una ficha de superficie, con las tres cifras en la unidad de lo que falta (o sobra) y la
     diferencia hecha con las cifras ya redondeadas: «tendría 3,76 − tiene 1,51 = 2,25», no 2,24. */
  function cuentaSuperficie(c) {
    const u = unidadSuperficie(Math.abs(c.falta));
    const f = u === 'km2' ? 1000000 : u === 'ha' ? 10000 : 1, dec = u === 'km2' ? 2 : u === 'ha' ? 1 : 0, e = Math.pow(10, dec);
    const t = Math.round(c.tendria / f * e), p = Math.round(c.parla / f * e);
    const texto = function (n) {
      const x = Math.abs(n) / e;
      return (u === 'm2' ? entero(x) : num(x, dec)) + ' ' + (u === 'km2' ? 'km²' : u === 'ha' ? 'ha' : 'm²');
    };
    return { unidad: u, tendria: texto(t), parla: texto(p), falta: texto(t - p) };
  }
  /* Las personas van sin decimal: «1.097 alumnos», no 1.096,7. */
  function enPersonas(c) { return c.ind && c.ind.mide === 'alumnos'; }
  function cantidad(c, v, dec) {
    if (esSuperficie(c)) return enSuperficie(v);
    return num(v, dec === undefined && enPersonas(c) ? 0 : dec);
  }
  const NINGUNO = { f: 'ninguna', m: 'ninguno' };

  /* El titular de una ficha, en HTML (la cifra en su <span class="cifra">).
     c: una ficha de faltan(); modo: 'falta' o 'sobra'; ctx: { nombre: la otra
     ciudad, deFuera: su hospital no está en su término }. */
  function titularFicha(c, modo, ctx) {
    const i = c.ind;
    const sobra = modo === 'sobra';
    if (i.medida === 'cartera') {
      return sobra
        ? 'Tiene <span class="cifra">' + c.soloParla.length + '</span> <span class="resto">' +
          (c.otra ? 'unidades que no ' + (c.plural ? 'tienen ' : 'tiene ') + (c.frase || 'el ' + c.nombre)
            : 'unidades ' + (ctx.deFuera ? 'en su término, ' : '') + 'donde ' + ctx.nombre +
              ' no tiene hospital público') + '</span>'
        : 'Le faltan <span class="cifra">' + c.lista.length + '</span> <span class="resto">' +
          'unidades que sí ' + (c.plural ? 'tienen ' : 'tiene ') + (c.frase || 'el ' + c.nombre) + '</span>';
    }
    const g = i.gen || 'm';
    if (sobra) {
      return 'Tiene <span class="cifra">' + (esSuperficie(c) ? cuentaSuperficie(c).falta : cantidad(c, -c.falta)) + '</span> <span class="resto">' +
        (c.otra === 0 ? (i.id === 'camas' && ctx.deFuera ? 'en su término, ' : '') +
          'donde ' + ctx.nombre + ' no tiene ' + NINGUNO[g] : 'más de ' +
        (g === 'f' ? 'las' : 'los') + ' que le tocarían') + '</span>';
    }
    if (esSuperficie(c)) {
      /* Las dos cifras en la misma unidad, la de lo que falta. */
      const cu = cuentaSuperficie(c), u = cu.unidad;
      return 'Le faltan <span class="cifra">' + cu.falta + '</span> <span class="resto">' +
        'a ' + (c.parla ? (u === 'ha' ? 'las ' : 'los ') + cu.parla + ' que tiene'
          : 'lo que tiene') + '</span>';
    }
    if (c.parla === 0) {
      /* Singular solo con exactamente una: con decimales va en plural. */
      return 'No tiene <span class="cifra cifra--palabra">' + NINGUNO[g] + '</span> ' +
        '<span class="resto">y le ' + (num(c.tendria) === '1' ? 'correspondería' : 'corresponderían') + ' ' +
        num(c.tendria) + '</span>';
    }
    return 'Le faltan <span class="cifra">' + cantidad(c, c.falta) + '</span> <span class="resto">a ' +
      (c.parla === 1 ? (g === 'f' ? 'la única' : 'el único')
        : (g === 'f' ? 'las ' : 'los ') + entero(c.parla)) + ' que tiene</span>';
  }

  /* Lo que enseñan las dos columnas de la ficha: la ley («Por cada 100.000
     habitantes») y la tasa de cada ciudad con su redondeo. La cartera del
     hospital no tiene tasa: se comparan unidades. */
  function tasasFicha(c) {
    if (c.ind.medida === 'cartera') {
      return { ley: 'Unidades asistenciales que se comparan', parla: String(c.parla), otra: String(c.otra) };
    }
    const sup = esSuperficie(c);
    return {
      ley: sup ? 'Metros cuadrados por habitante' : 'Por cada ' + entero(c.por) + ' ' + c.base.etiqueta,
      parla: sup ? num(c.tasaParla, 1) : numTasa(c.tasaParla),
      otra: sup ? num(c.tasaOtra, 1) : numTasa(c.tasaOtra)
    };
  }

  /* Las fichas que pinta la portada para una ciudad, en su orden: las que le
     faltan (las del recuento y las de fuera) y donde Parla tiene más. */
  function fichas(D, OTRA) {
    const r = faltan(D, OTRA);
    return r.falta.map(function (c) { return { c: c, modo: 'falta' }; })
      .concat(r.sobra.map(function (c) { return { c: c, modo: 'sobra' }; }));
  }

  const CALCULO = {
    comparar: comparar, faltan: faltan, UMBRAL: UMBRAL, esSuperficie: esSuperficie, umbral: umbral,
    fichas: fichas, titularFicha: titularFicha, tasasFicha: tasasFicha,
    formato: { entero: entero, num: num, numTasa: numTasa, enSuperficie: enSuperficie, unidadSuperficie: unidadSuperficie, cuentaSuperficie: cuentaSuperficie, cantidad: cantidad }
  };
  if (typeof module === 'object' && module.exports) module.exports = CALCULO;
  else raiz.CALCULO = CALCULO;
})(typeof window !== 'undefined' ? window : globalThis);
