# Lo que el Estado retiene de la participación en tributos (PIE)

Extraído el **3-12-2026**. Datos en `pie.json`; script en
`herramientas/economia/pie_extraer.py` (solo biblioteca estándar; lee .xls y .xlsx).

## Fuente

- **Ministerio de Hacienda, SGFAL, «Entregas a cuenta del sistema de financiación»**:
  [página](https://www.hacienda.gob.es/es-es/cdi/paginas/sistemasfinanciaciondeuda/informacioneells/datosfinanciacionel.aspx).
  Un fichero por mes, «Entregas a cuenta participación en tributos del Estado de <mes> <año>»:
  `https://www.hacienda.gob.es/cdi/sist%20financiacion%20y%20deuda/informacioneells/AAAA/entrega-a-cuenta-mensual-AAAA-MM.xlsx`
  (a veces `.xls`, y enero de 2021 con guiones bajos). La página solo enlaza diciembre de los
  años pasados, pero los demás meses siguen publicados en la misma ruta. Las 60 URL exactas
  (2021-2025) están en `_meta.fuentes.ficheros_mensuales`.
- Cada fichero trae, por municipio: entrega bruta, **reintegros** de liquidaciones negativas,
  **retención por compensación de deudas**, **otras retenciones**, **retención del art. 36
  Ley 2/2011** y líquido pagado.
- **Población**: `poblacion_ine_2025` de `cuentas.json` (INE, Padrón a 1-1-2025).

La consulta con desglose por acreedor (aplicación «Entregas a cuenta 2011-2021 y Liquidaciones»
y «Nómina PTE», `serviciostelematicosext.hacienda.gob.es/sgcief/Autoriza/aspx/LoginAuto.aspx?a=28`)
pide usuario y contraseña de la entidad local: no es pública.

## Método

- Hoja «Municipios - Cesión» (nueve) o «Municipios - Sistema General» (Pinto, Majadahonda).
- Bruto = cesión de impuestos + Fondo Complementario (cesión) o entrega inicial (general).
- Año = suma de los 12 meses. Por habitante con la población de 2025. Media 2021-2024 simple;
  2025 aparte.
- Controles: bruto − reintegros − compensación − otras = líquido, al euro, en los 660
  municipio-mes; y el líquido de enero-noviembre que repite el fichero de diciembre cuadra con el
  de cada mes. Única incidencia: en febrero de 2022 la columna «teórica» de Pinto y Majadahonda
  no es su entrega bruta; se usa la suma de componentes.

## Resultado: retención por deudas (compensación + otras), € por habitante

| Municipio | 2021 | 2022 | 2023 | 2024 | Media 21-24 | Reintegros (media) | 2025 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Parla | 93,16 | 106,09 | 88,98 | 0,00 | **72,06** | 3,90 | 46,67 |
| Alcobendas | 0,00 | 0,02 | 22,97 | 0,00 | **5,75** | 2,73 | 0,00 |
| Getafe | 0,00 | 4,10 | 0,00 | 0,00 | **1,02** | 3,05 | 0,00 |
| Leganés | 0,00 | 0,80 | 0,00 | 0,00 | **0,20** | 3,23 | 25,42 |
| Pozuelo | 0,09 | 0,53 | 0,00 | 0,00 | **0,15** | 2,30 | 0,00 |
| Móstoles | 0,42 | 0,01 | 0,00 | 0,00 | **0,11** | 5,50 | 0,00 |
| Alcorcón | 0,00 | 0,03 | 0,00 | 0,00 | **0,01** | 5,30 | 0,00 |
| Torrejón | 0,01 | 0,00 | 0,00 | 0,00 | **0,00** | 4,84 | 0,00 |
| Fuenlabrada | 0,00 | 0,00 | 0,00 | 0,00 | **0,00** | 3,59 | 0,00 |
| Pinto | 0,00 | 0,00 | 0,00 | 0,00 | **0,00** | 2,77 | 0,00 |
| Majadahonda | 0,00 | 0,00 | 0,00 | 0,00 | **0,00** | 2,27 | 0,00 |

«Otras retenciones» es 0 en los once y los cinco años: todo es compensación de deudas.

**Parla**: 12,8 M€ (2021), 14,6 M€ (2022) y 12,2 M€ (2023) retenidos; de enero de 2021 a junio
de 2023, **exactamente el 50 % de la entrega cada mes**, el porcentaje general que fijan las leyes de presupuestos (art. 113 PGE 2021; sube al 100 % con deudas de impuestos repercutidos, retenciones o cotizaciones sociales, así que no es un tope).
Julio de 2023 parcial, agosto y diciembre de 2023 sin retención,
todo 2024 a 0. Vuelve en junio de 2025 (0,46 M€) y de octubre a diciembre de 2025, otra vez al
50 % (6,4 M€ en el año).

## Advertencias

- **La fuente no dice a qué acreedor va la compensación.** Es la compensación de deudas firmes
  con el Estado y sus organismos (DA 4.ª TRLRHL y leyes de presupuestos): Agencia Tributaria,
  Seguridad Social, préstamos del Fondo de Financiación a EE.LL. o del pago a proveedores no
  atendidos, reintegros de subvenciones. Para saber cuál, hay que pedirlo por transparencia a la
  SGFAL (o al Ayuntamiento).
- **Reintegros no son deuda nueva**: devolución a plazos de liquidaciones definitivas negativas
  (2008-2009, y la de 2020 en octubre-diciembre de 2022). Se dan aparte, en `reintegros_liquidaciones`.
- **Art. 36 Ley 2/2011**: retención temporal por no mandar la liquidación del presupuesto; se
  devuelve al cumplir. No entra en el líquido del fichero ni en `retenciones_deuda`. Pozuelo 2022
  (1,7 M€) y Leganés junio-agosto de 2025 (16,2 M€, el 100 % de la entrega).
- Solo **entregas a cuenta**: la liquidación definitiva anual se paga aparte y también puede
  sufrir retenciones, que aquí no están.
- **No sumar a `deuda_3_mas_9` de cuentas.json** sin comprobar cómo lo contabiliza cada
  ayuntamiento: lo retenido paga deuda, pero puede no pasar por los capítulos 3 y 9.
- El bruto no es comparable entre regímenes (cesión frente a sistema general); las retenciones sí.
