#!/usr/bin/env python3
"""Escribe herramientas/economia/fuentes/pobreza.json: la pobreza, la renta
mediana y lo que la acompaña, de las once ciudades, la Comunidad de Madrid y
España. Lo lee herramientas/economia.py, que lo pasa a datos/economia.js.

    INE, Atlas de Distribución de Renta de los Hogares (ADRH) 2024. El umbral
    es el 60 % (o el 40 %) de la mediana de España, el mismo para todos. Los
    municipios salen de las tablas de la provincia de Madrid; la Comunidad y
    España, de las nacionales:
        31102 / 53694  bajo el 60 % y el 40 % de la mediana
        31103 / 53695  lo mismo por edad (menores de 18, 18 a 64, 65 o más)
        31104 / 53696  lo mismo por nacionalidad (española, extranjera)
        31099 / 53690  bajo 7.500 € por unidad de consumo (umbral fijo)
        31105 / 53776  porcentaje de población española
        53689          renta mediana por unidad de consumo y renta bruta por
                       persona de la Comunidad y España (la de los municipios
                       ya está en fuentes/renta.json)
        53688          Gini y P80/P20 de la Comunidad
    MIVAU y UPM (giau+s), Catálogo de Barrios Vulnerables 2021: fichero
    resumen de la Comunidad de Madrid (población en barrios vulnerables de
    los municipios analizados, 1991, 2001, 2011 y 2021)
    Comunidad de Madrid, afiliados a la Seguridad Social por lugar de
    residencia y tipo de jornada, municipios, a 1 de enero de 2014 a 2026
    Agencia Tributaria, IRPF 2024, Comunidad de Madrid: rendimiento neto
    reducido del trabajo por declaración (el de los municipios está en
    fuentes/renta.json)
    elDiario.es, hogares con Ingreso Mínimo Vital por municipio, junio de 2025
    (datos de la Seguridad Social pedidos por transparencia): dato de prensa

Las cuentas propias son tres, y la página las dice: el porcentaje a tiempo
parcial (parcial entre completo + parcial + fijo discontinuo, sin «no
consta»), el IMV de la Comunidad (suma de hogares entre suma de habitantes de
sus municipios en la tabla de elDiario.es) y el 60 % de la mediana de España.

Descarga a herramientas/.cache/pobreza/ lo que falta, sin ejecutar nada de lo
descargado. Las tablas 31103 y 31104 son de cientos de megas: se leen en
flujo y se guardan solo las filas de las once ciudades. El resumen del
catálogo de barrios no tiene enlace directo estable: se baja a mano del
conjunto de datos (enlace en FUENTES['barrios']) y se deja en la caché con el
nombre bbvv2021-madrid-resumen.pdf. Necesita pdftotext.

Uso:
    python3 -I herramientas/economia/pobreza.py [carpeta-de-caché]

Solo usa la biblioteca estándar.
"""
import csv
import io
import json
import re
import subprocess
import sys
import urllib.request
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CACHE = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'herramientas/.cache/pobreza'
SALIDA = RAIZ / 'herramientas/economia/fuentes/pobreza.json'
UA = {'User-Agent': 'Mozilla/5.0'}
ANIO = 2024

# id de la web → (código INE, nombre en el INE y en las demás fuentes)
CIUDADES = {
    'parla': ('28106', 'Parla'), 'getafe': ('28065', 'Getafe'), 'leganes': ('28074', 'Leganés'),
    'fuenlabrada': ('28058', 'Fuenlabrada'), 'mostoles': ('28092', 'Móstoles'),
    'alcorcon': ('28007', 'Alcorcón'), 'alcobendas': ('28006', 'Alcobendas'), 'pinto': ('28113', 'Pinto'),
    'torrejon': ('28148', 'Torrejón de Ardoz'), 'pozuelo': ('28115', 'Pozuelo de Alarcón'),
    'majadahonda': ('28080', 'Majadahonda'),
}
COMUNIDAD, ESPANA = 'Madrid, Comunidad de', 'Total Nacional'

API = 'https://servicios.ine.es/wstempus/js/ES/DATOS_TABLA/{}?nult=2'
CSV_INE = 'https://www.ine.es/jaxiT3/files/t/es/csv_bdsc/{}.csv'
INE = 'https://www.ine.es/jaxiT3/Tabla.htm?t={}'
DESCARGAS = {f'ine{t}.json': API.format(t) for t in
             (31102, 31099, 31105, 53694, 53695, 53696, 53690, 53776, 53689, 53688)}
