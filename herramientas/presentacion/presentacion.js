/* La pobreza en Parla · las diapositivas.
   Las cifras de la web salen de datos/*.js (DATOS, ECONOMIA, VIVIENDA,
   CONTEXTO); las nuevas, de datos-nuevos.js (NUEVOS). Aquí solo se cuentan
   puestos, se hacen cocientes y se dibuja. */

(function () {
  'use strict';

  const D = window.DATOS, E = window.ECONOMIA, V = window.VIVIENDA, C = window.CONTEXTO, N = window.NUEVOS;
  const NB = ' ';
  /* Con quién se compara Parla en toda la presentación: las ciudades del sur
     metropolitano. Se cambia aquí, en una línea. */
  const CIUDADES = ['parla', 'getafe', 'leganes', 'fuenlabrada', 'mostoles', 'alcorcon', 'pinto'];
  const IDS = CIUDADES;
  const PALABRA = ['', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];
  const NC = PALABRA[CIUDADES.length];          // «siete»
  const NO = PALABRA[CIUDADES.length - 1];      // «seis»
  const DE_LAS = `de las ${NC} ciudades del sur`;
  const OTRAS = CIUDADES.filter((id) => id !== 'parla');
  const sur = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => CIUDADES.includes(k)));
  const NOMBRE = Object.fromEntries(D.MUNICIPIOS.map((m) => [m.id, m.nombre]));
  const dinero = (id) => D.contexto.dinero.find((x) => x.id === id);
  const indicador = (id) => D.indicadores.find((x) => x.id === id);

  /* ── Formato ─────────────────────────────────────────────────────── */
  function fmt(n, dec = 0) {
    const neg = n < 0;
    const [ent, frac] = Math.abs(n).toFixed(dec).split('.');
    const miles = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '−' : '') + miles + (frac ? ',' + frac : '');
  }
  const pct = (n, dec = 1) => fmt(n, dec) + NB + '%';
  const eur = (n, dec = 0) => fmt(n, dec) + NB + '€';
  const ordinal = (n) => n + '.ª';

  /* Puesto de Parla de mayor a menor (1 = el valor más alto). */
  function puesto(valores, id = 'parla') {
    const orden = Object.entries(sur(valores)).filter(([, v]) => v != null).sort((a, b) => b[1] - a[1]);
    return { pos: orden.findIndex(([k]) => k === id) + 1, de: orden.length, orden };
  }
  function extremo(valores, cual) {
    const { orden } = puesto(valores);
    return cual === 'max' ? orden[0] : orden[orden.length - 1];
  }
  const deCiudades = (f) => Object.fromEntries(IDS.map((id) => [id, f(id)]));
  /* «La cifra más alta de las siete ciudades del sur», «la más baja», o el puesto contado desde arriba. */
  function lugar(valores) {
    const { pos, de } = puesto(valores);
    if (pos === 1) return `La cifra más alta ${DE_LAS}`;
    if (pos === de) return `La cifra más baja ${DE_LAS}`;
    return `La ${ordinal(pos)} de ${de}, de mayor a menor`;
  }
  const lista = (ids) => ids.map((id) => NOMBRE[id]).join(', ').replace(/, ([^,]*)$/, ' y $1');
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  /* ── Gráfico: barras horizontales de las ciudades del sur (+ referencias) ────── */
  function barras(o) {
    const ancho = o.ancho || 860, alto = o.alto || 600;
    const dec = o.dec ?? 1, suf = o.suf || '';
    let filas = Object.entries(sur(o.valores)).map(([id, v]) => ({ id, nombre: NOMBRE[id], v, tipo: id === 'parla' ? 'parla' : 'otra' }));
    for (const r of o.refs || []) filas.push({ id: r.nombre, nombre: r.nombre, v: r.valor, tipo: 'ref' });
    filas.sort((a, b) => b.v - a.v);
    const n = filas.length;
    const fila = alto / n;
    const grueso = Math.min(30, fila * 0.62);
    /* La columna de nombres se ensancha si algún nombre no cabe (Archivo a
       28 px: unos 17 px por letra en negrita y 15 en normal). */
    const ancho1 = (f) => f.nombre.length * (f.tipo === 'otra' ? 15 : 17.5) + 12;
    const etiqueta = Math.max(o.etiqueta || 330, ...filas.map(ancho1));
    const zonaValor = o.zonaValor || 130;
    const max = o.max || Math.max(...filas.map((f) => f.v));
    const escala = (ancho - etiqueta - 16 - zonaValor) / max;
    const x0 = etiqueta + 16;
    let s = `<svg class="graf" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" role="img" aria-label="${esc(o.aria || '')}">`;
    s += `<line x1="${x0}" y1="0" x2="${x0}" y2="${alto}" stroke="#161616" stroke-width="2"/>`;
    filas.forEach((f, i) => {
      const yc = i * fila + fila / 2;
      const w = Math.max(f.v * escala, f.v > 0 ? 3 : 0);
      const color = f.tipo === 'parla' ? 'var(--azul)' : f.tipo === 'ref' ? 'var(--tinta)' : 'var(--gris)';
      const peso = f.tipo === 'otra' ? 400 : 800;
      const colorTxt = f.tipo === 'parla' ? 'var(--azul)' : 'var(--tinta)';
      const y = yc - grueso / 2, r = Math.min(4, w / 2);
      if (w > 0) {
        s += `<path d="M${x0} ${y}h${w - r}a${r} ${r} 0 0 1 ${r} ${r}v${grueso - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - r}z" fill="${color}"` +
          (f.tipo === 'ref' ? ' fill-opacity=".85"' : '') + `><title>${esc(f.nombre)}: ${fmt(f.v, dec)}${suf}</title></path>`;
      }
      s += `<text x="${etiqueta}" y="${yc + 10}" text-anchor="end" font-size="28" font-weight="${peso}" fill="${colorTxt}">${esc(f.nombre)}</text>`;
      s += `<text x="${x0 + w + 12}" y="${yc + 10}" font-size="28" font-weight="${peso}" fill="${colorTxt}" style="font-variant-numeric:tabular-nums">${fmt(f.v, dec)}${suf}</text>`;
    });
    return s + '</svg>';
  }

  /* ── Gráfico: pares Parla | Comunidad por grupos ─────────────────── */
  function pares(o) {
    const ancho = o.ancho || 1000, alto = o.alto || 560, dec = o.dec ?? 1, suf = o.suf || '';
    const g = o.grupos, filaG = alto / g.length, grueso = Math.min(44, filaG * 0.26);
    const etiqueta = o.etiqueta || 250, zonaValor = 150;
    const max = o.max || Math.max(...g.flatMap((x) => [x.parla, x.ref]));
    const escala = (ancho - etiqueta - 20 - zonaValor) / max, x0 = etiqueta + 20;
    let s = `<svg class="graf" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" role="img" aria-label="${esc(o.aria || '')}">`;
    s += `<line x1="${x0}" y1="0" x2="${x0}" y2="${alto}" stroke="#161616" stroke-width="2"/>`;
    g.forEach((x, i) => {
      const ym = i * filaG + filaG / 2;
      s += `<text x="${etiqueta}" y="${ym + 11}" text-anchor="end" font-size="32" font-weight="800" fill="var(--tinta)">${esc(x.nombre)}</text>`;
      [['parla', 'var(--azul)', o.nombreParla || 'Parla'], ['ref', 'var(--tinta)', o.nombreRef || 'Comunidad']].forEach(([k, col, nom], j) => {
        const y = ym - grueso - 2 + j * (grueso + 4), w = x[k] * escala, r = 4;
        s += `<path d="M${x0} ${y}h${w - r}a${r} ${r} 0 0 1 ${r} ${r}v${grueso - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - r}z" fill="${col}"><title>${esc(x.nombre)}, ${nom}: ${fmt(x[k], dec)}${suf}</title></path>`;
        s += `<text x="${x0 + w + 12}" y="${y + grueso / 2 + 11}" font-size="32" font-weight="800" fill="${k === 'parla' ? 'var(--azul)' : 'var(--tinta)'}" style="font-variant-numeric:tabular-nums">${fmt(x[k], dec)}${suf}</text>`;
      });
    });
    return s + '</svg>';
  }

  /* ── Gráfico: columnas por año, Parla y referencia ──────────────── */
  function columnas(o) {
    const ancho = o.ancho || 760, alto = o.alto || 420, dec = o.dec ?? 1, suf = o.suf || '';
    const n = o.anios.length, abajo = 50, arriba = 50;
    const grupo = ancho / n, grueso = Math.min(70, grupo * 0.32);
    const max = o.max || Math.max(...o.parla, ...o.ref);
    const escala = (alto - abajo - arriba) / max, y0 = alto - abajo;
    let s = `<svg class="graf" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" role="img" aria-label="${esc(o.aria || '')}">`;
    s += `<line x1="0" y1="${y0}" x2="${ancho}" y2="${y0}" stroke="#161616" stroke-width="2"/>`;
    o.anios.forEach((a, i) => {
      const xc = i * grupo + grupo / 2;
      [[o.parla[i], 'var(--azul)', -1], [o.ref[i], 'var(--tinta)', 1]].forEach(([v, col, lado]) => {
        const h = v * escala, x = lado < 0 ? xc - grueso - 2 : xc + 2, r = Math.min(4, h / 2);
        if (h > 0) s += `<path d="M${x} ${y0}v-${h - r}a${r} ${r} 0 0 1 ${r} -${r}h${grueso - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - r}z" fill="${col}"/>`;
        s += `<text x="${x + grueso / 2}" y="${y0 - h - 10}" text-anchor="middle" font-size="28" font-weight="800" fill="${col}" style="font-variant-numeric:tabular-nums">${fmt(v, dec)}${suf}</text>`;
      });
      s += `<text x="${xc}" y="${alto - 10}" text-anchor="middle" font-size="28" font-weight="700" fill="var(--tinta)">${a}</text>`;
    });
    return s + '</svg>';
  }

  /* ── Gráfico: líneas de las ciudades del sur, Parla resaltada ────────────────── */
  function lineas(o) {
    /* Parla en azul; las otras del sur, una banda gris del mínimo al máximo de
       cada año; la Comunidad en tinta. Los años sin dato no ocupan sitio:
       se une el anterior con el siguiente con un trazo discontinuo. */
    const ancho = o.ancho || 1700, alto = o.alto || 600, dec = o.dec ?? 2;
    const izq = 70, der = 360, arriba = 46, abajo = 56;
    const [a0, a1] = o.anios;
    const anios = [];
    for (let a = a0; a <= a1; a++) if (o.series.parla[a - a0] != null) anios.push(a);
    const pos = Object.fromEntries(anios.map((a, i) => [a, i]));
    const x = (a) => izq + (pos[a] / (anios.length - 1)) * (ancho - izq - der);
    const y = (v) => arriba + (1 - v / o.max) * (alto - arriba - abajo);
    const val = (id, a) => o.series[id][a - a0];
    const otras = Object.keys(o.series).filter((id) => id !== 'parla');
    const mn = (a) => Math.min(...otras.map((id) => val(id, a)).filter((v) => v != null));
    const mx = (a) => Math.max(...otras.map((id) => val(id, a)).filter((v) => v != null));
    let s = `<svg class="graf" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" role="img" aria-label="${esc(o.aria || '')}">`;
    for (let v = 0; v <= o.max; v += o.paso) {
      s += `<line x1="${izq}" y1="${y(v)}" x2="${ancho - der + 20}" y2="${y(v)}" stroke="${v === 0 ? '#161616' : '#e3e3e3'}" stroke-width="2"/>`;
      s += `<text x="${izq - 16}" y="${y(v) + 10}" text-anchor="end" font-size="28" fill="var(--gris-texto)">${v}</text>`;
    }
    anios.filter((a, i) => !o.cada || i % o.cada === 0 || a === anios[anios.length - 1]).forEach((a) => { s += `<text x="${x(a)}" y="${alto - 14}" text-anchor="middle" font-size="28" fill="var(--gris-texto)">${a}</text>`; });
    /* Corte del eje donde falta un año */
    anios.slice(1).forEach((a, i) => {
      if (a - anios[i] > 1) {
        const xm = (x(a) + x(anios[i])) / 2, yb = y(0);
        s += `<path d="M${xm - 10} ${yb + 10}l8 -20M${xm + 2} ${yb + 10}l8 -20" stroke="#161616" stroke-width="2.5"/>`;
      }
    });
    /* Banda de las otras del sur */
    const arribaB = anios.map((a) => `${x(a).toFixed(1)} ${y(mx(a)).toFixed(1)}`);
    const abajoB = anios.slice().reverse().map((a) => `${x(a).toFixed(1)} ${y(mn(a)).toFixed(1)}`);
    s += `<path d="M${arribaB.join('L')}L${abajoB.join('L')}z" fill="#d6d6d6" fill-opacity=".75"><title>Las otras ${NO}: del mínimo al máximo de cada año</title></path>`;
    /* Comunidad */
    if (o.ref) {
      const pts = o.ref.anios.map((a, i) => `${x(a).toFixed(1)} ${y(o.ref.valor[i]).toFixed(1)}`);
      s += `<path d="M${pts.join('L')}" fill="none" stroke="var(--tinta)" stroke-width="4" stroke-linejoin="round"/>`;
      o.ref.anios.forEach((a, i) => { s += `<circle cx="${x(a)}" cy="${y(o.ref.valor[i])}" r="6" fill="var(--tinta)" stroke="#fff" stroke-width="2"><title>Comunidad ${a}: ${fmt(o.ref.valor[i], dec)}</title></circle>`; });
    }
    /* Parla, con trazo discontinuo sobre el hueco */
    anios.forEach((a, i) => {
      if (!i) return;
      const b = anios[i - 1], hueco = a - b > 1;
      s += `<line x1="${x(b)}" y1="${y(val('parla', b))}" x2="${x(a)}" y2="${y(val('parla', a))}" stroke="var(--azul)" stroke-width="${hueco ? 4 : 7}" stroke-linecap="round"${hueco ? ' stroke-dasharray="2 12"' : ''}/>`;
    });
    anios.forEach((a) => { s += `<circle cx="${x(a)}" cy="${y(val('parla', a))}" r="8" fill="var(--azul)" stroke="#fff" stroke-width="2.5"><title>Parla ${a}: ${fmt(val('parla', a), dec)}</title></circle>`; });
    const ult = anios[anios.length - 1], pri = anios[0];
    const xe = x(ult) + 26;
    s += `<text x="${x(pri) + 22}" y="${y(val('parla', pri)) - 14}" font-size="34" font-weight="800" fill="var(--azul)">${fmt(val('parla', pri), dec)}</text>`;
    /* Etiquetas a la derecha, apiladas sin pisarse: Parla, la banda y la Comunidad. */
    const py = y(val('parla', ult)) - 2;
    const by = Math.max(y((mn(ult) + mx(ult)) / 2) + 10, py + 44);
    s += `<text x="${xe}" y="${py}" font-size="34" font-weight="800" fill="var(--azul)">Parla ${fmt(val('parla', ult), dec)}</text>`;
    s += `<text x="${xe}" y="${by}" font-size="28" fill="var(--gris-texto)">las otras ${NO} del sur,</text>`;
    s += `<text x="${xe}" y="${by + 32}" font-size="28" fill="var(--gris-texto)">de ${fmt(mn(ult), dec)} a ${fmt(mx(ult), dec)}</text>`;
    if (o.ref) {
      const v = o.ref.valor[o.ref.valor.length - 1];
      s += `<text x="${xe}" y="${Math.max(y(v) + 12, by + 80)}" font-size="30" font-weight="800" fill="var(--tinta)">Comunidad ${fmt(v, dec)}</text>`;
    }
    return s + '</svg>';
  }

  /* ── Gráfico: barra partida de la diferencia con la Comunidad ────── */
  function descomp() {
    const d = N.nacionalidad.descomposicion;
    const partes = [
      { v: d.composicion, color: 'var(--gris)', t: 'Parla tiene más población extranjera' },
      { v: d.tasaEspanoles, color: 'var(--azul)', t: 'Españoles: más pobreza que en la Comunidad' },
      { v: d.tasaExtranjeros, color: '#7fa6d9', t: 'Extranjeros: más pobreza que en la Comunidad' }
    ];
    const ancho = 840, alto = 300, barra = 70, total = partes.reduce((a, p) => a + p.v, 0), k = ancho / total;
    let s = `<svg class="graf" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" role="img" aria-label="Reparto de la diferencia con la Comunidad">`;
    let x = 0;
    partes.forEach((p, i) => {
      const w = p.v * k - (i < partes.length - 1 ? 3 : 0);
      s += `<rect x="${x}" y="0" width="${w}" height="${barra}" rx="4" fill="${p.color}"><title>${p.t}: ${fmt(p.v, 1)} puntos</title></rect>`;
      s += `<text x="${x + w / 2}" y="${barra / 2 + 12}" text-anchor="middle" font-size="32" font-weight="800" fill="${i === 1 ? '#fff' : 'var(--tinta)'}">${fmt(p.v, 1)}</text>`;
      const y = barra + 52 + i * 70;
      s += `<rect x="0" y="${y - 22}" width="26" height="26" rx="3" fill="${p.color}"/>`;
      s += `<text x="40" y="${y}" font-size="28" fill="var(--tinta)"><tspan font-weight="800">${fmt(p.v, 1)} puntos</tspan> · ${p.t}</text>`;
      x += p.v * k;
    });
    return s + '</svg>';
  }

  /* ── Piezas de texto ────────────────────────────────────────────── */
  const cifra = (quien, n, clase = '', unidad = '') =>
    `<div class="cifra ${clase}"><span class="cifra__quien">${quien}</span><span class="cifra__n">${n}${unidad ? `<small>${unidad}</small>` : ''}</span></div>`;
  const ficha = (o) => `<div class="ficha ${o.clase || ''}">
      <p class="ficha__que">${o.que}</p>
      <div class="ficha__pares">${o.pares.map((p) => `<span><span class="ficha__n ${p.parla ? 'ficha__n--parla' : ''}">${p.n}${p.u ? `<small>${p.u}</small>` : ''}</span><span class="ficha__quien ${p.parla ? 'ficha__quien--parla' : ''}">${p.quien}</span></span>`).join('')}</div>
      ${o.nota ? `<p class="ficha__nota">${o.nota}</p>` : ''}
    </div>`;

  /* ── Cálculos ───────────────────────────────────────────────────── */
  const nac = N.nacionalidad;
  const imv = N.imv;
  /* IMV frente a la pobreza severa: el mismo cálculo y los mismos datos que la web (economia.js). */
  const imvHab = deCiudades((id) => E.ciudades[id].pobreza.imv.por10000);
  const imvPob = deCiudades((id) => E.ciudades[id].pobreza.imv.por10000 / E.ciudades[id].pobreza.bajo40);
  const imvPobCM = E.pobreza.imv.por10000 / E.pobreza.comunidad.bajo40;
  const pob = dinero('pobreza');
  const pobP = puesto(pob.valores);
  const severaP = puesto(pob.extra.severa);
  const menores = pob.extra.menores;
  const menoresP = puesto(menores);
  const segunda = (valores) => puesto(valores).orden[1];

  const bar = N.barrios;
  const barP = puesto(bar.pct);

  const rentaP = E.ciudades.parla.renta;
  const prestParla = rentaP.fuentes[2] + rentaP.fuentes[3];
  const prestCM = N.fuentesIngreso.comunidad.desempleo + N.fuentesIngreso.comunidad.otrasPrestaciones;

  const paroSeries = deCiudades((id) => E.ciudades[id].trabajo.paro);
  const [pa0, pa1] = E.anios.paro;
  let anosPrimera = 0, anosConDato = 0;
  for (let i = 0; i <= pa1 - pa0; i++) {
    if (paroSeries.parla[i] == null) continue;
    anosConDato++;
    if (IDS.every((id) => paroSeries[id][i] == null || paroSeries[id][i] <= paroSeries.parla[i])) anosPrimera++;
  }
  const siguiente = (i) => {
    const o = IDS.filter((id) => id !== 'parla' && paroSeries[id][i] != null).sort((a, b) => paroSeries[b][i] - paroSeries[a][i]);
    return [o[0], paroSeries.parla[i] - paroSeries[o[0]][i]];
  };
  const [sig0, dist0] = siguiente(0), [sig1, dist1] = siguiente(pa1 - pa0);
  const parcialAnios = Array.from({ length: N.parcial.anios[1] - N.parcial.anios[0] + 1 }, (_, i) => N.parcial.anios[0] + i);
  const parcialUlt = Object.fromEntries(Object.entries(N.parcial.serie).map(([k, v]) => [k, v.at(-1)]));
  const parcialSiempre = parcialAnios.every((_, i) => puesto(Object.fromEntries(Object.entries(N.parcial.serie).map(([k, v]) => [k, v[i]]))).pos === 1);
  const paroUlt = deCiudades((id) => paroSeries[id][pa1 - pa0]);
  const paroMujer = deCiudades((id) => E.ciudades[id].trabajo.paroMujer);
  const puestos = deCiudades((id) => { const p = E.ciudades[id].trabajo.puestos; return p[p.length - 1]; });
  const elementales = deCiudades((id) => E.ciudades[id].ocupacion.pct[8]);
  const estudios = C.estudios.valores;
  const indef = deCiudades((id) => E.ciudades[id].trabajo.indefinidos);

  const vp = V.ciudades.parla;
  const alquilerMes = deCiudades((id) => { const m = V.ciudades[id].alquiler.mes; return m[m.length - 1]; });
  const esfuerzo = deCiudades((id) => V.ciudades[id].alquiler.esfuerzo.pct);
  const hacin = deCiudades((id) => V.ciudades[id].censo.pctHog5en60);
  const avs = deCiudades((id) => V.ciudades[id].avs.por1000);
  const pj = V.partidos.parla, reg = V.region;
  const tasa = (n, p) => (n / p) * 1e5;
  const ultL = pj.total.length - 1;
  const lanzPJ = tasa(pj.total[ultL], pj.pob[ultL]), lanzCM = tasa(reg.total[ultL], reg.pob[ultL]);
  const lanzPJ0 = tasa(pj.total[0], pj.pob[0]), lanzCM0 = tasa(reg.total[0], reg.pob[0]);
  const lanzAnio = V.lanzDesde + ultL;

  const pension = C.pension;
  const penP = puesto(pension.total), penMax = extremo(pension.total, 'max');
  const penMujMax = extremo(pension.mujeres, 'max');
  const ev = N.esperanza.total, evP = puesto(ev), evMax = extremo(ev, 'max');

  const ss = dinero('servicios-sociales');
  const gasto = dinero('gasto');
  const directos = D.contexto.impuestosDirectos;
  const pmp = deCiudades((id) => E.ciudades[id].cuentas.pmp);
  const oficinasSS = indicador('seguridad-social').datos, oficinasAEAT = indicador('hacienda').datos;
  const sinSS = IDS.filter((id) => oficinasSS[id].n === 0).map((id) => NOMBRE[id]);
  const asp = N.convenioASP;
  const aspHab = deCiudades((id) => asp.comunidad[id] / D.BASES.total.valores[id]);
  const aspPob = deCiudades((id) => asp.comunidad[id] / (D.BASES.total.valores[id] * E.ciudades[id].pobreza.bajo60 / 100));
  /* Crecimiento de la población 1991-2021 (Catálogo de Barrios Vulnerables). */
  const crece = deCiudades((id) => E.ciudades[id].pobreza.barrios.analizada);
  const creceP = deCiudades((id) => crece[id][0] ? 100 * (crece[id][3] / crece[id][0] - 1) : null);
  const porPobre = (id) => ss.valores[id] / (pob.valores[id] / 100);

  const fuenteDe = (f) => Array.isArray(f) ? f[0] : f.t;
  const FU = {
    pobreza: 'INE · Atlas de Distribución de Renta de los Hogares (ADRH) 2024, tablas 31102 y 53694. Umbral: 60 % y 40 % de la mediana de España.',
    conprel: fuenteDe(D.fuentes.conprel)
  };

  /* ── Las diapositivas ───────────────────────────────────────────── */
  const ballena = document.getElementById('svg-ballena').innerHTML;

  const DIAS = [
    {
      clase: 'dia--portada',
      html: `
        <div class="portada__marca"><svg viewBox="31 55 384 256" aria-hidden="true">${ballena}</svg>Parla, a la cola</div>
        <h1 class="portada__titulo">La pobreza<br>en Parla</h1>
        <p class="portada__sub">Lo que dicen los datos</p>
        <p class="portada__linea">Mesa de la pobreza de Parla · diciembre de 2026<br>Datos oficiales del INE, el SEPE, el Ministerio de Hacienda, el Ministerio de Vivienda y la Comunidad de Madrid</p>
        <p class="portada__con">Parla frente a las ciudades del sur metropolitano (${lista(OTRAS)}) y la media de la Comunidad</p>
        <svg class="portada__ballena" viewBox="31 55 384 256" aria-hidden="true">${ballena}</svg>`,
      fuente: `Se compara con ${lista(OTRAS)}, y con la media de la Comunidad de Madrid. Cada cifra lleva su fuente al pie.`,
      guion: ['Datos oficiales y comparables: Parla frente a las ${NO} ciudades del sur y la media de la Comunidad.', 'Primero los hechos; al final, opciones a debatir.'],
      notas: `Acabáis de ver de dónde sale la web. Ahora, lo mismo aplicado a la pobreza: solo datos oficiales, publicados y comparables entre municipios. Todo lo que voy a enseñar compara Parla con la Comunidad de Madrid o con las ${NO} ciudades del sur metropolitano: ${lista(OTRAS)}. Primero los hechos; al final, separadas de los datos, algunas opciones a debatir.`
    },
    {
      ante: '1 · La foto',
      titulo: 'Uno de cada cuatro vecinos vive en riesgo de pobreza',
      html: `
        <div class="col col--izq">
          <div class="frente">
            ${cifra('Parla', fmt(pob.valores.parla, 1), 'cifra--parla', '%')}
            ${cifra('Comunidad', fmt(N.pobreza.bajo60.comunidad, 1), 'cifra--ref', '%')}
          </div>
          <p class="frente__ley">De cada 100 vecinos, los que viven en un hogar con ingresos por debajo del 60${NB}% de la mediana de España.</p>
          <div class="frente" style="margin-top:44px">
            ${cifra('Parla', fmt(pob.extra.severa.parla, 1), 'cifra--parla cifra--peque', '%')}
            ${cifra('Comunidad', fmt(N.pobreza.bajo40.comunidad, 1), 'cifra--ref cifra--peque', '%')}
          </div>
          <p class="frente__ley">Pobreza severa: por debajo del 40${NB}%.</p>
        </div>
        <div class="col col--der">
          <p class="graf__titulo">Riesgo de pobreza, 2024 <span>· % de la población</span></p>
          ${barras({ valores: pob.valores, refs: [{ nombre: 'Comunidad de Madrid', valor: N.pobreza.bajo60.comunidad }], alto: 600, ancho: 860, suf: '', aria: 'Riesgo de pobreza en las ciudades del sur y la Comunidad' })}
        </div>`,
      fuente: FU.pobreza,
      guion: [`${pct(pob.valores.parla)} en riesgo de pobreza; Comunidad, ${pct(N.pobreza.bajo60.comunidad)}.`, `La más alta del sur; la siguiente, ${NOMBRE[segunda(pob.valores)[0]]}, ${pct(segunda(pob.valores)[1])}.`, `Pobreza severa: ${pct(pob.extra.severa.parla)} frente a ${pct(N.pobreza.bajo40.comunidad)}.`],
      notas: `Es la medida más directa que hay por municipio: el atlas de renta del INE, con datos de Hacienda. En Parla, el ${pct(pob.valores.parla)} de los vecinos vive en un hogar con ingresos por debajo del umbral de riesgo de pobreza; en la Comunidad, el ${pct(N.pobreza.bajo60.comunidad)}. Es la cifra más alta ${DE_LAS}, y con distancia: la siguiente, ${NOMBRE[segunda(pob.valores)[0]]}, tiene un ${pct(segunda(pob.valores)[1])}. En pobreza severa, por debajo del 40${NB}%, ${pct(pob.extra.severa.parla)} frente a ${pct(N.pobreza.bajo40.comunidad)}.`
    },
    {
      ante: '2 · Por edad',
      titulo: 'La pobreza pesa más en los niños',
      html: `
        <div class="col col--der">
          <p class="graf__titulo">Riesgo de pobreza por edad, 2024 <span>· % de cada grupo</span></p>
          ${pares({ grupos: [
            { nombre: 'Menores de 18', parla: menores.parla, ref: N.edad.menores.comunidad },
            { nombre: 'De 18 a 64', parla: N.edad.adultos.parla, ref: N.edad.adultos.comunidad },
            { nombre: '65 y más', parla: N.edad.mayores.parla, ref: N.edad.mayores.comunidad }
          ], ancho: 1100, alto: 520, etiqueta: 280, nombreRef: 'Comunidad de Madrid', aria: 'Riesgo de pobreza por edad, Parla y Comunidad' })}
          <div class="leyenda"><span><i style="background:var(--azul)"></i>Parla</span><span><i style="background:var(--tinta)"></i>Comunidad de Madrid</span></div>
        </div>
        <div class="col" style="width:460px;flex:none">
          <p class="remate"><span class="azul">Uno de cada tres</span> niños y niñas de Parla vive en un hogar en riesgo de pobreza.</p>
          <p class="texto" style="margin-top:24px">En la Comunidad, uno de cada cinco. Parla es la ciudad más joven ${DE_LAS}: edad media de 39,3 años y un 21,3 % de menores.</p>
        </div>`,
      fuente: 'INE · ADRH 2024, tablas 31103 (municipios) y 53695 (Comunidad), bajo el 60 % de la mediana de España; edad media y menores, tabla 31105.',
      guion: [`Niños: ${pct(menores.parla)}, uno de cada tres; Comunidad, ${pct(N.edad.menores.comunidad)}.`, 'Parla está por encima en los tres tramos de edad.', 'Es la ciudad más joven del sur, y eso pesa en el total.'],
      notas: `Por edades, Parla está por encima de la Comunidad en los tres tramos, y en menores tiene la cifra más alta ${DE_LAS}. El dato que más pesa es el de los niños: ${pct(menores.parla)} frente a ${pct(N.edad.menores.comunidad)}. Y como Parla es la ciudad con más menores ${DE_LAS}, eso arrastra la cifra total. En los mayores la distancia también existe, aunque Parla tiene pocos.`
    },
    {
      ante: '3 · Los barrios',
      titulo: 'Casi la mitad de Parla vive en un barrio vulnerable',
      html: `
        <div class="col" style="width:820px;flex:none">
          <p class="graf__titulo">Población en barrios vulnerables, 2021 <span>· %</span></p>
          ${barras({ valores: bar.pct, refs: [{ nombre: 'Comunidad*', valor: bar.comunidad }], alto: 600, ancho: 820, etiqueta: 300, suf: '', aria: 'Porcentaje de población en barrios vulnerables' })}
        </div>
        <div class="col col--der">
          <p class="graf__titulo">Cómo ha crecido <span>· % de la población</span></p>
          ${columnas({ anios: bar.serie.anios, parla: bar.serie.parla, ref: bar.serie.comunidad, ancho: 760, alto: 470, max: 52, aria: 'Evolución 1991-2021' })}
          <div class="leyenda"><span><i style="background:var(--azul)"></i>Parla</span><span><i style="background:var(--tinta)"></i>Comunidad*</span></div>
          <p class="texto" style="font-size:26px;margin-top:14px;color:var(--gris-texto)">* ${bar.comunidadNota}.</p>
        </div>`,
      fuente: `${bar.fuente}. Barrio vulnerable: el que supera el umbral de paro, estudios, renta o vivienda que fija el catálogo.`,
      guion: [`${pct(bar.pct.parla)} de los vecinos en un barrio vulnerable; Comunidad*, ${pct(bar.comunidad)}.`, `En 1991, ninguno; en 2011, ${pct(bar.serie.parla[2])}.`, 'La proporción más alta de los municipios grandes de la Comunidad.'],
      notas: `Este es el catálogo de barrios vulnerables del Ministerio de Vivienda, que hace la Politécnica con el Censo. En 2021, el ${pct(bar.pct.parla)} de los vecinos de Parla vivía en un barrio vulnerable: la proporción más alta de los municipios grandes de la Comunidad, por encima de Madrid capital. En 1991 no había ninguno; en 2001, el ${pct(bar.serie.parla[1])}; en 2011, el ${pct(bar.serie.parla[2])}. Contado por secciones censales en lugar de por barrios delimitados sale menos, un ${pct(bar.seccionesPct)} (${bar.seccionesNota}), pero el orden de magnitud es el mismo.`
    },
    {
      ante: '3 · Los barrios',
      titulo: 'Los seis barrios vulnerables de Parla',
      html: `
        <div class="col col--der">
          <ul class="lista lista--tabla">
            <li class="lista__cab"><span>Barrio</span><span>Bajo el umbral</span><span>Vecinos</span></li>
            ${bar.lista.map((b) => `<li><span>${esc(b.nombre)}</span><span class="lista__d">${pct(b.iren)}</span><span class="lista__n">${fmt(b.pob)}</span></li>`).join('')}
            <li class="lista__tot"><b>Los seis</b><span></span><span class="lista__n">${fmt(bar.poblacionBarrios)}</span></li>
          </ul>
          <p class="texto" style="margin-top:16px;color:var(--gris-texto)">De ${fmt(bar.poblacionParla)} vecinos que contó el Censo de 2021.</p>
        </div>
        <div class="col" style="width:520px;flex:none">
          <p class="texto">Los seis entran por la renta: en cada uno, más del 30${NB}% de los vecinos vive por debajo del umbral de riesgo de pobreza.</p>
          <p class="texto">El catálogo les da a los seis vulnerabilidad <b>media</b>; a ninguno, severa ni crítica.</p>
        </div>`,
      fuente: `${bar.fuente}. Población: Censo 2021. «Bajo el umbral»: % de vecinos con ingresos por debajo del 60 % de la mediana (ADRH 2021); el catálogo fija el límite en 30,42 %.`,
      guion: [`Seis barrios, ${fmt(bar.poblacionBarrios)} vecinos.`, 'Los seis entran por la renta: más del 30 % bajo el umbral.', 'Es el mapa oficial para trabajar por barrios.'],
      notas: 'Estos son los seis, con su nombre en el catálogo y su población del Censo de 2021. Los seis entran por renta, no por paro ni por el estado de las casas. Son, sobre todo, promociones de los años sesenta y setenta y el centro. Si la mesa quiere trabajar por barrios, este es el mapa oficial de partida.'
    },
    {
      ante: '4 · Los ingresos',
      titulo: 'La renta de Parla está por debajo de la de España',
      html: `
        <div class="col" style="width:100%">
          <p class="graf__titulo">Renta mediana por unidad de consumo, 2024 <span>· € al año</span></p>
          <div class="frente" style="margin-top:12px">
            ${cifra('Parla', fmt(N.mediana.parla), 'cifra--parla cifra--media', '€')}
            ${cifra('España', fmt(N.mediana.espana), 'cifra--ref cifra--media', '€')}
            ${cifra('Comunidad de Madrid', fmt(N.mediana.comunidad), 'cifra--ref cifra--media', '€')}
          </div>
          <p class="frente__ley" style="max-width:1500px;margin-bottom:40px">La mitad de los vecinos tiene menos. La «unidad de consumo» ajusta los ingresos del hogar a cuántos viven en él.</p>
          <div class="fichas fichas--2">
            ${ficha({ clase: 'ficha--peor', que: `Viven con menos de 7.500${NB}€ al año por unidad de consumo`, pares: [{ n: fmt(N.menos7500.parla, 1), u: '%', quien: 'Parla', parla: true }, { n: fmt(N.menos7500.comunidad, 1), u: '%', quien: 'Comunidad de Madrid' }] })}
            ${ficha({ clase: 'ficha--peor', que: 'Parte de la renta que llega de prestaciones (paro y otras)', pares: [{ n: fmt(prestParla, 1), u: '%', quien: 'Parla', parla: true }, { n: fmt(prestCM, 1), u: '%', quien: 'Comunidad de Madrid' }] })}
          </div>
        </div>`,
      fuente: 'INE · ADRH 2024: mediana, tablas 31097 y 53689; umbrales fijos, 31099 y 53690; fuentes de ingreso, 31098 y 53687.',
      guion: [`Renta mediana ${eur(N.mediana.parla)}: por debajo de la de España (${eur(N.mediana.espana)}).`, `Uno de cada diez vive con menos de 7.500 € al año (${pct(N.menos7500.parla)}).`, `Prestaciones: ${fmt(prestParla, 1)} de cada 100 € que entran; Comunidad, ${fmt(prestCM, 1)}.`],
      notas: `La mediana es el ingreso del vecino que está justo en medio. En Parla, ${eur(N.mediana.parla)} al año por unidad de consumo; en la Comunidad, ${eur(N.mediana.comunidad)}; y en España, ${eur(N.mediana.espana)}. ${Object.values(sur(N.mediana.porCiudad)).filter((v) => v < N.mediana.espana).length === 1 ? `Parla es la única ${DE_LAS} por debajo de la de España.` : ''} Una cifra sin medianas: uno de cada diez vecinos vive con menos de 7.500${NB}€ al año, unos 625${NB}€ al mes para una persona sola. Y de cada 100 euros que entran en Parla, ${fmt(prestParla, 1)} son prestaciones; en la Comunidad, ${fmt(prestCM, 1)}.`
    },
    {
      ante: '4 · Los ingresos',
      titulo: puesto(imvHab).pos === 1 ? 'El IMV llega a más hogares, en proporción a su pobreza' : 'El IMV en Parla y en el sur, frente a su pobreza',
      sub: 'A la derecha, cuenta nuestra: cuántos hogares cobran el IMV por cada 100 vecinos en pobreza severa. Mezcla hogares y personas: sirve para comparar ciudades; no es un porcentaje de cobertura.',
      html: `
        <div class="col" style="width:820px;flex:none">
          <p class="graf__titulo">Hogares con IMV por cada 10.000 habitantes <span>· junio de 2025</span></p>
          <div class="frente">
            ${cifra('Parla', fmt(imvHab.parla, 0), 'cifra--parla cifra--peque')}
            ${cifra('Comunidad de Madrid', fmt(E.pobreza.imv.por10000, 0), 'cifra--ref cifra--peque')}
          </div>
          ${barras({ valores: imvHab, refs: [{ nombre: 'Comunidad de Madrid', valor: E.pobreza.imv.por10000 }], alto: 330, ancho: 820, dec: 0, etiqueta: 320, aria: 'Hogares con IMV por 10.000 habitantes' })}
        </div>
        <div class="col col--der">
          <p class="graf__titulo">Hogares con IMV por cada 100 vecinos en pobreza severa</p>
          <div class="frente">
            ${cifra('Parla', fmt(imvPob.parla, 1), 'cifra--parla cifra--peque')}
            ${cifra('Comunidad de Madrid', fmt(imvPobCM, 1), 'cifra--ref cifra--peque')}
          </div>
          ${barras({ valores: imvPob, refs: [{ nombre: 'Comunidad de Madrid', valor: imvPobCM }], alto: 330, ancho: 860, dec: 1, etiqueta: 320, aria: 'Hogares con IMV por cada 100 vecinos en pobreza severa' })}
        </div>
        <p class="banda-dato"><b>En España</b>, lo cobran <span class="banda-dato__n">${fmt(Math.round(N.imvEspana.cobertura))} de cada 100</span> hogares con derecho, y el <span class="banda-dato__n">${pct(N.imvEspana.noLoPiden, 0)}</span> ni lo pide <span class="banda-dato__f">(AIReF, ${N.imvEspana.anio})</span>.</p>`,
      fuente: 'IMV: elDiario.es (17-8-2025), datos de la Seguridad Social de junio de 2025 pedidos por transparencia (dato de prensa). Pobreza severa: INE, Atlas de renta 2024, bajo el 40\u00a0% de la mediana; la división, cuenta nuestra. España: AIReF, 5.ª Opinión sobre el IMV (julio de 2026), pp. 4 y 7, sin País Vasco ni Navarra.',
      guion: [`${fmt(imvHab.parla, 0)} hogares con IMV por 10.000 habitantes; Comunidad, ${fmt(E.pobreza.imv.por10000, 0)}.`, `Frente a su pobreza severa: ${fmt(imvPob.parla, 1)} frente a ${fmt(imvPobCM, 1)}, parecido a las vecinas.`, `España: lo cobran ${fmt(Math.round(N.imvEspana.cobertura))} de cada 100 hogares con derecho; el ${pct(N.imvEspana.noLoPiden, 0)} ni lo pide.`, 'No es automático: hay que pedirlo.'],
      notas: `El IMV por municipio no lo publica la Administración; lo conocemos porque elDiario.es lo pidió por transparencia, con datos de junio de 2025. En Parla lo cobran ${fmt(E.ciudades.parla.pobreza.imv.hogares)} hogares, ${fmt(imvHab.parla, 0)} por cada 10.000 habitantes, el doble que la media de la Comunidad, ${fmt(E.pobreza.imv.por10000, 0)}. Es sobre todo porque hay más pobreza: si se mira frente a la pobreza severa, en Parla hay ${fmt(imvPob.parla, 1)} hogares con IMV por cada 100 vecinos bajo el 40 % de la mediana, algo más que la media de la Comunidad, ${fmt(imvPobCM, 1)}, y parecido a las ciudades vecinas: ${lugar(imvPob).toLowerCase()}. Esa cuenta mezcla hogares y personas; sirve para comparar, no es una cobertura. Y aun así, en España, según la AIReF, a finales de ${N.imvEspana.anio} lo cobraban ${fmt(Math.round(N.imvEspana.cobertura))} de cada 100 hogares que tienen derecho, y el ${pct(N.imvEspana.noLoPiden, 0)} ni lo ha pedido; con el complemento de infancia, el ${pct(N.imvEspana.noPidenCapi, 0)}. De los que lo piden, en 2023 se denegó o inadmitió el ${pct(N.imvEspana.tcu.denegadas2023, 0)} de las solicitudes resueltas, y la primera causa ya es no poder acreditar quién vive en la casa. El Ministerio discute las estimaciones de la AIReF, pero el Tribunal de Cuentas da un orden de magnitud parecido: solo el ${pct(N.imvEspana.tcu.pobrezaSeveraCubierta, 0)} de las personas en pobreza severa lo recibe. Dato aparte: Parla es la más alta de los ${imv.grandes} municipios de la Comunidad con más de 50.000 habitantes; le sigue ${imv.segundoGrandes.nombre}, con ${fmt(imv.segundoGrandes.valor, 0)}.`
    },
    {
      ante: '5 · El empleo',
      titulo: anosPrimera === anosConDato ? `El paro más alto del sur, todos los años desde ${pa0}` : `El paro más alto del sur en ${anosPrimera} de ${anosConDato} años`,
      html: `
        <div class="col col--der">
          <p class="graf__titulo">Parados registrados por cada 100 vecinos de 16 a 64 años <span>· media de cada año</span></p>
          ${lineas({ series: paroSeries, anios: [pa0, pa1], max: 16, paso: 4, ancho: 1700, alto: 600, ref: N.paroComunidad, aria: 'Paro registrado 2015-2025' })}
        </div>`,
      sub: `La distancia con la siguiente se ha acortado: en ${pa0}, Parla estaba ${fmt(dist0, 2)} puntos por encima de ${NOMBRE[sig0]}; en ${pa1}, ${fmt(dist1, 2)} por encima de ${NOMBRE[sig1]}.`,
      fuente: `${fuenteDe(E.fuentes.sepeParo)} · INE, población por edad. 2020 sin dato (falta el denominador). Comunidad, desde 2021: cálculo propio con la misma medida (SEPE y Censo anual del INE); 2015-2019, sin dato.`,
      guion: [`El paro registrado más alto del sur, todos los años desde ${pa0}.`, `Ha bajado: de ${fmt(paroSeries.parla[0], 2)} a ${fmt(paroSeries.parla[pa1 - pa0], 2)} por cada 100.`, `La distancia con la siguiente se ha acortado: de ${fmt(dist0, 2)} a ${fmt(dist1, 2)} puntos.`],
      notas: `El paro registrado ha bajado mucho en todas partes: en Parla, de ${fmt(paroSeries.parla[0], 2)} a ${fmt(paroSeries.parla[pa1 - pa0], 2)} parados por cada 100 vecinos en edad de trabajar. Pero Parla ha sido la más alta ${DE_LAS} en ${anosPrimera} de los ${anosConDato} años con dato (el de 2020 no se usa). La distancia con la siguiente se ha acortado mucho: de ${fmt(dist0, 2)} puntos en ${pa0} a ${fmt(dist1, 2)} en ${pa1}. La Comunidad, con la misma medida, está en ${fmt(N.paroComunidad.valor[4], 2)}; ese cálculo es mío y solo desde 2021. Entre las mujeres, ${fmt(paroMujer.parla, 2)} por cada 100, también la más alta.`
    },
    {
      ante: '5 · El empleo',
      titulo: (puesto(sur(parcialUlt)).pos === 1 && puesto(N.trabajoIrpf.valores).pos === CIUDADES.length)
        ? 'Más tiempo parcial y menos sueldo que en el sur'
        : 'El trabajo a tiempo parcial y lo que deja el trabajo',
      html: `
        <div class="col" style="width:820px;flex:none">
          <p class="graf__titulo">Vecinos con trabajo a tiempo parcial, 1 de enero de ${N.parcial.anios[1]} <span>· %</span></p>
          <div class="frente">
            ${cifra('Parla', fmt(parcialUlt.parla, 1), 'cifra--parla cifra--peque', '%')}
            ${cifra('Comunidad de Madrid', fmt(N.parcial.comunidad.at(-1), 1), 'cifra--ref cifra--peque', '%')}
          </div>
          <p class="texto" style="font-size:28px;margin:6px 0 4px">${fmt(N.parcial.personasParla)} vecinos de Parla. ${parcialSiempre ? `La cifra más alta ${DE_LAS} todos los años desde ${N.parcial.anios[0]}.` : lugar(parcialUlt) + '.'}</p>
          ${lineas({ series: N.parcial.serie, anios: N.parcial.anios, max: 32, paso: 8, ancho: 820, alto: 380, dec: 1, cada: 4, ref: { anios: parcialAnios, valor: N.parcial.comunidad }, aria: 'Trabajo a tiempo parcial 2014-2026' })}
        </div>
        <div class="col col--der">
          <p class="graf__titulo">Lo que deja el trabajo, ${N.trabajoIrpf.anio} <span>· € al año por declaración</span></p>
          ${barras({ valores: N.trabajoIrpf.valores, refs: [{ nombre: 'Comunidad de Madrid', valor: N.trabajoIrpf.comunidad }], alto: 400, ancho: 860, dec: 0, etiqueta: 340, aria: 'Ingresos del trabajo por declaración' })}
          <p class="texto" style="font-size:28px;margin-top:8px">En Parla, el <b>${pct(100 * N.trabajoIrpf.valores.parla / N.trabajoIrpf.comunidad, 0)}</b> de la media de la Comunidad <span style="color:var(--gris-texto)">(cálculo propio)</span>.</p>
          <p class="texto" style="font-size:26px;margin-top:auto;padding:10px 16px;background:var(--fondo-2)"><b>España, ${N.trabajoEspana.anio}:</b> en riesgo de pobreza, el ${pct(N.trabajoEspana.parcial)} de quienes trabajan a tiempo parcial y el ${pct(N.trabajoEspana.completa)} a tiempo completo; de todos los ocupados, el ${pct(N.trabajoEspana.ocupados)}.</p>
        </div>`,
      fuente: 'Jornada: Comunidad de Madrid, afiliados a la Seguridad Social por residencia y tipo de jornada (TGSS); % sin «no consta», cálculo propio. Trabajo: AEAT, IRPF por municipios 2024, ingresos íntegros del trabajo; incluye pensiones y paro. España: Eurostat ilc_iw07 e ilc_iw01 (ECV del INE).',
      guion: [`${pct(parcialUlt.parla)} a tiempo parcial; Comunidad, ${pct(N.parcial.comunidad.at(-1))}.`, `Lo que deja el trabajo: ${eur(N.trabajoIrpf.valores.parla)} por declaración, el ${pct(100 * N.trabajoIrpf.valores.parla / N.trabajoIrpf.comunidad, 0)} de la Comunidad.`, 'En España, a tiempo parcial el riesgo de pobreza se duplica.'],
      notas: `En Parla, casi una de cada cuatro personas con contrato trabaja a tiempo parcial, el ${pct(parcialUlt.parla)}; en la Comunidad, menos de una de cada cinco, el ${pct(N.parcial.comunidad.at(-1))}. Ninguna otra ciudad del sur tiene una proporción tan alta, y así desde ${N.parcial.anios[0]}, con unos ${fmt(parcialUlt.parla - N.parcial.comunidad.at(-1), 0)} puntos de distancia que apenas se mueven. La renta de Parla depende del trabajo más que la media de la región, y aun así lo que deja el trabajo es lo más bajo del sur: unos ${fmt(Math.round(N.trabajoIrpf.valores.parla / 100) * 100)} euros por declaración, siete de cada diez euros de la media regional. No hay ninguna estadística oficial de la pobreza de quienes trabajan por municipio; en España, el ${pct(N.trabajoEspana.ocupados)} de los ocupados está en riesgo de pobreza, y a tiempo parcial la proporción se duplica. Límites: no hay horas por municipio, y un contrato parcial puede ser de 10 o de 30 horas; la cifra de Hacienda incluye pensiones y paro. Los contratos firmados en Parla también son más a menudo parciales, pero cuentan el lugar de trabajo, no dónde vive la gente.`
    },
    {
      ante: '5 · El empleo',
      titulo: 'Poco trabajo en la ciudad y de baja cualificación',
      html: `
        <div class="fichas fichas--3">
          ${ficha({ clase: 'ficha--peor', que: 'Puestos de trabajo en la ciudad por cada 100 vecinos que trabajan', pares: [{ n: fmt(puestos.parla, 1), quien: 'Parla', parla: true }, { n: fmt(extremo(puestos, 'max')[1], 1), quien: NOMBRE[extremo(puestos, 'max')[0]] + ', la más alta' }], nota: `<b>${lugar(puestos)}.</b>` })}
          ${ficha({ clase: 'ficha--peor', que: 'Ocupados en limpieza, peonaje y reparto', pares: [{ n: fmt(elementales.parla, 1), u: '%', quien: 'Parla', parla: true }, { n: fmt(extremo(elementales, 'min')[1], 1), u: '%', quien: NOMBRE[extremo(elementales, 'min')[0]] + ', la más baja' }], nota: `<b>${lugar(elementales)}.</b>` })}
          ${ficha({ clase: 'ficha--peor', que: 'Adultos de 25 a 64 con la ESO como máximo', pares: [{ n: fmt(estudios.parla, 1), u: '%', quien: 'Parla', parla: true }, { n: fmt(extremo(estudios, 'min')[1], 1), u: '%', quien: NOMBRE[extremo(estudios, 'min')[0]] + ', la más baja' }], nota: `<b>${lugar(estudios)}.</b>` })}
          ${ficha({ clase: 'ficha--igual', que: 'Parados que llevan más de un año buscando', pares: [{ n: fmt(N.larga.parla, 1), u: '%', quien: 'Parla', parla: true }, { n: fmt(N.larga.comunidad, 1), u: '%', quien: 'Comunidad de Madrid' }], nota: `En la media. ${N.larga.serie.anios[1]}-${N.larga.serie.anios[4]}: Parla ${N.larga.serie.parla.slice(1).map((v) => fmt(v, 1)).join(' · ')}; Comunidad ${N.larga.serie.comunidad.slice(1).map((v) => fmt(v, 1)).join(' · ')}.` })}
          ${ficha({ clase: 'ficha--mejor', que: 'Contratos firmados que son indefinidos', pares: [{ n: fmt(indef.parla, 1), u: '%', quien: 'Parla', parla: true }, { n: fmt(extremo(indef, 'min')[1], 1), u: '%', quien: NOMBRE[extremo(indef, 'min')[0]] + ', la más baja' }], nota: `<b>${lugar(indef)}: aquí Parla sale mejor.</b>` })}
        </div>`,
      fuente: `Afiliación a 31-12-2025: Comunidad de Madrid (TGSS) · Ocupación: INE, Censo anual 2023, tabla 69986 · Estudios: INE, Indicadores Urbanos 2024, tabla 69332 · Larga duración: SEPE, 31-12-2025 · Contratos: SEPE, 2025.`,
      guion: [`${fmt(puestos.parla, 1)} puestos por cada 100 vecinos que trabajan: casi todos salen fuera.`, `${pct(elementales.parla)} en limpieza, peonaje y reparto; ${pct(estudios.parla)} con la ESO como máximo.`, 'Mejor: los contratos indefinidos. La larga duración, en la media.'],
      notas: `Por cada 100 vecinos de Parla que trabajan hay ${fmt(puestos.parla, 1)} puestos de trabajo en la propia ciudad: casi todo el mundo sale fuera. Casi uno de cada cinco ocupados trabaja en limpieza, como peón o en reparto, y casi la mitad de los adultos tiene la ESO como máximo. Dos datos donde Parla no sale peor: los parados de larga duración están en la media de la Comunidad (en 2022 y 2023, por debajo; en 2024 y 2025, un punto por encima), y los contratos que se firman en Parla son los más estables ${DE_LAS}.`
    },
    {
      ante: '6 · La vivienda',
      titulo: 'El alquiler más barato y el que más cuesta pagar',
      html: `
        <div class="fichas fichas--3">
          ${ficha({ clase: 'ficha--peor', que: 'Lo que se lleva el alquiler mediano de la renta de un hogar', pares: [{ n: fmt(esfuerzo.parla, 1), u: '%', quien: 'Parla', parla: true }, { n: fmt(extremo(esfuerzo, 'min')[1], 1), u: '%', quien: NOMBRE[extremo(esfuerzo, 'min')[0]] + ', el menor' }], nota: `<b>El mayor ${DE_LAS}</b>, con el alquiler más bajo: ${eur(alquilerMes.parla)} al mes.` })}
          ${ficha({ clase: 'ficha--peor', que: 'Hogares de cinco o más personas en 60 m² o menos', pares: [{ n: fmt(hacin.parla, 2), u: '%', quien: 'Parla', parla: true }, { n: fmt(extremo(hacin, 'min')[1], 2), u: '%', quien: NOMBRE[extremo(hacin, 'min')[0]] + ', la más baja' }], nota: `<b>${lugar(hacin)}.</b> ${fmt(vp.censo.hog5en60)} hogares.` })}
          ${ficha({ clase: 'ficha--mejor', que: 'Viviendas públicas de la Comunidad por cada 1.000 vecinos', pares: [{ n: fmt(avs.parla, 2), quien: 'Parla', parla: true }, { n: fmt(extremo(avs, 'min')[1], 2), quien: NOMBRE[extremo(avs, 'min')[0]] + ', la más baja' }], nota: `<b>${lugar(avs)}.</b> ${fmt(vp.avs.viv)} viviendas.` })}
        </div>
        <div style="position:absolute;left:110px;right:110px;bottom:150px">
          ${ficha({ clase: 'ficha--mejor', que: `Desahucios practicados por cada 100.000 habitantes, ${lanzAnio}`, pares: [{ n: fmt(lanzPJ, 1), quien: 'Parla y Pinto (partido judicial)', parla: true }, { n: fmt(lanzCM, 1), quien: 'Comunidad de Madrid' }], nota: `Hoy, por debajo de la Comunidad. En ${V.lanzDesde} eran ${fmt(lanzPJ0, 1)} frente a ${fmt(lanzCM0, 1)}.` })}
        </div>`,
      fuente: 'Alquiler: Ministerio de Vivienda, SERPAVI 2024, e INE, ADRH 2024 · Hacinamiento: INE, Censo 2021 (cálculo propio, tabla 59530) · Vivienda pública: Agencia de Vivienda Social, 2025 · Desahucios: CGPJ, lanzamientos por partido judicial, e INE, padrón.',
      guion: [`Alquiler más barato (${eur(alquilerMes.parla)}) y mayor esfuerzo (${pct(esfuerzo.parla)}).`, 'Más hacinamiento; también más vivienda pública.', 'Desahucios: hoy por debajo de la Comunidad (juzgado de Parla y Pinto).'],
      notas: `La vivienda es una mezcla. El alquiler de Parla es el más barato ${DE_LAS}, ${eur(alquilerMes.parla)} al mes, pero con la renta que hay se lleva el ${pct(esfuerzo.parla)} de lo que entra en un hogar medio, el mayor esfuerzo. Parla tiene también el hacinamiento más alto, casi empatada con Fuenlabrada (${pct(hacin.parla, 2)} y ${pct(hacin.fuenlabrada, 2)}). A favor: es la que más vivienda pública de la Comunidad tiene por vecino ${DE_LAS}. Y los desahucios, que en ${V.lanzDesde} eran los más altos, hoy están por debajo de la media de la Comunidad. Ojo: el juzgado es de Parla y Pinto juntos.`
    },
    {
      ante: '7 · Mayores y salud',
      titulo: 'Las pensiones más bajas y la vida más corta',
      html: `
        <div class="col" style="width:640px;flex:none">
          <p class="graf__titulo">Pensión contributiva media <span>· € al mes</span></p>
          <div class="frente frente--col">
            ${cifra('Parla', fmt(pension.total.parla), 'cifra--parla cifra--media', '€')}
            ${cifra('Parla, las mujeres', fmt(pension.mujeres.parla), 'cifra--parla cifra--peque', '€')}
          </div>
          <p class="frente__ley" style="font-size:29px">${lugar(pension.total)}. En ${NOMBRE[penMax[0]]}, la más alta, ${eur(penMax[1])}; la de las mujeres más alta, en ${NOMBRE[penMujMax[0]]}, ${eur(pension.mujeres[penMujMax[0]])}.</p>
        </div>
        <div class="col col--der">
          <p class="graf__titulo">Esperanza de vida al nacer, ${N.esperanza.anio} <span>· años</span></p>
          ${barras({ valores: ev, alto: 600, ancho: 1000, dec: 2, max: 88, etiqueta: 320, aria: 'Esperanza de vida en las ciudades del sur' })}
        </div>`,
      fuente: `Pensiones a ${pension.fecha}: ${pension.fuente[0]} · Esperanza de vida: ${N.esperanza.fuente}.`,
      guion: [`Pensión media ${eur(pension.total.parla)}; la de las mujeres, ${eur(pension.mujeres.parla)}.`, `Esperanza de vida ${fmt(ev.parla, 2)} años, la más corta del sur.`],
      notas: `La pensión contributiva media en Parla es de ${eur(pension.total.parla, 2)} al mes, la más baja ${DE_LAS}; la de las mujeres, ${eur(pension.mujeres.parla, 2)}. Y la esperanza de vida al nacer es la más corta: ${fmt(ev.parla, 2)} años, frente a ${fmt(evMax[1], 2)} en ${NOMBRE[evMax[0]]}: ${fmt(evMax[1] - ev.parla, 1)} años de diferencia. Entre los hombres, ${fmt(N.esperanza.hombres.parla, 2)} años. Un año suelto se mueve; la posición de Parla no.`
    },
    {
      ante: '8 · ¿De unos pocos o de todos?',
      titulo: 'Más pobreza que en la Comunidad en los dos grupos',
      html: `
        <div class="col" style="width:820px;flex:none">
          <p class="graf__titulo">Riesgo de pobreza por nacionalidad, 2024 <span>· % de cada grupo</span></p>
          ${pares({ grupos: [
            { nombre: 'Española', parla: nac.espanola.parla, ref: nac.espanola.comunidad },
            { nombre: 'Extranjera', parla: nac.extranjera.parla, ref: nac.extranjera.comunidad }
          ], ancho: 820, alto: 330, etiqueta: 200, max: 52, nombreRef: 'Comunidad de Madrid', aria: 'Riesgo de pobreza por nacionalidad' })}
          <div class="leyenda"><span><i style="background:var(--azul)"></i>Parla</span><span><i style="background:var(--tinta)"></i>Comunidad de Madrid</span></div>
          <p class="texto" style="margin-top:22px">${puesto(nac.porCiudad.espanola).pos === 1 && puesto(nac.porCiudad.extranjera).pos === 1 ? `En los dos grupos, la cifra más alta ${DE_LAS}` : `Españoles: ${lugar(nac.porCiudad.espanola).toLowerCase()}; extranjeros: ${lugar(nac.porCiudad.extranjera).toLowerCase()}`}; en las otras ${NO}, de ${fmt(Math.min(...OTRAS.map((k) => nac.porCiudad.espanola[k])), 1)} a ${fmt(Math.max(...OTRAS.map((k) => nac.porCiudad.espanola[k])), 1)} y de ${fmt(Math.min(...OTRAS.map((k) => nac.porCiudad.extranjera[k])), 1)} a ${fmt(Math.max(...OTRAS.map((k) => nac.porCiudad.extranjera[k])), 1)}. Desigualdad interna (Gini): <b class="marca-azul">${fmt(rentaP.gini, 1)}</b> en Parla, <b>${fmt(N.gini.comunidad, 1)}</b> en la Comunidad.</p>
        </div>
        <div class="col col--der">
          <p class="graf__titulo">De dónde salen los ${fmt(pob.valores.parla - N.pobreza.bajo60.comunidad, 1)} puntos de diferencia <span>· cálculo propio</span></p>
          ${descomp()}
          <p class="texto" style="margin-top:26px">De unas <b>${fmt(nac.personas.total)}</b> personas bajo el umbral en Parla, unas <b>${fmt(nac.personas.espanolas)}</b> tienen nacionalidad española y unas <b>${fmt(nac.personas.extranjeras)}</b>, extranjera: ${pct(100 * nac.personas.espanolas / (nac.personas.espanolas + nac.personas.extranjeras), 0)} y ${pct(100 * nac.personas.extranjeras / (nac.personas.espanolas + nac.personas.extranjeras), 0)} <span style="color:var(--gris-texto)">(cálculo propio)</span>.</p>
          <p class="texto" style="font-size:28px;color:var(--gris-texto);margin-top:auto">Los datos describen; no dicen por qué. La nacionalidad no es el origen: muchos vecinos nacidos fuera son españoles.</p>
        </div>`,
      fuente: `INE · ADRH 2024: nacionalidad, tablas 31104 y 53696; peso de la población extranjera, 31105 y 53776; Gini, 37727 y 53688. Reparto de la diferencia: descomposición de Kitagawa, cálculo propio (las partes suman ${fmt(nac.descomposicion.recompuesta, 2)} puntos; los 0,14 restantes no se pueden repartir).`,
      guion: [`Más pobreza que en la Comunidad en los dos grupos: españoles ${pct(nac.espanola.parla)}, extranjeros ${pct(nac.extranjera.parla)}.`, `De la diferencia, unos ${fmt(nac.descomposicion.composicion, 1)} puntos por composición y ${fmt(nac.descomposicion.tasaEspanoles + nac.descomposicion.tasaExtranjeros, 1)} porque cada grupo es más pobre.`, 'Los datos describen; no explican causas.'],
      notas: `Una pregunta que sale siempre: si esto es cosa de unos pocos. En Parla la pobreza es más alta que en la Comunidad entre los vecinos con nacionalidad española, ${pct(nac.espanola.parla)} frente a ${pct(nac.espanola.comunidad)}, y entre los de nacionalidad extranjera, ${pct(nac.extranjera.parla)} frente a ${pct(nac.extranjera.comunidad)}. En Parla vive más población extranjera, un ${pct(nac.pesoExtranjeros.parla)} frente a un ${pct(nac.pesoExtranjeros.comunidad)}, y eso explica unos ${fmt(nac.descomposicion.composicion, 1)} puntos de la diferencia; el resto, unos ${fmt(nac.descomposicion.tasaEspanoles + nac.descomposicion.tasaExtranjeros, 1)}, sale de que cada grupo es más pobre en Parla, sobre todo los españoles. Con el paro pasa igual: es alto en los dos grupos. Los datos no dicen por qué, y la nacionalidad no es el origen.`
    },
    {
      ante: '9 · La respuesta pública',
      titulo: 'Un ayuntamiento con poco margen',
      html: `
        <div class="col" style="width:880px;flex:none">
          <p class="graf__titulo">Gasto municipal en servicios sociales por habitante <span>· €, media 2021-2024</span></p>
          ${barras({ valores: { parla: ss.valores.parla, getafe: ss.valores.getafe }, refs: [{ nombre: 'Comunidad de Madrid', valor: ss.mediaRegional }, { nombre: 'Sin Madrid capital', valor: ss.mediaSinCapital }], alto: 300, ancho: 880, etiqueta: 330, dec: 2, aria: 'Gasto en servicios sociales' })}
          <p class="texto" style="margin-top:18px">Por cada vecino en riesgo de pobreza: <b class="marca-azul">${eur(porPobre('parla'))}</b> en Parla y <b>${eur(porPobre('getafe'))}</b> en Getafe <span style="color:var(--gris-texto)">(cálculo propio)</span>.</p>
        </div>
        <div class="col col--der">
          <div class="fichas fichas--2 fichas--prietas">
            ${ficha({ clase: 'ficha--peor', que: 'Gasto total por habitante', pares: [{ n: fmt(gasto.valores.parla), u: '€', quien: 'Parla', parla: true }, { n: fmt(gasto.mediaSinCapital), u: '€', quien: 'Comunidad sin la capital' }], nota: `<b>${lugar(gasto.valores)}.</b>` })}
            ${ficha({ clase: 'ficha--peor', que: 'Impuestos directos por habitante', pares: [{ n: fmt(directos.parla), u: '€', quien: 'Parla', parla: true }, { n: fmt(extremo(directos, 'max')[1]), u: '€', quien: NOMBRE[extremo(directos, 'max')[0]] }], nota: `<b>${lugar(directos)}.</b>` })}
            ${ficha({ clase: 'ficha--peor', que: 'Días que tarda en pagar a sus proveedores', pares: [{ n: fmt(pmp.parla), quien: 'Parla', parla: true }, { n: '30', quien: 'lo que fija la ley' }], nota: `<b>${lugar(pmp)}.</b>` })}
            ${ficha({ clase: 'ficha--peor', que: 'Oficinas de la Seguridad Social y de Hacienda', pares: [{ n: String(oficinasSS.parla.n + oficinasAEAT.parla.n), quien: 'en Parla', parla: true }], nota: 'Para el IMV o una pensión, a otra ciudad.' })}
          </div>
        </div>`,
      fuente: `${FU.conprel} · ${fuenteDe(E.fuentes.pmp)} · Buscadores de oficinas de la Seguridad Social y la Agencia Tributaria, 2026. Por vecino en riesgo: gasto social por habitante ÷ tasa de riesgo de pobreza 2024.`,
      guion: [`Servicios sociales: ${eur(ss.valores.parla, 2)} por habitante, como Getafe, con mucha menos pobreza.`, `Gasto e impuestos directos, los más bajos del sur; paga a ${fmt(pmp.parla)} días.`, 'Sin oficina de la Seguridad Social ni de Hacienda.'],
      notas: `El Ayuntamiento gasta en servicios sociales ${eur(ss.valores.parla, 2)} por habitante, casi lo mismo que Getafe y que la media de la Comunidad sin la capital. Pero Parla tiene muchos más vecinos en riesgo de pobreza: dividido entre ellos, salen unos ${eur(porPobre('parla'))} por persona frente a ${eur(porPobre('getafe'))} en Getafe; es un cálculo mío, con años que no coinciden del todo. Detrás está un ayuntamiento con el gasto y los impuestos directos más bajos ${DE_LAS}, que paga a ${fmt(pmp.parla)} días de media, también a las entidades sociales que trabajan para él. Y para el Ingreso Mínimo Vital o una pensión no hay oficina en la ciudad: ${sinSS.length > 1 ? `de las ciudades del sur, tampoco la tiene ${sinSS.filter((n) => n !== 'Parla').join(' ni ')}, que es mucho más pequeña.` : `es la única ${DE_LAS} sin ella.`}`
    },
    {
      ante: '9 · La respuesta pública',
      titulo: (puesto(aspHab).pos === 1 && puesto(aspPob).pos === CIUDADES.length)
        ? 'La Comunidad pone más por habitante, y menos por vecino en riesgo'
        : 'Lo que pone la Comunidad para los servicios sociales',
      sub: 'Lo que pone la Comunidad en el convenio de servicios sociales de cada ayuntamiento, 2024. Reparte con «criterios sociodemográficos y económicos», sin publicar la fórmula.',
      html: `
        <div class="col" style="width:820px;flex:none">
          <p class="graf__titulo">Por habitante <span>· € al año</span></p>
          <p class="texto" style="font-size:30px;margin:4px 0 10px">Parla, <b class="marca-azul">${eur(aspHab.parla, 2)}</b>: ${lugar(aspHab).toLowerCase()}.</p>
          ${barras({ valores: aspHab, alto: 440, ancho: 820, dec: 2, aria: 'Aportación de la Comunidad por habitante' })}
        </div>
        <div class="col col--der">
          <p class="graf__titulo">Por vecino en riesgo de pobreza <span>· € al año, cálculo propio</span></p>
          <p class="texto" style="font-size:30px;margin:4px 0 10px">Parla, <b class="marca-azul">${eur(aspPob.parla, 2)}</b>: ${lugar(aspPob).toLowerCase()}.</p>
          ${barras({ valores: aspPob, alto: 440, ancho: 860, dec: 2, aria: 'Aportación de la Comunidad por vecino en riesgo de pobreza' })}
        </div>`,
      fuente: `${asp.fuente}; Parla, ${eur(asp.comunidad.parla)}. Cálculo propio con la población del INE a 1-1-2025 y la tasa del Atlas de renta 2024. Sin ayuda a domicilio ni otros convenios; sin media de la Comunidad, que no hay una comparable.`,
      guion: [`Por habitante, la Comunidad pone más en Parla: ${eur(aspHab.parla, 2)}.`, `Por cada vecino en riesgo de pobreza, menos que en ninguna otra del sur: ${eur(aspPob.parla, 2)}.`, 'La fórmula del reparto no se publica.'],
      notas: `La Comunidad paga el 70 % del personal en ciudades de 100.000 a 250.000 habitantes y el 50 % de los programas. Convenio de Atención Social Primaria de 2024, el mismo en 2025: la Comunidad pone en Parla ${eur(asp.comunidad.parla)} (el ayuntamiento pone el resto). ${lugar(aspHab)} por habitante, ${eur(aspHab.parla, 2)}; ${lugar(aspPob).toLowerCase()} por vecino en riesgo de pobreza, ${eur(aspPob.parla, 2)} frente a ${eur(aspPob.pinto, 2)} en Pinto o ${eur(aspPob.getafe, 2)} en Getafe. El reparto se hace «en función de los niveles básicos de cobertura y de criterios sociodemográficos y económicos», sin publicar los pesos. Con todas las transferencias corrientes de la Comunidad (Hacienda, CONPREL, artículo 45, media 2021-2024) sale lo mismo: Parla ${eur(asp.art45.porHab.parla, 2)} por habitante, ${lugar(asp.art45.porHab).toLowerCase()}, y ${eur(asp.art45.porPobre.parla, 2)} por vecino en riesgo, ${lugar(asp.art45.porPobre).toLowerCase()}. El subconcepto de servicios sociales (450.02) depende de cómo apunte cada ayuntamiento y es poco fiable. No hay media de la Comunidad fiable para esto.`
    },
    {
      ante: '10 · Lo que no sabemos',
      titulo: 'Lo que no se publica por municipio',
      html: `
        <div class="col col--der">
          <ul class="lista lista--huecos lista--prieta">
            <li>Ingreso Mínimo Vital<span>No lo publica la Administración: lo conocemos por elDiario.es, por transparencia</span></li>
            <li>Parados que cobran prestación<span>Solo por provincia; pesa el ${pct(rentaP.fuentes[2])} de la renta en Parla y el ${pct(N.fuentesIngreso.comunidad.desempleo)} en la Comunidad</span></li>
            <li>Pensiones no contributivas<span>Solo la región</span></li>
            <li>Becas de comedor<span>Solo la región</span></li>
            <li>Bono social eléctrico<span>Solo la región</span></li>
            <li>Personas sin hogar<span>Sin estadística municipal</span></li>
            <li>Dependencia: personas en espera<span>No se publica por municipio</span></li>
            <li>Resultados de la oficina de empleo de la Comunidad<span>Solo totales de la red</span></li>
            <li>Cómo reparte la Comunidad el dinero social<span>La fórmula no se publica</span></li>
          </ul>
          <p class="remate" style="font-size:40px">Con los datos publicados, la mesa no puede saber cuántos vecinos de Parla reciben las ayudas que existen.</p>
        </div>`,
      fuente: 'Revisado en diciembre de 2026: Ministerio de Inclusión e INSS (IMV), SEPE (prestaciones; sustituto: INE, ADRH 2024, tablas 31098 y 53687), IMSERSO y datos abiertos de la Comunidad de Madrid (pensiones no contributivas, comedor, bono social, dependencia).',
      guion: ['IMV, prestaciones, comedor, bono social, sinhogarismo, dependencia: sin dato municipal publicado.', 'La mesa no puede saber a cuántos vecinos llegan las ayudas.'],
      notas: 'Todo lo anterior mide la pobreza por los ingresos. De la respuesta vemos poco: el Ingreso Mínimo Vital solo lo conocemos porque lo sacó la prensa por transparencia. No sabemos cuántos vecinos cobran una prestación por desempleo o una pensión no contributiva, cuántos niños tienen beca de comedor, cuántas casas tienen bono social o cuánta gente duerme en la calle. Existe, pero se publica por provincia o por región. Es un hueco a tener presente.'
    },
    {
      ante: '11 · Resumen',
      titulo: 'El diagnóstico, en seis datos',
      html: `
        <ol class="resumen">
          <li>El <b>${pct(pob.valores.parla)}</b> de los vecinos vive en riesgo de pobreza; en la Comunidad, el ${pct(N.pobreza.bajo60.comunidad)}. Es la cifra más alta ${DE_LAS}.</li>
          <li>Entre los menores, el <b>${pct(menores.parla)}</b>: uno de cada tres. En la Comunidad, el ${pct(N.edad.menores.comunidad)}.</li>
          <li>El <b>${pct(bar.pct.parla)}</b> vive en un barrio vulnerable, la proporción más alta de los municipios grandes de la Comunidad. En 1991, ninguno.</li>
          <li>En Parla, <b>${fmt(imvHab.parla, 0)}</b> hogares cobran el IMV por cada 10.000 habitantes, ${Math.abs(imvHab.parla / E.pobreza.imv.por10000 - 2) < 0.15 ? 'el doble que' : fmt(imvHab.parla / E.pobreza.imv.por10000, 1) + ' veces'} en la Comunidad (${fmt(E.pobreza.imv.por10000, 0)}), en proporción a su pobreza; en España lo cobran solo ${fmt(Math.round(N.imvEspana.cobertura))} de cada 100 hogares con derecho (AIReF).</li>
          <li>El paro registrado es el más alto ${DE_LAS} ${anosPrimera === anosConDato ? `todos los años desde ${pa0}` : `en ${anosPrimera} de ${anosConDato} años`}; el <b>${pct(estudios.parla)}</b> de los adultos tiene la ESO como máximo.</li>
          <li>El Ayuntamiento gasta en servicios sociales unos <b>${eur(porPobre('parla'))}</b> por cada vecino en riesgo de pobreza, frente a ${eur(porPobre('getafe'))} en Getafe: ${lugar(deCiudades(porPobre)).toLowerCase()} (cálculo propio).</li>
        </ol>`,
      fuente: 'Las fuentes de cada dato, en su diapositiva: INE (ADRH 2024, Indicadores Urbanos), MIVAU-UPM (Catálogo de Barrios Vulnerables 2021), elDiario.es (IMV, dato de prensa), AIReF, SEPE, Ministerio de Hacienda (CONPREL). Gasto por vecino en riesgo: gasto social por habitante ÷ tasa de riesgo de pobreza.',
      guion: ['Seis datos; todos oficiales y comparables (el gasto por vecino en riesgo es cálculo propio).', 'Lo que sigue ya no son datos: opciones a debatir.'],
      notas: 'Si hay que quedarse con algo, con esto. Seis datos, todos oficiales y comparables. Lo que viene ahora ya no son datos: son opciones, para discutirlas aquí.'
    },
    {
      ante: '12 · Qué haría falta',
      titulo: 'Opciones a debatir, y a quién le toca cada una',
      html: `
        <div class="quien">
          <div class="quien__col"><h3>Estado<span>SEPE, Seguridad Social, IMV</span></h3><ul>
            <li>Una <b>oficina de la Seguridad Social</b> en Parla para el IMV y las pensiones.</li>
            <li>Que el IMV y las prestaciones por desempleo se <b>publiquen por municipio</b>.</li>
            <li><b>Reconocer el IMV de oficio</b>, cruzando Hacienda, padrón y Registro Civil, empezando por el complemento de infancia.</li>
          </ul></div>
          <div class="quien__col"><h3>Comunidad<span>Empleo y formación, servicios sociales</span></h3><ul>
            <li>Más <b>FP y certificados de profesionalidad</b> para adultos en Parla, con horarios compatibles con trabajar, y acreditar la experiencia de quien ya trabaja.</li>
            <li>Que la <b>oficina de empleo</b> de la Comunidad en Parla <b>publique sus resultados</b>.</li>
            <li>Que el reparto del dinero para servicios sociales tenga en cuenta <b>la necesidad de cada ciudad</b>, y que se publique cómo se calcula.</li>
          </ul></div>
          <div class="quien__col"><h3>Ayuntamiento<span>Servicios sociales, pagos, empleo, barrios</span></h3><ul>
            <li><b>Pagar a tiempo</b> a las entidades sociales.</li>
            <li>Acercar el <b>gasto en servicios sociales</b> al de las ciudades vecinas: hoy, ${eur(porPobre('parla'))} por vecino en riesgo de pobreza, frente a ${eur(porPobre('getafe'))} en Getafe.</li>
            <li>Reforzar la <b>Agencia Municipal de Empleo</b> y publicar cada año sus resultados.</li>
            <li><b>Más empleo en la ciudad</b>: suelo y facilidades para que se instalen empresas, y cláusulas en los contratos municipales para que contraten a vecinos de Parla.</li>
            <li>Planes en los <b>seis barrios vulnerables</b>.</li>
            <li><b>Buscar a los hogares con derecho</b> al IMV y acompañarles a pedirlo, con más personal en los servicios sociales municipales.</li>
          </ul></div>
        </div>`,
      fuente: 'Propuestas para el debate, ordenadas por la administración que tiene la competencia. Cada una responde a un dato de las diapositivas anteriores.',
      guion: ['Opciones para debatir aquí.', 'Estado: que el IMV llegue solo y se vea por municipio.', 'Comunidad: formación para adultos, resultados de su oficina de empleo y un reparto según la necesidad, publicado.', 'Ayuntamiento: pagar a tiempo, más gasto social, su agencia de empleo, empleo local, barrios y el IMV.'],
      notas: `En qué dato se apoya cada propuesta. Oficina y reconocimiento de oficio: en España el ${pct(N.imvEspana.noLoPiden, 0)} de los hogares con derecho no pide el IMV (AIReF), y Parla no tiene oficina de la Seguridad Social. Formación: el ${pct(estudios.parla)} de los adultos de 25 a 64 tiene la ESO como máximo. Oficinas de empleo: la de la Comunidad (${N.empleoParla.oficinaCM}) no publica resultados por oficina, solo totales de la red; la Agencia Municipal de Empleo (${N.empleoParla.agencia}) publicó memorias de 2020 a 2023 con ${Object.values(N.empleoParla.contratos).join(', ').replace(/, (\d+)$/, ' y $1')} contratos conseguidos en empresas, y en 2023 reconoce falta de personal. Reparto de la Comunidad: ${eur(aspHab.parla, 2)} por habitante, ${lugar(aspHab).toLowerCase()}, y ${eur(aspPob.parla, 2)} por vecino en riesgo, ${lugar(aspPob).toLowerCase()}. Dinero según la necesidad y gasto social: ${eur(porPobre('parla'))} por vecino en riesgo de pobreza frente a ${eur(porPobre('getafe'))} en Getafe (cálculo propio). Empleo local: ${fmt(puestos.parla, 1)} puestos de trabajo por cada 100 vecinos que trabajan. Barrios: el ${pct(bar.pct.parla)} de los vecinos vive en un barrio vulnerable. Pagar a tiempo: ${fmt(pmp.parla)} días de media.`
    },
    {
      clase: 'dia--portada',
      html: `
        <div class="portada__marca"><svg viewBox="31 55 384 256" aria-hidden="true">${ballena}</svg>Parla, a la cola</div>
        <p class="cierre__web">parlaalacola.com</p>
        <p class="cierre__frase">Parla casi dobló su población en treinta años.<br>Lo que necesita una ciudad de ese tamaño<br>no llegó al mismo ritmo.</p>
        <svg class="portada__ballena" viewBox="31 55 384 256" aria-hidden="true">${ballena}</svg>`,
      fuente: 'Todos los datos, con su fuente y su enlace, en la web.',
      guion: [`Parla pasó de ${fmt(crece.parla[0])} a ${fmt(crece.parla[3])} habitantes en treinta años, un ${pct(creceP.parla, 0)} más.`, 'Todo, con fuente y enlace, en la web.', 'Gracias.'],
      notas: `Población que analiza el Catálogo de Barrios Vulnerables (MIVAU-UPM) en los censos de 1991, 2001, 2011 y 2021: Parla ${crece.parla.map((v) => fmt(v)).join(', ')}; un ${pct(creceP.parla, 0)} más en treinta años, y ${fmt(100 * (crece.parla[2] - crece.parla[1]) / (crece.parla[3] - crece.parla[0]), 0)} de cada 100 vecinos ganados llegaron entre 2001 y 2011. En el mismo periodo, ${OTRAS.filter((id) => crece[id][0]).map((id) => `${NOMBRE[id]} +${pct(creceP[id], 0)}`).join(', ')}; Pinto no se analizaba en 1991. Fuente: ${E.fuentes.pobBarrios[0]}. Todo esto, y más, está en la web, con cada fuente enlazada.`
    }
  ];

  /* ── Montaje ────────────────────────────────────────────────────── */
  const total = DIAS.length;
  const ORADOR = new URLSearchParams(location.search).has('orador');

  /* Las notas: el guion en guiones cortos y, plegado debajo, «Si preguntan». */
  function notasHtml(i) {
    const d = DIAS[i];
    const g = (d.guion || []).map((t) => `<li>${t}</li>`).join('');
    return `<ul class="guion">${g}</ul>` +
      (d.notas ? `<details class="preguntan"><summary>Si preguntan</summary><p>${d.notas}</p></details>` : '');
  }

  /* Monta las diapositivas en un lienzo (la ventana principal tiene uno;
     la del orador, dos: la actual y la siguiente). */
  function montar(lienzo) {
    DIAS.forEach((d, i) => {
      const s = document.createElement('section');
      s.className = 'dia ' + (d.clase || '');
      s.dataset.n = i;
      const cab = d.titulo ? `<header><p class="dia__antetitulo">${d.ante}</p><h2 class="dia__titulo">${d.titulo}</h2>${d.sub ? `<p class="dia__sub">${d.sub}</p>` : ''}</header>` : '';
      const cuerpo = d.titulo ? `<div class="dia__cuerpo">${d.html}</div>` : d.html;
      s.innerHTML = cab + cuerpo + `<footer class="dia__pie"><p class="dia__fuente">${d.fuente || ''}</p><span class="dia__num">${i + 1} / ${total}</span></footer>`;
      lienzo.appendChild(s);
    });
  }
  const mostrar = (lienzo, i) => lienzo.querySelectorAll('.dia').forEach((s, k) => s.classList.toggle('activa', k === i));
  /* Escala un lienzo de 1920×1080 para que quepa en su caja. */
  function encajar(lienzo, caja) {
    const k = Math.min(caja.clientWidth / 1920, caja.clientHeight / 1080);
    lienzo.style.transform = `scale(${k}) translate(-50%, -50%)`;
  }

  /* ── Sincronía entre la ventana principal y la del orador ─────────
     postMessage con la referencia de la otra ventana: funciona servida por
     http y abierta con doble clic (file://). BroadcastChannel, de respaldo
     cuando se pierde la referencia (por ejemplo, si se recarga la principal). */
  let otra = ORADOR ? window.opener : null;
  let canal = null;
  try { canal = new BroadcastChannel('parla-presentacion'); } catch (e) { canal = null; }
  function avisar(msg) {
    msg.de = ORADOR ? 'orador' : 'principal';
    try { if (otra && !otra.closed) otra.postMessage(msg, '*'); } catch (e) { /* sin referencia */ }
    try { if (canal) canal.postMessage(msg); } catch (e) { /* sin canal */ }
  }
  function recibir(msg, origen) {
    if (!msg || typeof msg !== 'object' || msg.app !== 'parla-presentacion') return;
    if (msg.de === (ORADOR ? 'orador' : 'principal')) return;
    if (origen && !ORADOR) otra = origen;
    if (msg.tipo === 'ir' && msg.n !== actual) ir(msg.n, false);
    if (msg.tipo === 'hola') avisar({ app: 'parla-presentacion', tipo: 'ir', n: actual });
  }
  window.addEventListener('message', (e) => recibir(e.data, e.source));
  if (canal) canal.onmessage = (e) => recibir(e.data, null);

  let actual = 0;
  let pintar = () => {};
  function ir(i, propagar = true) {
    actual = Math.max(0, Math.min(total - 1, i));
    pintar();
    if (location.hash !== '#' + (actual + 1)) history.replaceState(null, '', location.pathname + location.search + '#' + (actual + 1));
    if (propagar) avisar({ app: 'parla-presentacion', tipo: 'ir', n: actual });
  }

  function abrirOrador() {
    const url = location.pathname + '?orador#' + (actual + 1);
    const w = window.open(url, 'parla-orador', 'width=1280,height=800');
    if (w) { otra = w; try { w.focus(); } catch (e) { /* nada */ } }
  }

  function teclas(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && /^(INPUT|BUTTON|SUMMARY|TEXTAREA)$/.test(e.target.tagName) && (e.key === ' ' || e.key === 'Enter')) return;
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); ir(actual + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); ir(actual - 1); }
    else if (k === 'Home') ir(0);
    else if (k === 'End') ir(total - 1);
    else if (!ORADOR && (k === 'f' || k === 'F')) {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(() => {});
    } else if (!ORADOR && (k === 'n' || k === 'N')) document.body.classList.toggle('con-notas');
    else if (!ORADOR && (k === 'p' || k === 'P')) abrirOrador();
    else if (ORADOR && (k === 'r' || k === 'R')) reiniciar();
  }
  document.addEventListener('keydown', teclas);

  let reiniciar = () => {};

  if (!ORADOR) {
    /* ── Ventana principal (proyector) ── */
    const lienzo = document.querySelector('#pase .lienzo');
    montar(lienzo);
    const notas = document.getElementById('notas');
    pintar = () => {
      mostrar(lienzo, actual);
      notas.innerHTML = `<h2>Notas · ${actual + 1} / ${total}</h2>` + notasHtml(actual);
    };
    const escalar = () => encajar(lienzo, document.getElementById('pase'));
    window.addEventListener('resize', escalar);
    escalar();
    document.getElementById('pase').addEventListener('click', (e) => {
      if (e.clientX < window.innerWidth * 0.25) ir(actual - 1); else ir(actual + 1);
    });
    document.getElementById('boton-orador').addEventListener('click', (e) => { e.stopPropagation(); abrirOrador(); });
    /* La ayuda se enseña unos segundos al abrir y no vuelve a salir. */
    document.body.classList.add('ayuda');
    setTimeout(() => document.body.classList.remove('ayuda'), 4000);
  } else {
    /* ── Ventana del orador ── */
    document.body.classList.add('modo-orador');
    document.title = 'Orador · ' + document.title;
    const o = document.getElementById('orador');
    o.hidden = false;
    const lAct = o.querySelector('.orador__actual .lienzo');
    const lSig = o.querySelector('.orador__siguiente .lienzo');
    montar(lAct); montar(lSig);
    const num = o.querySelector('.orador__num');
    const txt = o.querySelector('.orador__notas');
    const fin = o.querySelector('.orador__fin');
    pintar = () => {
      mostrar(lAct, actual);
      mostrar(lSig, actual + 1);
      fin.hidden = actual + 1 < total;
      num.textContent = `${actual + 1} / ${total}`;
      const d = DIAS[actual];
      txt.innerHTML = `<p class="orador__titulo">${d.titulo || (actual === 0 ? 'Portada' : 'Cierre')}</p>` + notasHtml(actual);
    };
    const escalar = () => {
      encajar(lAct, o.querySelector('.orador__actual'));
      encajar(lSig, o.querySelector('.orador__siguiente'));
    };
    window.addEventListener('resize', escalar);
    escalar();
    o.querySelector('.orador__ant').addEventListener('click', () => ir(actual - 1));
    o.querySelector('.orador__sig').addEventListener('click', () => ir(actual + 1));
    /* Cronómetro */
    const reloj = o.querySelector('.orador__reloj');
    let inicio = Date.now();
    const dos = (n) => String(n).padStart(2, '0');
    const tic = () => {
      const t = Math.floor((Date.now() - inicio) / 1000);
      reloj.textContent = `${dos(Math.floor(t / 60))}:${dos(t % 60)}`;
    };
    reiniciar = () => { inicio = Date.now(); tic(); };
    o.querySelector('.orador__reinicio').addEventListener('click', reiniciar);
    setInterval(tic, 500);
    tic();
  }

  const h = parseInt(location.hash.slice(1), 10);
  ir(Number.isFinite(h) ? h - 1 : 0, false);
  /* La del orador pide a la principal en qué diapositiva está. */
  if (ORADOR) avisar({ app: 'parla-presentacion', tipo: 'hola' });
})();
