# Transporte público (política de gasto 44): qué apunta cada ayuntamiento

Extraído el 3-12-2026 con `herramientas/economia/transporte_extraer.py` (datos en
`transporte.json`). Misma fuente y método que `cuentas.md`: CONPREL, liquidaciones 2021-2024,
`tb_funcional_cons` (ayuntamiento + organismos autónomos), obligaciones reconocidas netas, por
habitante con la población INE a 1-1-2025 (BASES.total), la misma todos los años. Aquí se baja
al programa (3 dígitos y, si el ayuntamiento lo usa, 4) y al capítulo económico.

    python3 -I herramientas/economia/transporte_extraer.py --trabajo /ruta/temporal/conprel

El script procesa año a año: descarga, saca la provincia 28 a CSV pequeños y borra el zip y la
base Access (≈420 MB cada una) antes del siguiente.

## Euros por habitante en la política 44 (transporte público)

| Municipio | Media 2021-2024 | 2021 | 2022 | 2023 | 2024 | Programas usados | Por capítulo (4 años) |
|---|---:|---:|---:|---:|---:|---|---|
| Parla | 104,36 | 76,88 | 283,06 | 34,77 | 22,71 | 440, 441 → 4412, 442 | cap. 7 89 %, cap. 4 9 %, cap. 2 1 % |
| Fuenlabrada | 24,21 | 11,82 | 30,00 | 35,20 | 19,81 | 440 | cap. 4 56 %, cap. 7 23 %, cap. 6 18 % |
| Alcobendas | 16,51 | 8,64 | 11,04 | 26,47 | 19,90 | 440, 441 → 4411 | cap. 2 61 %, cap. 6 31 % |
| Torrejón de Ardoz | 12,21 | 15,70 | 12,61 | 6,48 | 14,07 | 441 → 4412 | cap. 4 100 % |
| Getafe | 8,52 | 7,34 | 9,26 | 11,08 | 6,40 | 441 → 4411 | cap. 4 100 % |
| Majadahonda | 5,61 | 4,10 | 10,47 | 6,02 | 1,85 | 441 → 4411 | cap. 4 95 % |
| Pozuelo de Alarcón | 5,55 | 6,34 | — | — | 4,76 | 441 → 4411 | cap. 2 49 %, cap. 4 31 %, cap. 1 20 % |
| Móstoles | 5,08 | 5,19 | 4,46 | 4,94 | 5,74 | 441 → 4411 | cap. 4 95 % |
| Alcorcón | 5,03 | 0,61 | 0,00 | 12,08 | 7,41 | 441 → 4411 | cap. 4 100 % |
| Pinto | 2,02 | 0,58 | 1,44 | 2,03 | 4,05 | 441 → 4411 | cap. 4 100 % |
| Leganés | 0,00 | 0,00 | 0,00 | 0,00 | 0,00 | — | — |

Programas (Orden EHA/3565/2008): 440 Administración general del transporte; 441 Transporte de
viajeros (4411 Transporte colectivo urbano de viajeros, 4412 Otro transporte de viajeros);
442 Infraestructuras del transporte. Capítulos: 1 personal, 2 bienes y servicios, 4
transferencias corrientes, 6 inversiones, 7 transferencias de capital.

Fuera de la 44, el programa 134 (Movilidad urbana, área 1) es pequeño en todos: 0-12 €/hab.
Ningún ayuntamiento lleva un gasto de transporte comparable al de Parla a otra parte.

## Parla, en euros

| Año | 440 (cap. 1, 2 y 4) | 4412 cap. 4 | 4412 cap. 7 | 442 cap. 7 | Total 44 |
|---|---:|---:|---:|---:|---:|
| 2021 | 833.744 | 975.824 | 8.759.643 | — | 10.569.211 |
| 2022 | 683.290 | 403.437 | 8.015.609 | 29.810.660 | 38.912.996 |
| 2023 | 928.609 | 1.392.026 | 2.458.955 | — | 4.779.590 |
| 2024 | 929.253 | — | 2.192.766 | — | 3.122.019 |

**¿Es el tranvía? Sí, con estas pruebas:**

- El programa es 4412, «Otro transporte de viajeros» (no el 4411, transporte colectivo urbano,
  que es el que usan los que pagan autobús urbano), y casi todo son transferencias de capital
  (cap. 7): pagos a un tercero por una inversión. El contrato del tranvía (concesión de obra y
  explotación a Tranvía de Parla, S.A., 2007) paga a la concesionaria una «aportación por
  inversión», fija durante la concesión, y una «aportación por explotación» (Comisión Jurídica
  Asesora de la Comunidad de Madrid, dictamen 464/18).
- El propio ayuntamiento: «los 10 millones de euros que suponen al año a las arcas municipales»
  (Telemadrid, 15-3-2021); el alcalde, «unos 13 millones de euros cada año hasta 2037», «casi 10
  para pagar la inversión y unos 3 millones de explotación», y «el Ayuntamiento de Parla es el
  único de la Comunidad de Madrid que paga el transporte público» (Madridiario, 15-2-2022).
  En 2021, la política 44 suma 10,6 M€, 8,8 de ellos de capital.
- 2022: 29,8 M€ más en el programa 442 (infraestructuras del transporte), todo capítulo 7. El
  pleno de septiembre de 2021 aprobó acogerse al Fondo de Ordenación 2022 de Hacienda para pagar
  «más de 50 millones» de dos sentencias del tranvía (Madrid24horas y Telemadrid, 14/15-9-2021).
  Coincide en año y en programa; la liquidación no dice el acreedor.
- 2023 y 2024: el capítulo 7 baja a 2,5 y 2,2 M€. La liquidación no explica por qué (puede ser
  menos pago, pago por otra vía o deuda sin reconocer); no lo damos por sabido.

Fuentes de prensa y documentos:
- https://www.telemadrid.es/noticias/madrid/Vecinos-Parla-firmas-financiacion-tranvia-0-2322967693--20210315010124.html
- https://www.madridiario.es/ramon-jurado-ayuntamiento-parla-alcalde-entrevista
- https://madrid24horas.com/madrid-sur/parla/politica-local-parla/el-pleno-de-parla-se-adhiere-al-fondo-de-ordenacion-2022-de-hacienda-para-pagar-50-millones-por-sentencias-del-tranvia
- https://www.telemadrid.es/noticias/madrid/Parla-adhiere-Hacienda-millones-tranvia-0-2378162178--20210915051622.html
- Dictamen 464/18 de la Comisión Jurídica Asesora (contrato con Tranvía de Parla, S.A.):
  https://comunidad.madrid/sites/default/files/dictamenes/2019/dictamen%2520464-18%2520des.pdf
  (el 3-12-2026 devolvía 404; citado por su resumen en buscadores)

No se ha encontrado el presupuesto municipal de Parla con el detalle de la aplicación
presupuestaria (programa + económica) en línea; sería la prueba definitiva.

## Para comparar

Las demás ciudades ponen entre 0 y 24 € por vecino en transporte público, y la mayoría en el
4411 (transporte colectivo urbano): es su aportación al autobús urbano, en transferencias
corrientes. Leganés no apunta nada. Fuenlabrada lo lleva entero al 440.