DESCARGAS.update({
    'imv-eldiario.csv': 'https://datawrapper.dwcdn.net/nlByr/23/dataset.csv',
    'afiliados-jornada.csv': 'https://datos.comunidad.madrid/dataset/abe62f9b-36a7-4d5e-94f9-0e22d267c2a4/resource/a61cad75-af46-4e49-bebb-b1eb8e99a166/download/afiliados-a-la-seguridad-social-por-lugar-de-residencia-y-tipo-de-jornada.-municipios.csv',
    'aeat-irpf-madrid.html': 'https://sede.agenciatributaria.gob.es/AEAT/Contenidos_Comunes/La_Agencia_Tributaria/Estadisticas/Publicaciones/sites/irpfmunicipios/2024/jrubik648cf9e94381eebe74ff6260521b644c87ba283c.html',
})

FUENTES = {
    'umbrales': ['INE · Atlas de Distribución de Renta de los Hogares 2024: población bajo umbrales relativos, Comunidad y España (tabla 53694)',
                 INE.format(53694)],
    'umbralesMun': ['INE · Atlas de Distribución de Renta de los Hogares 2024: población bajo umbrales relativos, municipios (tabla 31102)',
                    INE.format(31102)],
    'edad': ['INE · Atlas de Distribución de Renta de los Hogares 2024: umbrales relativos por edad (tablas 31103 y 53695)',
             INE.format(53695)],
    'nacionalidad': ['INE · Atlas de Distribución de Renta de los Hogares 2024: umbrales relativos por nacionalidad (tablas 31104 y 53696)',
                     INE.format(53696)],
    'fijo': ['INE · Atlas de Distribución de Renta de los Hogares 2024: población bajo umbrales fijos (tablas 31099 y 53690)',
             INE.format(53690)],
    'demografia': ['INE · Atlas de Distribución de Renta de los Hogares 2024: indicadores demográficos (tablas 31105 y 53776)',
                   INE.format(53776)],
    'rentaCcaa': ['INE · Atlas de Distribución de Renta de los Hogares 2024: renta media y mediana de la Comunidad y de España (tabla 53689)',
                  INE.format(53689)],
    'giniCcaa': ['INE · Atlas de Distribución de Renta de los Hogares 2024: Gini y P80/P20 de la Comunidad (tabla 53688)',
                 INE.format(53688)],
    'barrios': ['Ministerio de Vivienda y Agenda Urbana y Universidad Politécnica de Madrid (giau+s) · Catálogo de Barrios Vulnerables 2021, fichero resumen de la Comunidad de Madrid',
                'https://doi.org/10.21950/UNXBWZ'],
    'jornada': ['Comunidad de Madrid · Afiliados a la Seguridad Social por lugar de residencia y tipo de jornada, municipios',
                'https://datos.comunidad.madrid/dataset/afiliados_por_residencia_y_jornada'],
    'irpfCcaa': ['Agencia Tributaria · Estadística de los declarantes del IRPF 2024, Comunidad de Madrid',
                 DESCARGAS['aeat-irpf-madrid.html']],
    'airef': ['AIReF · 5.ª Opinión sobre el Ingreso Mínimo Vital, resumen ejecutivo (Opinión 2/26, julio de 2026), páginas 4 y 7',
              'https://www.airef.es/wp-content/uploads/2026/07/IMV/IMV_Opinion5_Resumen_Ejecutivo.pdf'],
    'imv': ['elDiario.es, 17-8-2025, con datos de la Seguridad Social de junio de 2025 pedidos por transparencia: hogares con Ingreso Mínimo Vital por municipio',
            'https://www.eldiario.es/economia/mapa-ingreso-minimo-vital-explica-combate-pobreza-municipio-municipio_1_12535873.html'],
}


