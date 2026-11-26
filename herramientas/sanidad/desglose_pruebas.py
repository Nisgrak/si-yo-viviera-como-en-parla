"""Desglose de la lista de pruebas de un hospital por tipo de prueba.

La lista de pruebas del Infanta Cristina (Parla) cayó de 4.246 pacientes y 111 días
en septiembre de 2025 a 2.279 y 26 días en septiembre de 2026, mucho más que en
ningún otro hospital de las once ciudades. Este script baja del mismo servicio
del SERMAS (ConsultaPruebas.aspx, que usa descarga_espera.py) cada tipo de prueba
por separado, para ver de dónde sale la bajada. Escribe desglose_pruebas.json,
que lee herramientas/sanidad.py para la nota de la página.

Uso: python3 -I desglose_pruebas.py [COD_HOSPITAL] [AAAA-MM ...]
     (por defecto 2664, el Infanta Cristina, en 2025-09 y 2026-09)
"""
import html
import json
import os
import re
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import descarga_espera as de  # noqa: E402

URL = de.BASE + 'ConsultaPruebas.aspx'
P = de.P
SALIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'desglose_pruebas.json')


def numero(s):
    return float(s.replace('.', '').replace(',', '.'))


def resultado(t):
    x = html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', t)))
    m = re.search(r'Nº total de pacientes en la lista de espera:\s*([\d.]+)\s*Demora media:\s*([\d.,]+)', x)
    return {'pacientes': int(numero(m.group(1))), 'dias': round(numero(m.group(2)), 2)} if m else None


def consulta(cod, tipo, mes):
    a, m = mes.split('-')
    fecha = f'01/{m}/{a} 0:00:00'
    op = de.abrir()
    t = de.pedir(op, URL)
    d = de.ocultos(t)
    d.update({'__EVENTTARGET': P + 'ddlHospital', P + 'ddlHospital': cod})
    t = de.pedir(op, URL, d)
    d = de.ocultos(t)
    d.update({'__EVENTTARGET': P + 'ddlEspecialidad', P + 'ddlHospital': cod, P + 'ddlEspecialidad': tipo, P + 'rblTipo': 'mes'})
    t = de.pedir(op, URL, d)
    if fecha not in [x for x, _ in de.opciones(t, P + 'ddlFecha')]:
        return None
    d = de.ocultos(t)
    d.update({'__EVENTTARGET': P + 'btnEnviar', P + 'ddlHospital': cod, P + 'ddlEspecialidad': tipo,
              P + 'rblTipo': 'mes', P + 'ddlFecha': fecha})
    return resultado(de.pedir(op, URL, d))


def main():
    args = sys.argv[1:]
    cod = args.pop(0) if args and '-' not in args[0] else '2664'
    meses = args or ['2025-09', '2026-09']
    op = de.abrir()
    t = de.pedir(op, URL)
    d = de.ocultos(t)
    d.update({'__EVENTTARGET': P + 'ddlHospital', P + 'ddlHospital': cod})
    t = de.pedir(op, URL, d)
    tipos = [(v, e.strip()) for v, e in de.opciones(t, P + 'ddlEspecialidad') if v]
    salida = {'generado': 'herramientas/sanidad/desglose_pruebas.py', 'hospital': cod, 'meses': meses,
              'fuente': URL, 'tipos': {}}
    for v, nombre in tipos:
        salida['tipos'][nombre] = {mes: consulta(cod, v, mes) for mes in meses}
        print(nombre, salida['tipos'][nombre], flush=True)
        time.sleep(0.3)
    with open(SALIDA, 'w', encoding='utf8') as f:
        json.dump(salida, f, ensure_ascii=False, indent=1)
    print('escrito', SALIDA)


if __name__ == '__main__':
    main()
