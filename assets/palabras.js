/* ═══════════════════════════════════════════════════════════════════════
   LAS TASAS, DICHAS EN PALABRAS
   Una tasa («32,5 por cada 100») es exacta pero no se ve. Estas dos
   funciones le ponen al lado su traducción, calculada con la misma cifra:
     veces(2,2 / 1,0)        → «más del doble»
     unoPorCada(32,5, 100)   → «uno por cada tres»
   Las bandas son estrechas a propósito: si la cifra no cae claramente en una,
   se dice el porcentaje o las veces con su decimal, nunca algo más redondo de
   lo que es. Las usan sanidad (servicios.js), economia.js y vivienda.js, y
   valen en los dos sentidos: también cuando Parla sale mejor.
   ═══════════════════════════════════════════════════════════════════════ */

(function (raiz) {
  'use strict';

  const LETRA = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho',
    'nueve', 'diez', 'once', 'doce'];
  function letra(n) { return LETRA[n] || n.toLocaleString('es-ES', { useGrouping: true }); }
  function dec1(x) {
    return x.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }

  /* Cuántas veces es a lo que se compara (r = a / b), en palabras.
     Devuelve null si son casi iguales (menos de un 5 % de diferencia). */
  const MULT = { 2: ['el doble', 'la mitad'], 3: ['el triple', 'un tercio'], 4: ['el cuádruple', 'una cuarta parte'] };
  function veces(r) {
    if (!(r > 0) || !isFinite(r)) return null;
    if (Math.abs(r - 1) < 0.05) return null;
    const mayor = r > 1;
    const s = mayor ? r : 1 / r;   /* siempre ≥ 1 */
    for (let k = 2; k <= 4; k++) {
      const [mas, menos] = MULT[k];
      if (Math.abs(s - k) <= 0.05) return mayor ? mas : menos;
      /* casi el doble (1,8–1,95) / algo más de la mitad */
      if (s >= k - 0.2 && s < k - 0.05) return mayor ? 'casi ' + mas : 'algo más de ' + menos;
      /* más del doble (2,05–2,5) / menos de la mitad */
      if (s > k + 0.05 && s <= k + 0.5) return mayor ? 'más ' + mas.replace(/^el /, 'del ') : 'menos de ' + menos;
    }
    if (Math.abs(s - 1.5) <= 0.05) return mayor ? 'una vez y media' : 'dos tercios';
    if (s < 1.8) {
      /* A la decena: «1,8 frente a 1,0» no puede decir «un 76 %» sin parecer un
         error de cuenta, aunque sea la cifra sin redondear. */
      const p = Math.round((r - 1) * 10) * 10;
      if (p === 0) return null;
      return 'alrededor de un ' + Math.abs(p) + '\u00a0% ' + (p > 0 ? 'más' : 'menos');
    }
    /* Más allá de las bandas: las veces, con un decimal si hace falta. */
    if (!mayor) return null;
    return (Math.abs(r - Math.round(r)) <= 0.05 ? letra(Math.round(r)) : dec1(r)) + ' veces';
  }

  /* Una tasa «v por cada `por`», dicha como «uno por cada N».
     g: 'm' o 'f' (uno/una); sing: lo que se reparte en singular para el caso
     «uno por vecino» (p. ej. 'vecino'). */
  function unoPorCada(v, por, g, sing) {
    if (!(v > 0) || !isFinite(v)) return null;
    const uno = g === 'f' ? 'una' : 'uno';
    const unos = g === 'f' ? 'unas' : 'unos';
    const r = v / por;
    if (r >= 0.95) {
      const cada = sing ? ' por ' + sing : ' por cada uno';
      if (r < 1) return 'casi ' + uno + cada;
      const k = Math.round(r);
      const kk = k === 1 ? uno : letra(k);
      if (Math.abs(r - k) <= 0.05) return kk + cada;
      if (r < k) return 'casi ' + kk + cada;
      const f = Math.floor(r);
      return 'más de ' + (f === 1 ? uno : letra(f)) + cada;
    }
    const N = 1 / r;
    if (N < 2) return unos + ' ' + letra(Math.round(r * 10)) + ' por cada diez';
    const n = Math.round(N);
    const dev = (N - n) / n;
    if (Math.abs(dev) <= 0.03) return uno + ' por cada ' + letra(n);
    if (Math.abs(dev) <= 0.08) return (dev > 0 ? 'algo menos de ' : 'algo más de ') + uno + ' por cada ' + letra(n);
    if (N < 10) return uno + ' por cada ' + letra(Math.floor(N)) + ' o ' + letra(Math.ceil(N));
    return uno + ' por cada ' + letra(n);
  }

  const PALABRAS = { veces: veces, unoPorCada: unoPorCada };
  if (typeof module === 'object' && module.exports) module.exports = PALABRAS;
  else raiz.PALABRAS = PALABRAS;
})(typeof window !== 'undefined' ? window : globalThis);