# AIReF, 5.ª Opinión sobre el IMV, resumen ejecutivo (julio de 2026), a mano
# desde el PDF (el servidor de la AIReF no deja descargarlo con un script).
# Territorio fiscal común: sin País Vasco ni Navarra. Página 4, «El IMV en
# cifras»: hogares que podrían haberlo recibido en 2025, los que lo recibían a
# diciembre de 2025 y los elegibles que no lo solicitan (IMV y CAPI). Página 7:
# la cobertura, «hasta el 44,2 % de los hogares potenciales en el IMV y el
# 27,9 % en el CAPI».
AIREF = {'anio': 2025, 'potenciales': 1031442, 'cobran': 455401, 'cobertura': 44.2,
         'noLoPiden': 52, 'noPidenCapi': 71, 'coberturaCapi': 27.9}


def traer():
    CACHE.mkdir(parents=True, exist_ok=True)
    for f, u in DESCARGAS.items():
        if not (CACHE / f).exists():
            print('descargando', f)
            (CACHE / f).write_bytes(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=300).read())
    # Las dos tablas grandes: en flujo, solo las filas de las once ciudades
    # (sin distritos ni secciones).
    inicio = tuple(f'{c} {n};;;' for c, n in CIUDADES.values())
    for t in (31103, 31104):
        f = CACHE / f'ine{t}.csv'
        if f.exists():
            continue
        print('descargando y filtrando', t)
        with urllib.request.urlopen(urllib.request.Request(CSV_INE.format(t), headers=UA), timeout=600) as r, \
                open(f, 'w', encoding='utf-8') as out:
            for i, linea in enumerate(io.TextIOWrapper(r, encoding='utf-8-sig')):
                if i == 0 or linea.startswith(inicio):
                    out.write(linea)
    if not (CACHE / 'bbvv2021-madrid-resumen.pdf').exists():
        sys.exit('Falta bbvv2021-madrid-resumen.pdf en la caché: bájalo de ' + FUENTES['barrios'][1])


def api(t):
    """{nombre de la serie: valor de ANIO} de una tabla de la API del INE."""
    out = {}
    for s in json.loads((CACHE / f'ine{t}.json').read_text(encoding='utf-8')):
        for x in s['Data']:
            if x['Anyo'] == ANIO and x['Valor'] is not None:
                out[s['Nombre'].strip()] = x['Valor']
    return out


def de(tabla, quien, resto):
    """El valor de `quien` (nombre del INE) en una serie que acaba en `resto`."""
    return tabla[f'{quien}. {resto}'.strip()]


def umbral(p):
    return f'Población con ingresos por unidad de consumo por debajo {p}% de la mediana. Dato base.'


def grande(t, columna):
    """Las filas de una de las dos tablas grandes: {(id, grupo, umbral): valor}."""
    por_nombre = {f'{c} {n}': i for i, (c, n) in CIUDADES.items()}
    out = {}
    with open(CACHE / f'ine{t}.csv', encoding='utf-8-sig') as f:
        for r in csv.DictReader(f, delimiter=';'):
            if r['Periodo'] != str(ANIO) or r['Sexo'] != 'Total' or r['Municipios'] not in por_nombre:
                continue
            m = re.search(r'debajo (\d+)% de la mediana', r['Distribución de la renta por unidad de consumo'])
            if not m or m.group(1) not in ('40', '60'):
                continue
            out[(por_nombre[r['Municipios']], r[columna], m.group(1))] = float(r['Total'].replace(',', '.'))
    return out


EDADES = [('menores', 'Menos de 18 años'), ('adultos', 'De 18 a 64 años'), ('mayores', '65 y más años')]
NACIONES = [('espanola', 'Española'), ('extranjera', 'Extranjera')]


