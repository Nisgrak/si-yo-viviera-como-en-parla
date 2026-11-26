#!/usr/bin/env python3
"""Escribe datos/sanidad.js: lo que se espera en el hospital de cada ciudad.

Lee herramientas/sanidad/espera.json, que escribe sanidad/espera.py con lo
que publica el servicio de consulta de listas de espera del SERMAS (opción
«Total», por hospital y mes) y la población de referencia de la memoria de
cada hospital. Se queda con lo que pinta la web: por cada lista
(operación, primera consulta, pruebas) la demora media y los pacientes por
cada 1.000 personas de su población de referencia, el último mes y el mismo
mes de dos años antes. Aquí no se calcula nada más.

    python3 herramientas/sanidad.py
"""
import json, os

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = json.load(open(os.path.join(RAIZ, 'herramientas/sanidad/espera.json'), encoding='utf-8'))

# El nombre corto con que se nombra cada hospital en las frases.
CORTO = {
    'infanta_cristina': 'el Infanta Cristina',
    'getafe': 'el Hospital de Getafe',
    'fuenlabrada': 'el Hospital de Fuenlabrada',
    'severo_ochoa': 'el Severo Ochoa',
    'alcorcon': 'la Fundación Alcorcón',
    'infanta_sofia': 'el Infanta Sofía',
    'mostoles': 'el Hospital de Móstoles',
    'torrejon': 'el Hospital de Torrejón',
    'puerta_hierro': 'el Puerta de Hierro',
}
# Dónde está el hospital, cuando no es en la propia ciudad.
FUERA = {'pinto': 'Getafe', 'pozuelo': 'Majadahonda', 'alcobendas': 'San Sebastián de los Reyes'}

LISTAS = ['quirurgica', 'consultas', 'pruebas']
# El mismo mes de dos años antes que el último publicado.
MES_NOMBRE, ANIO = E['mes'].split(' de ')
ANTES = str(int(ANIO) - 2)


def lista(c, k):
    x = c.get(k)
    if not x:
        return None
    ant = c.get(k + 'Anterior') or {}
    a = ant.get(ANTES)
    # La demora del mismo mes de cada año, del más antiguo al último, para
    # dibujar cómo ha cambiado (None donde el hospital no la publica).
    serie = [round(ant[y]['demoraDias'], 1) if ant.get(y) and ant[y].get('demoraDias') else None
             for y in sorted(ant)] + [round(x['demoraDias'], 1)]
    # Y los pacientes en lista, en los mismos meses: si la lista se encoge mucho, la media dice poco.
    pac = [ant[y]['pacientes'] if ant.get(y) else None for y in sorted(ant)] + [x['pacientes']]
    return {'dias': round(x['demoraDias'], 1), 'pacientes': x['pacientes'], 'por1000': x['por1000'],
            'antes': round(a['demoraDias'], 1) if a else None, 'serie': serie, 'pacSerie': pac}


ciudades = {}
for cid, c in E['ciudades'].items():
    pob = c['poblacionReferencia']
    ciudades[cid] = {
        'hospital': c['hospital'].split(' (')[0],
        'corto': CORTO[c['hospitalId']],
        'hid': c['hospitalId'],
        'pobFuente': pob['fuente'],
        'gestion': c['gestion'],
        'fuera': FUERA.get(cid),
        'pob': pob['valor'], 'pobFecha': pob['fecha'],
        **{k: lista(c, k) for k in LISTAS},
        'sinDato': c.get('sinDato') or [],
    }

# El desglose por tipo de prueba del Infanta Cristina (sanidad/desglose_pruebas.py): de dónde sale la
# bajada de su lista de pruebas y qué pruebas no publica. Los nombres, como se dicen en la página.
NOMBRE_PRUEBA = {
    'COLONOSCOPIAS': 'colonoscopias', 'DENSITOMETRIAS': 'densitometrías', 'ECOGRAFÍAS': 'ecografías',
    'ECOCARDIOGRAMAS': 'ecocardiogramas', 'ELECTROMIOGRAMA': 'electromiogramas', 'ERGOMETRÍAS': 'ergometrías',
    'GASTROSCOPIAS': 'gastroscopias', 'HEMODINAMICA': 'hemodinámica', 'MAMOGRAFIAS': 'mamografías',
    'RESONANCIA MAGNETICA': 'resonancias', 'TC': 'escáneres',
}
CODIGO_HOSPITAL = {'2664': 'infanta_cristina'}
desglose = {}
ruta_desglose = os.path.join(RAIZ, 'herramientas/sanidad/desglose_pruebas.json')
if os.path.exists(ruta_desglose):
    DP = json.load(open(ruta_desglose, encoding='utf-8'))
    m0, m1 = DP['meses'][0], DP['meses'][-1]
    tipos = {k: v for k, v in DP['tipos'].items() if k != 'TOTAL'}
    # Las que más pacientes pierden, de más a menos (solo las que bajan).
    bajan = sorted(((k, v[m0]['pacientes'], v[m1]['pacientes']) for k, v in tipos.items()
                    if v[m0] and v[m1] and v[m1]['pacientes'] < v[m0]['pacientes']),
                   key=lambda x: x[2] - x[1])
    desglose[CODIGO_HOSPITAL[DP['hospital']]] = {
        'meses': [m0, m1],
        'bajan': [[NOMBRE_PRUEBA[k], a, b] for k, a, b in bajan[:3]],
        # Con 0 pacientes en todos los meses: el hospital no las publica.
        'noPublica': [NOMBRE_PRUEBA[k] for k, v in tipos.items() if all(x and x['pacientes'] == 0 for x in v.values())],
    }

f = E['fuentes']
salida = {
    'mes': E['mes'],
    'antes': MES_NOMBRE + ' de ' + ANTES,
    # Los años de «serie», en el mismo orden.
    'anios': sorted({y for c in E['ciudades'].values() for k in LISTAS
                     for y in (c.get(k + 'Anterior') or {})}) + [E['mes'].split()[-1]],
    'ciudades': ciudades,
    'fuentes': {
        'consulta': ['SERMAS · Situación de las listas de espera por hospital, ' + E['mes'],
                     f['servicioConsulta']['urls']['quirurgica']],
        'portal': [f['portalQuirurgica']['titulo'], f['portalQuirurgica']['url']],
    },
    'desglosePruebas': desglose,
    # La memoria de cada hospital, de donde sale su población de referencia.
    'memorias': {hid: f['memoria2024_' + hid]['url'] for hid in CORTO},
}
destino = os.path.join(RAIZ, 'datos/sanidad.js')
with open(destino, 'w', encoding='utf-8') as s:
    s.write('/* Escrito por herramientas/sanidad.py desde herramientas/sanidad/espera.json. No editar a mano. */\n')
    s.write('window.SANIDAD = ' + json.dumps(salida, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('datos/sanidad.js:', len(ciudades), 'ciudades,', E['mes'])
