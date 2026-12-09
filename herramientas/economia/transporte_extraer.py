#!/usr/bin/env python3
"""Qué hay dentro del área 4 (actuaciones de carácter económico) y de la política 44
(transporte público): gasto por programa de los 11 ayuntamientos, 2021-2024.

Misma fuente y método que cuentas_extraer.py (CONPREL, liquidaciones, tb_funcional_cons,
obligaciones reconocidas netas, población INE 1-1-2025 de BASES.total), pero baja al
programa (3 dígitos y, si el ayuntamiento lo usa, 4-5 dígitos) y al capítulo económico.

Para caber en poco disco procesa año a año: descarga el zip, extrae la base Access,
saca a CSV solo la provincia 28 y las filas que interesan, y borra zip y base antes
del año siguiente. Si los CSV ya existen, no descarga nada.

Uso:
    python3 -I herramientas/economia/transporte_extraer.py \
        --trabajo /ruta/temporal/conprel \
        --salida herramientas/economia/fuentes/transporte.json

Prefijos guardados (clasificación por programas, Orden EHA/3565/2008):
  4   área 4 entera (para ver qué pesa dentro)
  13  política 13, seguridad y movilidad ciudadana (134 «Movilidad urbana»: donde
      algunos llevan el autobús urbano)
"""
import argparse
import csv
import json
import re
import shutil
import subprocess
import sys
import urllib.request
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cuentas_extraer import ANIOS, MUNICIPIOS, URL_CONPREL, poblacion_bases  # noqa: E402

PREFIJOS = ('4', '13')


def exportar(mdb, tabla):
    p = subprocess.Popen(['mdb-export', str(mdb), tabla], stdout=subprocess.PIPE,
                         text=True, encoding='utf-8', errors='replace')
    yield from csv.DictReader(p.stdout)
    if p.wait() != 0:
        sys.exit(f'mdb-export falló: {mdb} {tabla}')


def escribir(path, filas, campos):
    with open(path, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=campos)
        w.writeheader()
        w.writerows(filas)


def preparar_anio(trabajo, anio):
    """Deja en trabajo/csv/ tres CSV pequeños del año y borra lo grande."""
    out = Path(trabajo) / 'csv'
    out.mkdir(parents=True, exist_ok=True)
    fun_csv, inv_csv, prog_csv = (out / f'{anio}_funcional.csv', out / f'{anio}_inventario.csv',
                                  out / f'{anio}_programas.csv')
    if fun_csv.exists() and inv_csv.exists() and prog_csv.exists():
        return
    d = Path(trabajo) / str(anio)
    d.mkdir(parents=True, exist_ok=True)
    bases = lambda: sorted(list(d.glob('*.mdb')) + list(d.glob('*.accdb')))  # noqa: E731
    if not bases():
        z = d / f'liq{anio}.zip'
        if not z.exists():
            req = urllib.request.Request(URL_CONPREL.format(a=anio), headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=900) as r, open(z, 'wb') as f:
                shutil.copyfileobj(r, f, 1 << 20)
        with zipfile.ZipFile(z) as zf:
            zf.extractall(d)
        z.unlink()
    mdb = bases()[0]

    inv = [f for f in exportar(mdb, 'tb_inventario') if f['codbdgel'].startswith('28')]
    escribir(inv_csv, inv, list(inv[0].keys()))
    ids = {f['id'] for f in inv if re.fullmatch(r'28\d{3}AA000', f['codbdgel'].strip())
           and f['idente'] == f['id']}
    fun = [f for f in exportar(mdb, 'tb_funcional_cons')
           if f['id'] in ids and f['cdfgr'].strip().startswith(PREFIJOS)]
    escribir(fun_csv, fun, ['id', 'cdcta', 'cdfgr', 'importe'])
    prog = [{'cdfgr': f['cdfgr'].strip(), 'nombre': ' '.join(f['nombre'].split())}
            for f in exportar(mdb, 'tb_cuentasProgramas')]
    escribir(prog_csv, prog, ['cdfgr', 'nombre'])
    shutil.rmtree(d)