def adrh():
    t02, t99, t05 = api(31102), api(31099), api(31105)
    t94, t95, t96, t90, t76, t89, t88 = (api(t) for t in (53694, 53695, 53696, 53690, 53776, 53689, 53688))
    edad, nac = grande(31103, 'Tramos de edad'), grande(31104, 'Nacionalidad')
    # El nombre del tramo de 65 en las tablas nacionales.
    e65 = next(k.split('. ')[2] for k in t95 if k.startswith(COMUNIDAD) and '65' in k)
    ciudades = {}
    for i, (_, n) in CIUDADES.items():
        ciudades[i] = {
            'bajo60': de(t02, n, 'Total. ' + umbral(60)),
            'bajo40': de(t02, n, 'Total. ' + umbral(40)),
            'menos7500': de(t99, n, 'Total. Población con ingresos por unidad de consumo por debajo de 7.500 Euros. Dato base.'),
            'pctExtranjera': round(100 - de(t05, n, 'Porcentaje de población española. Dato base.'), 1),
            'edad': {k: [edad[(i, v, '60')], edad[(i, v, '40')]] for k, v in EDADES},
            'nacionalidad': {k: [nac[(i, v, '60')], nac[(i, v, '40')]] for k, v in NACIONES},
        }
    def region(q):
        r = {
            'bajo60': de(t94, q, 'Total. ' + umbral(60)),
            'bajo40': de(t94, q, 'Total. ' + umbral(40)),
            'menos7500': de(t90, q, 'Total. Población con ingresos por unidad de consumo por debajo de 7.500 Euros. Dato base.'),
            'pctExtranjera': round(100 - de(t76, q, 'Porcentaje de población española. Dato base.'), 1),
            'edad': {k: [de(t95, q, f'Total. {v if k != "mayores" else e65}. ' + umbral(p)) for p in (60, 40)]
                     for k, v in EDADES},
            'nacionalidad': {k: [de(t96, q, f'Total. {v}. ' + umbral(p)) for p in (60, 40)] for k, v in NACIONES},
            'mediana': de(t89, q, 'Dato base. Mediana de la renta por unidad de consumo.'),
            'rentaBruta': de(t89, q, 'Dato base. Renta bruta media por persona.'),
            'gini': de(t88, q, 'Dato base. Índice de Gini.'),
            'p80p20': de(t88, q, 'Dato base. Distribución de la renta P80/P20.'),
        }
        return r
    return ciudades, region(COMUNIDAD), region(ESPANA)


def barrios():
    """De la tabla «Recuento de Barrios Vulnerables de los Catálogos de 1991,
    2001, 2011 y 2021»: por año, (nº de barrios, población en ellos, población
    analizada, %). None donde el municipio no se analizó ese año."""
    txt = subprocess.run(['pdftotext', '-layout', str(CACHE / 'bbvv2021-madrid-resumen.pdf'), '-'],
                         capture_output=True, text=True, check=True).stdout
    por_codigo = {c: i for i, (c, _) in CIUDADES.items()}
    anios = [1991, 2001, 2011, 2021]
    out = {}
    # Los municipios analizados en 2021: los de la tabla con la última columna llena.
    analizados = sum(1 for linea in txt.splitlines()
                     if re.match(r'^\d{5}-', linea) and re.search(r'\d+,\d+%\s*$', linea))
    for linea in txt.splitlines():
        m = re.match(r'^(\d{5})-[^\d]+?\s{2,}(.*)$', linea) or re.match(r'^(TOTAL)\s{2,}(.*)$', linea)
        if not m or (m.group(1) not in por_codigo and m.group(1) != 'TOTAL'):
            continue
        # Los años que faltan van en blanco y a la izquierda: los grupos que hay son los últimos.
        g = re.findall(r'(\d[\d.]*)\s+(\d[\d.]*)\s+(\d[\d.]*)\s+(\d+,\d+)%', m.group(2))
        g = [(int(a), int(b.replace('.', '')), int(c.replace('.', '')), float(d.replace(',', '.'))) for a, b, c, d in g]
        serie = [None] * (4 - len(g)) + g
        clave = 'total' if m.group(1) == 'TOTAL' else por_codigo[m.group(1)]
        out[clave] = {'anios': anios, 'n': [x and x[0] for x in serie], 'pob': [x and x[1] for x in serie],
                      'analizada': [x and x[2] for x in serie], 'pct': [x and x[3] for x in serie]}
    assert set(out) == set(CIUDADES) | {'total'}, sorted(out)
    out['total']['municipios'] = analizados
    for k, v in out.items():
        assert v['pct'][-1] is not None, k
        if v['n'][-1]:
            assert abs(100 * v['pob'][-1] / v['analizada'][-1] - v['pct'][-1]) < 0.01, k
    return out


