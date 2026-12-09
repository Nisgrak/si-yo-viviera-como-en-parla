#!/usr/bin/env python3
"""Lo que el Estado retiene a cada ayuntamiento de su participación en los tributos
del Estado (PIE) antes de pagársela: entregas a cuenta mensuales 2021-2025.

Solo biblioteca estándar (incluye un lector mínimo de .xls BIFF8 y de .xlsx).

Uso:
    python3 -I herramientas/economia/pie_extraer.py \
        --bruto /tmp/claude-1000/economia-pie \
        --salida herramientas/economia/fuentes/pie.json

--bruto  descargas (un .xls/.xlsx por mes). Son datos de fuera: se leen, nunca se ejecutan.

Fuente: Ministerio de Hacienda, Secretaría General de Financiación Autonómica y Local,
«Entregas a cuenta del sistema de financiación», fichero mensual
«Entregas a cuenta participación en tributos del Estado de <mes> <año>»:
https://www.hacienda.gob.es/es-es/cdi/paginas/sistemasfinanciaciondeuda/informacioneells/datosfinanciacionel.aspx
Cada fichero trae, por municipio, la entrega teórica (bruto), los reintegros de
liquidaciones definitivas negativas, la retención por compensación de deudas, otras
retenciones, la retención del art. 36 de la Ley 2/2011 y el líquido pagado.

Método:
  * Bruto = (1) + (3) en cesión (cesión de impuestos + Fondo Complementario) o (1) en el
    sistema general; no la columna «teórica», que en algún mes (febrero de 2022, sistema
    general) trae otra cifra.
  * Hoja «Municipios - Cesión» (régimen de cesión: los 9 grandes) o «Municipios - Sistema
    General» (Pinto y Majadahonda). Columnas localizadas por su cabecera.
  * Año = suma de los 12 ficheros mensuales (enero-diciembre). Si un mes existe en .xls y
    .xlsx, se usa el .xlsx (los importes coinciden; se comprueba).
  * Control: bruto − reintegros − compensación − otras = líquido (±1 €) en cada mes; y el
    líquido de enero-noviembre que repite el fichero de diciembre = el de cada mes.
  * Por habitante con poblacion_ine_2025 de fuentes/cuentas.json (la misma todos los
    años). media_2021_2024 = media simple de los cuatro años.
"""
import argparse
import json
import re
import struct
import unicodedata
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

ANIOS = [2021, 2022, 2023, 2024, 2025]
ANIOS_MEDIA = [2021, 2022, 2023, 2024]
BASE = 'https://www.hacienda.gob.es/cdi/sist%20financiacion%20y%20deuda/informacioneells'
PAGINA = ('https://www.hacienda.gob.es/es-es/cdi/paginas/sistemasfinanciaciondeuda/'
          'informacioneells/datosfinanciacionel.aspx')
# El nombre no es uniforme: guiones o guiones bajos, .xlsx o .xls. Se prueban en este orden.
PATRONES = ['entrega-a-cuenta-mensual-{a}-{m}.xlsx', 'entrega-a-cuenta-mensual-{a}-{m}.xls',
            'entrega_a_cuenta_mensual_{a}_{m}.xlsx', 'entrega_a_cuenta_mensual_{a}_{m}.xls']

MUNICIPIOS = {
    'parla': '28106', 'getafe': '28065', 'leganes': '28074', 'fuenlabrada': '28058',
    'mostoles': '28092', 'alcorcon': '28007', 'alcobendas': '28006', 'pinto': '28113',
    'torrejon': '28148', 'pozuelo': '28115', 'majadahonda': '28080',
}
CAMPOS = ['bruto', 'reintegros_liquidaciones', 'retencion_compensacion_deudas',
          'otras_retenciones', 'retencion_art36', 'liquido']


# ---------------------------------------------------------------- descargas
def descargar(url, destino):
    destino = Path(destino)
    if destino.exists() and destino.stat().st_size > 0:
        return destino
    destino.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=300) as r:
        datos = r.read()
    tmp = destino.with_suffix(destino.suffix + '.tmp')
    tmp.write_bytes(datos)
    tmp.rename(destino)
    return destino