def leer(path):
    with open(path, newline='', encoding='utf-8') as f:
        return list(csv.DictReader(f))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--trabajo', required=True)
    ap.add_argument('--datos', default=str(Path(__file__).resolve().parents[2] / 'datos' / 'datos.js'))
    ap.add_argument('--salida', default=str(Path(__file__).resolve().parent / 'fuentes' / 'transporte.json'))
    args = ap.parse_args()
    pob = poblacion_bases(args.datos)
    ine_a_clave = {v: k for k, v in MUNICIPIOS.items()}

    nombres = {}
    res = {k: {'ine': MUNICIPIOS[k], 'poblacion_ine_2025': pob[k], 'por_anio': {}} for k in MUNICIPIOS}
    for anio in ANIOS:
        preparar_anio(args.trabajo, anio)
        c = Path(args.trabajo) / 'csv'
        for p in leer(c / f'{anio}_programas.csv'):
            nombres.setdefault(p['cdfgr'], p['nombre'])
        id_a_ine = {f['id']: f['codbdgel'].strip()[:5] for f in leer(c / f'{anio}_inventario.csv')
                    if re.fullmatch(r'28\d{3}AA000', f['codbdgel'].strip()) and f['idente'] == f['id']}
        acum = {}  # clave -> programa -> capítulo -> euros
        for f in leer(c / f'{anio}_funcional.csv'):
            k = ine_a_clave.get(id_a_ine.get(f['id']))
            if not k or len(f['cdcta'].strip()) != 1:
                continue
            prog = f['cdfgr'].strip()
            cap = f['cdcta'].strip()
            acum.setdefault(k, {}).setdefault(prog, {}).setdefault(cap, 0.0)
            acum[k][prog][cap] += float(f['importe'] or 0)
        for k, progs in acum.items():
            fila = {}
            for prog, caps in sorted(progs.items()):
                total = sum(caps.values())
                if abs(total) < 0.5:
                    continue
                fila[prog] = {'euros': round(total, 2), 'eur_hab': round(total / pob[k], 2),
                              'por_capitulo_euros': {c_: round(v, 2) for c_, v in sorted(caps.items())}}
            res[k]['por_anio'][str(anio)] = fila

    usados = sorted({p for k in res for a in res[k]['por_anio'].values() for p in a})
    for k in res:
        anios = sorted(res[k]['por_anio'])
        m = {}
        for p in usados:
            vals = [res[k]['por_anio'][a].get(p, {}).get('eur_hab', 0.0) for a in anios]
            if any(vals):
                m[p] = round(sum(vals) / len(anios), 2)
        res[k]['media_2021_2024_eur_hab'] = m

    salida = {
        '_meta': {
            'fuente': {str(a): URL_CONPREL.format(a=a) for a in ANIOS},
            'tabla': 'tb_funcional_cons (consolidado), columna importe = obligaciones reconocidas netas; '
                     'cdcta = capítulo económico (1 personal, 2 bienes y servicios, 4 transferencias '
                     'corrientes, 6 inversiones, 7 transferencias de capital...).',
            'poblacion': 'BASES.total de datos/datos.js (INE 1-1-2025), la misma todos los años',
            'nota': 'Cada código de programa se da tal cual lo publica Hacienda: los niveles se '
                    'solapan (44 incluye 441, que incluye 4411). Los ayuntamientos usan el nivel '
                    'que quieren: un gasto puede estar solo en 441 sin desglose en 4411.',
        },
        'programas': {p: nombres.get(p, '(código propio del ayuntamiento)') for p in usados},
        'municipios': res,
    }
    Path(args.salida).write_text(json.dumps(salida, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('escrito', args.salida)


if __name__ == '__main__':
    main()