def parcial():
    """Vecinos afiliados a 1 de enero, por tipo de jornada; el porcentaje a
    tiempo parcial sobre los que tienen jornada (cuenta propia)."""
    nombres = {n: i for i, (_, n) in CIUDADES.items()}
    nombres['Comunidad de Madrid'] = 'comunidad'
    d = {}
    with open(CACHE / 'afiliados-jornada.csv', encoding='utf-8-sig') as f:
        for r in csv.DictReader(f, delimiter=';'):
            if r['Tipo territorio'] == 'Zonas Estadísticas' or r['Territorio'] not in nombres:
                continue
            d.setdefault((nombres[r['Territorio']], int(r['Año'])), {})[r['Tipo de jornada']] = float(r['Valor'])
    anios = sorted({a for _, a in d})
    out = {'anios': [anios[0], anios[-1]]}
    for i in list(CIUDADES) + ['comunidad']:
        serie = []
        for a in anios:
            x = d[(i, a)]
            con = x['Tiempo completo'] + x['Tiempo parcial'] + x['Fijo discontinuo']
            serie.append(round(100 * x['Tiempo parcial'] / con, 2))
        u = d[(i, anios[-1])]
        out[i] = {'pct': serie, 'parcial': round(u['Tiempo parcial']), 'conJornada':
                  round(u['Tiempo completo'] + u['Tiempo parcial'] + u['Fijo discontinuo']),
                  'noConsta': round(u['No consta']), 'total': round(u['Total'])}
    return out


def irpf_comunidad():
    t = (CACHE / 'aeat-irpf-madrid.html').read_text(encoding='utf-8', errors='replace')
    t = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', t))
    m = re.search(r'neto reducido\) ([\d.]+) ([\d.]+) ([\d.]+) Ingresos íntegros ([\d.]+) ([\d.]+) ([\d.]+)', t)
    n = [int(x.replace('.', '')) for x in m.groups()]
    return {'trabajoNetoDeclaraciones': n[0], 'trabajoNeto': n[2], 'trabajoIntegros': n[5]}


def imv():
    """Hogares con IMV por cada 10.000 habitantes (población de 2024, la de la
    tabla). La Comunidad, cuenta propia con los municipios de la tabla."""
    texto = (CACHE / 'imv-eldiario.csv').read_text(encoding='utf-8-sig')
    filas = list(csv.reader(io.StringIO(texto), delimiter='\t'))
    cab = [c.replace('\n', ' ') for c in filas[0]]
    ix = {k: cab.index(k) for k in ('cmun', 'Número de  prestaciones', 'Prestaciones/Pob*10000', 'Poblacion 2024', 'CCAA')}
    num = lambda x: float(x.replace('.', '').replace(',', '.'))
    codigos = {c: i for i, (c, _) in CIUDADES.items()}
    out, hog, pob, n = {}, 0, 0, 0
    for r in filas[1:]:
        if len(r) < len(cab):
            continue
        c = r[ix['cmun']].zfill(5)
        if c in codigos:
            out[codigos[c]] = {'por10000': num(r[ix['Prestaciones/Pob*10000']]),
                               'hogares': int(num(r[ix['Número de  prestaciones']]))}
        if r[ix['CCAA']] == 'Madrid':
            hog += num(r[ix['Número de  prestaciones']])
            pob += num(r[ix['Poblacion 2024']])
            n += 1
    assert set(out) == set(CIUDADES), sorted(out)
    out['comunidad'] = {'por10000': round(1e4 * hog / pob, 2), 'hogares': int(hog), 'municipios': n,
                        'poblacion': int(pob)}
    return out


def main():
    traer()
    ciudades, comunidad, espana = adrh()
    assert abs(100 * AIREF['cobran'] / AIREF['potenciales'] - AIREF['cobertura']) < 0.05
    salida = {
        '_meta': {'extraido': date.today().isoformat(), 'anio': ANIO, 'fuentes': FUENTES,
                  'notas': ['El umbral es el 60 % (o el 40 %) de la mediana de España de cada año, el mismo para '
                            'todos desde el ADRH 2023.',
                            'Los porcentajes a tiempo parcial y el IMV de la Comunidad son cuentas propias.']},
        'ciudades': ciudades, 'comunidad': comunidad, 'espana': espana,
        'barrios': barrios(), 'parcial': parcial(), 'irpfComunidad': irpf_comunidad(), 'imv': imv(),
        'airef': AIREF,
    }
    SALIDA.write_text(json.dumps(salida, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(SALIDA.relative_to(RAIZ), 'escrito')


if __name__ == '__main__':
    main()