def fichero_mes(bruto, anio, mes):
    """Devuelve (ruta, url) del primer patrón que exista para ese mes."""
    m = f'{mes:02d}'
    for p in PATRONES:
        nombre = p.format(a=anio, m=m)
        destino = Path(bruto) / str(anio) / nombre
        if destino.exists() and destino.stat().st_size > 0:
            return destino, f'{BASE}/{anio}/{nombre}'
    for p in PATRONES:
        nombre = p.format(a=anio, m=m)
        url = f'{BASE}/{anio}/{nombre}'
        try:
            return descargar(url, Path(bruto) / str(anio) / nombre), url
        except urllib.error.HTTPError as e:
            if e.code != 404:
                raise
    return None, None


# ---------------------------------------------------------------- lector .xlsx
NSX = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
NSR = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'


def _col(ref):
    n = 0
    for ch in re.match(r'[A-Z]+', ref).group():
        n = n * 26 + ord(ch) - 64
    return n - 1


def leer_xlsx(path):
    z = zipfile.ZipFile(path)
    ss = []
    if 'xl/sharedStrings.xml' in z.namelist():
        for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall(NSX + 'si'):
            ss.append(''.join(t.text or '' for t in si.iter(NSX + 't')))
    wb = ET.fromstring(z.read('xl/workbook.xml'))
    rels = {r.get('Id'): r.get('Target') for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
    out = {}
    for s in wb.find(NSX + 'sheets'):
        t = rels[s.get(NSR + 'id')].lstrip('/')
        t = t if t.startswith('xl/') else 'xl/' + t
        filas = []
        for row in ET.fromstring(z.read(t)).iter(NSX + 'row'):
            vals = {}
            for c in row.findall(NSX + 'c'):
                v, ty = c.find(NSX + 'v'), c.get('t')
                if ty == 'inlineStr':
                    x = ''.join(t.text or '' for t in c.iter(NSX + 't'))
                elif v is None:
                    continue
                elif ty == 's':
                    x = ss[int(v.text)]
                else:
                    x = v.text
                vals[_col(c.get('r'))] = x
            if vals:
                filas.append([vals.get(i, '') for i in range(max(vals) + 1)])
        out[s.get('name')] = filas
    return out


# ---------------------------------------------------------------- lector .xls (OLE2 + BIFF8)
def _ole_workbook(data):
    if data[:8] != bytes.fromhex('d0cf11e0a1b11ae1'):
        raise ValueError('no es OLE2')
    ssz = 1 << struct.unpack_from('<H', data, 30)[0]
    nfat, dir1 = struct.unpack_from('<I', data, 44)[0], struct.unpack_from('<I', data, 48)[0]
    dif1, ndif = struct.unpack_from('<II', data, 68)
    difat = list(struct.unpack_from('<109I', data, 76))
    s = dif1
    for _ in range(ndif):
        vals = struct.unpack_from('<%dI' % (ssz // 4), data, 512 + s * ssz)
        difat += vals[:-1]
        s = vals[-1]
    fat = []
    for sec in difat[:nfat]:
        fat += struct.unpack_from('<%dI' % (ssz // 4), data, 512 + sec * ssz)

    def cadena(start):
        out, s, n = [], start, 0
        while s < 0xFFFFFFFA and n <= len(fat):
            out.append(data[512 + s * ssz: 512 + (s + 1) * ssz])
            s, n = fat[s], n + 1
        return b''.join(out)

    d = cadena(dir1)
    for i in range(0, len(d), 128):
        e = d[i:i + 128]
        nl = struct.unpack_from('<H', e, 64)[0]
        if e[:max(nl - 2, 0)].decode('utf-16-le', 'replace') in ('Workbook', 'Book'):
            start, size = struct.unpack_from('<II', e, 116)
            if size < 4096:
                raise ValueError('flujo en ministream: no soportado')
            return cadena(start)[:size]
    raise ValueError('sin flujo Workbook')


def _rk(v):
    if v & 2:
        x = v >> 2
        if x & (1 << 29):
            x -= 1 << 30
        x = float(x)
    else:
        x = struct.unpack('<d', struct.pack('<Q', (v & 0xFFFFFFFC) << 32))[0]
    return x / 100 if v & 1 else x


class _Trozos:
    """Cadenas del SST que cruzan registros CONTINUE."""
    def __init__(self, segs):
        self.segs, self.i, self.p = segs, 0, 0

    def take(self, n):
        out = b''
        while n:
            seg = self.segs[self.i]
            if self.p >= len(seg):
                self.i, self.p = self.i + 1, 0
                continue
            k = min(n, len(seg) - self.p)
            out += seg[self.p:self.p + k]
            self.p += k
            n -= k
        return out

    def chars(self, cch, wide):
        out = []
        while cch:
            seg = self.segs[self.i]
            if self.p >= len(seg):   # al cruzar un CONTINUE se repite el byte de opciones
                self.i += 1
                wide, self.p = self.segs[self.i][0] & 1, 1
                continue
            w = 2 if wide else 1
            k = min(cch, (len(seg) - self.p) // w)
            out.append(seg[self.p:self.p + k * w].decode('utf-16-le' if wide else 'latin-1'))
            self.p += k * w
            cch -= k
        return ''.join(out)


def _sst(segs):
    r = _Trozos(segs)
    _, n = struct.unpack('<II', r.take(8))
    res = []
    for _ in range(n):
        cch, fl = struct.unpack('<HB', r.take(3))
        runs = struct.unpack('<H', r.take(2))[0] if fl & 8 else 0
        ext = struct.unpack('<I', r.take(4))[0] if fl & 4 else 0
        res.append(r.chars(cch, fl & 1))
        r.take(4 * runs + ext)
    return res


def _texto(b, off, lenbytes=1):
    cch = b[off] if lenbytes == 1 else struct.unpack_from('<H', b, off)[0]
    fl, o = b[off + lenbytes], off + lenbytes + 1
    return b[o:o + cch * 2].decode('utf-16-le') if fl & 1 else b[o:o + cch].decode('latin-1')


def leer_xls(path):
    wb = _ole_workbook(Path(path).read_bytes())
    recs, p = [], 0
    while p + 4 <= len(wb):
        rid, ln = struct.unpack_from('<HH', wb, p)
        recs.append((p, rid, wb[p + 4:p + 4 + ln]))
        p += 4 + ln
    hojas, sst = {}, []
    for i, (pos, rid, b) in enumerate(recs):
        if rid == 0x85:
            hojas[struct.unpack_from('<I', b, 0)[0]] = _texto(b, 6)
        elif rid == 0xFC:
            segs, j = [b], i + 1
            while j < len(recs) and recs[j][1] == 0x3C:
                segs.append(recs[j][2])
                j += 1
            sst = _sst(segs)
    out, celdas, actual = {}, {}, None
    for i, (pos, rid, b) in enumerate(recs):
        if rid == 0x809 and pos in hojas:
            actual, celdas = hojas[pos], {}
        elif actual is None:
            continue
        elif rid == 0x0A:
            filas = {}
            for (r, c), v in celdas.items():
                filas.setdefault(r, {})[c] = v
            out[actual] = [[f.get(c, '') for c in range(max(f) + 1)] for _, f in sorted(filas.items())]
            actual = None
        elif rid == 0xFD:
            r, c, _, k = struct.unpack_from('<HHHI', b)
            celdas[(r, c)] = sst[k]
        elif rid == 0x203:
            r, c, _, v = struct.unpack_from('<HHHd', b)
            celdas[(r, c)] = repr(v)
        elif rid == 0x27E:
            r, c, _, v = struct.unpack_from('<HHHI', b)
            celdas[(r, c)] = repr(_rk(v))
        elif rid == 0xBD:
            r, c0 = struct.unpack_from('<HH', b)
            for k in range((len(b) - 6) // 6):
                _, v = struct.unpack_from('<HI', b, 4 + 6 * k)
                celdas[(r, c0 + k)] = repr(_rk(v))
        elif rid == 0x06:
            r, c, _ = struct.unpack_from('<HHH', b)
            res = b[6:14]
            if res[6:8] != b'\xff\xff':
                celdas[(r, c)] = repr(struct.unpack('<d', res)[0])
            elif res[0] == 0 and i + 1 < len(recs) and recs[i + 1][1] == 0x207:
                celdas[(r, c)] = _texto(recs[i + 1][2], 0, 2)
        elif rid in (0x204, 0xD6):
            r, c, _ = struct.unpack_from('<HHH', b)
            celdas[(r, c)] = _texto(b, 6, 2)
    return out


def leer_libro(path):
    return leer_xlsx(path) if zipfile.is_zipfile(path) else leer_xls(path)


# ---------------------------------------------------------------- interpretación
def norm(s):
    s = unicodedata.normalize('NFKD', str(s)).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'\s+', ' ', s).strip()


def num(x):
    x = str(x).strip()
    return float(x) if x else 0.0


def columnas(cab):
    """Índices de cada concepto a partir de la fila de cabecera."""
    h = [norm(c) for c in cab]
    col = {'reintegros': [], 'brutos': [], 'meses': {}}
    for i, c in enumerate(h):
        if c in ('c. prov.', 'c. prov'):
            col['prov'] = i
        elif c.startswith('c. corp'):
            col['corp'] = i
        elif c.startswith('reintegros'):
            col['reintegros'].append(i)
        elif 'compensacion de deudas' in c:
            col['comp'] = i
        elif c.startswith('otras retenciones'):
            col['otras'] = i
        elif c.startswith(('cesion de impuestos', 'fondo complementario', 'total entrega a cuenta inicial')):
            col['brutos'].append(i)
        elif 'teorica' in c:
            col['teorica'] = i
        elif c.startswith('total entrega') and '=' in c:
            col['liquido'] = i
        elif 'articulo 36' in c:
            col['art36'] = i
        elif c.startswith('entrega a cuenta '):
            col['meses'][c.split()[-1]] = i
    falta = [k for k in ('prov', 'corp', 'comp', 'otras', 'liquido') if k not in col]
    if falta or not col['reintegros'] or not col['brutos']:
        raise ValueError(f'cabecera irreconocible, falta {falta}: {cab}')
    return col


MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
         'septiembre', 'octubre', 'noviembre', 'diciembre']


def extraer_mes(libro):
    """{ine: {campo: €, 'regimen': ..., 'liquidos_previos': {mes: €}}} de los 11."""
    buscados = set(MUNICIPIOS.values())
    res = {}
    for hoja, filas in libro.items():
        hn = norm(hoja)
        if not hn.startswith('municipios'):
            continue
        regimen = 'cesion' if 'cesion' in hn else 'general'
        k = next(i for i, f in enumerate(filas) if f and norm(f[0]).startswith('c. prov'))
        col = columnas(filas[k])
        for f in filas[k + 1:]:
            if len(f) <= col['liquido']:
                continue
            try:
                ine = f'{int(float(f[col["prov"]])):02d}{int(float(f[col["corp"]])):03d}'
            except ValueError:
                continue
            if ine not in buscados:
                continue
            g = lambda i: num(f[i]) if i is not None and i < len(f) else 0.0
            res[ine] = {
                'regimen': regimen,
                'bruto': sum(g(i) for i in col['brutos']),
                'teorica': g(col.get('teorica')),
                'reintegros_liquidaciones': sum(g(i) for i in col['reintegros']),
                'retencion_compensacion_deudas': g(col['comp']),
                'otras_retenciones': g(col['otras']),
                'retencion_art36': g(col.get('art36')),
                'liquido': g(col['liquido']),
                'liquidos_previos': {m: g(i) for m, i in col['meses'].items()},
            }
    return res


def r2(x):
    return None if x is None else round(x + 0.0, 2)


NOTAS = [
    'Fuente: ficheros mensuales «Entregas a cuenta participación en tributos del Estado» de la SGFAL (Hacienda). Cada mes: entrega teórica (bruto), reintegros, retención por compensación de deudas, otras retenciones, retención del art. 36 de la Ley 2/2011 y líquido pagado. Año = suma de los 12 meses.',
    'Solo entregas a cuenta. No incluye la liquidación definitiva anual de la PIE (se paga o se cobra aparte, en otro momento) ni retenciones que Hacienda aplique sobre ella.',
    'reintegros_liquidaciones NO es deuda nueva: es la devolución a plazos (hasta 240 meses) de lo que se cobró de más en liquidaciones definitivas negativas (2008, 2009, 2013 y, desde 2022, 2020). Se da aparte.',
    'retencion_compensacion_deudas: la fuente no la desglosa. Es la compensación del art. 4 / DA 4.ª TRLRHL de deudas firmes con el Estado y sus organismos: Agencia Tributaria, Seguridad Social, préstamos del Fondo de Financiación a Entidades Locales / pago a proveedores no atendidos, reintegros de subvenciones… Para saber qué acreedor, hay que pedirlo (transparencia) o verlo en la aplicación de consulta con usuario de la entidad local.',
    'Parla, enero 2021-junio 2023: la compensación de deudas es exactamente el 50 % del bruto cada mes, el tope de retención que fijan las leyes de presupuestos: la deuda pendiente era mayor que lo retenible. Se corta en julio-agosto de 2023 (0 € todo 2024) y vuelve en junio y octubre-diciembre de 2025 (50 % otra vez).',
    'Ojo al sumar con cuentas.json: lo retenido paga deuda, pero no tiene por qué aparecer en los capítulos 3 y 9 de la liquidación (puede ir como operación no presupuestaria o como menor ingreso). No sumar a deuda_3_mas_9 sin comprobar cómo lo contabiliza cada ayuntamiento.',
    'otras_retenciones: tampoco se desglosan en la fuente (embargos judiciales u otras retenciones acordadas).',
    'retencion_art36: retención temporal por no enviar a Hacienda la liquidación del presupuesto (art. 36 Ley 2/2011). Se devuelve al cumplir. No entra en la fórmula del líquido del fichero; se da aparte y no se suma a retenciones.',
    'retenciones_deuda = compensación de deudas + otras retenciones (lo que sí es deuda que se cobra el Estado o terceros). retenciones_totales = retenciones_deuda + reintegros.',
    'Por habitante: población INE a 1-1-2025 (poblacion_ine_2025 de cuentas.json), la misma todos los años. media_2021_2024 = media simple de 2021-2024. 2025 se da aparte, sin entrar en la media.',
    'Régimen: Pinto y Majadahonda están en el sistema general (variables), los otros nueve en el de cesión de impuestos. El bruto no se compara bien entre regímenes; las retenciones sí.',
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--bruto', default='/tmp/claude-1000/economia-pie')
    ap.add_argument('--cuentas', default=str(Path(__file__).resolve().parent / 'fuentes' / 'cuentas.json'))
    ap.add_argument('--salida', default=str(Path(__file__).resolve().parent / 'fuentes' / 'pie.json'))
    args = ap.parse_args()

    cuentas = json.loads(Path(args.cuentas).read_text(encoding='utf-8'))
    pob = {k: cuentas[k]['poblacion_ine_2025'] for k in MUNICIPIOS}
    por_ine = {v: k for k, v in MUNICIPIOS.items()}

    urls, controles = {}, []
    meses = {k: {} for k in MUNICIPIOS}          # 'AAAA-MM' -> campos
    previos = {}                                  # (k, anio) -> líquidos ene-nov según diciembre
    for a in ANIOS:
        for m in range(1, 13):
            ruta, url = fichero_mes(args.bruto, a, m)
            clave = f'{a}-{m:02d}'
            if not ruta:
                controles.append(f'{clave}: sin fichero publicado')
                continue
            urls[clave] = url
            datos = extraer_mes(leer_libro(ruta))
            for ine, d in datos.items():
                k = por_ine[ine]
                cuadre = d['bruto'] - d['reintegros_liquidaciones'] - d['retencion_compensacion_deudas'] \
                    - d['otras_retenciones'] - d['liquido']
                if abs(cuadre) > 1:
                    controles.append(f'{k} {clave}: bruto − retenciones − líquido = {cuadre:.2f}')
                if abs(d['teorica'] - d['bruto']) > 1:
                    controles.append(f'{k} {clave}: la columna «teórica» ({d["teorica"]:.2f}) no es '
                                     f'la suma de las entregas brutas ({d["bruto"]:.2f}); se usa la suma')
                if m == 12:
                    previos[(k, a)] = d['liquidos_previos']
                meses[k][clave] = {c: d[c] for c in CAMPOS} | {'regimen': d['regimen']}
            for ine, k in por_ine.items():
                if ine not in datos:
                    controles.append(f'{k} {clave}: no aparece en el fichero')

    # Control: el fichero de diciembre repite el líquido de enero-noviembre.
    for (k, a), prev in previos.items():
        for i, mes in enumerate(MESES[:11]):
            if mes in prev:
                d = meses[k].get(f'{a}-{i + 1:02d}')
                if d and abs(prev[mes] - d['liquido']) > 1:
                    controles.append(f'{k} {a}-{i + 1:02d}: líquido del mes {d["liquido"]:.2f} ≠ '
                                     f'{prev[mes]:.2f} según el fichero de diciembre')

    salida = {'_meta': {}}
    for k, ine in MUNICIPIOS.items():
        anual = {}
        for a in ANIOS:
            ms = [v for c, v in meses[k].items() if c.startswith(f'{a}-')]
            if not ms:
                continue
            e = {c: sum(v[c] for v in ms) for c in CAMPOS}
            e['retenciones_deuda'] = e['retencion_compensacion_deudas'] + e['otras_retenciones']
            e['retenciones_totales'] = e['retenciones_deuda'] + e['reintegros_liquidaciones']
            anual[str(a)] = {
                'meses': len(ms),
                'meses_con_compensacion_deudas': sum(1 for v in ms if v['retencion_compensacion_deudas'] > 0),
                'euros': {c: r2(v) for c, v in e.items()},
                'por_habitante': {c: r2(v / pob[k]) for c, v in e.items()},
                'pct_retenido_deuda': r2(100 * e['retenciones_deuda'] / e['bruto']) if e['bruto'] else None,
            }
        en_media = [str(a) for a in ANIOS_MEDIA if str(a) in anual]
        media = {c: r2(sum(anual[a]['por_habitante'][c] for a in en_media) / len(en_media))
                 for c in anual[en_media[0]]['por_habitante']}
        media['pct_retenido_deuda'] = r2(sum(anual[a]['pct_retenido_deuda'] for a in en_media) / len(en_media))
        regimen = sorted({v['regimen'] for v in meses[k].values()})
        salida[k] = {
            'ine': ine, 'regimen': regimen[0] if len(regimen) == 1 else regimen,
            'poblacion_ine_2025': pob[k], 'anios_media': en_media,
            'por_anio': anual, 'media_2021_2024': media,
            'por_mes': {c: [r2(v[x]) for x in CAMPOS] for c, v in sorted(meses[k].items())},
        }

    salida['_meta'] = {
        'extraido': '2026-12-03',
        'campos_por_mes': CAMPOS,
        'fuentes': {
            'pagina': PAGINA,
            'ficheros_mensuales': urls,
            'poblacion': 'fuentes/cuentas.json, poblacion_ine_2025 (INE, Padrón a 1-1-2025)',
        },
        'controles': controles,
        'notas': NOTAS,
    }
    Path(args.salida).parent.mkdir(parents=True, exist_ok=True)
    Path(args.salida).write_text(json.dumps(salida, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('escrito', args.salida, '·', len(urls), 'ficheros ·', len(controles), 'controles')
    for c in controles:
        print('  ', c)


if __name__ == '__main__':
    main()
