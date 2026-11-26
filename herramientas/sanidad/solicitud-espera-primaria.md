# Solicitud: espera para cita en atención primaria por centro de salud

Borrador listo para presentar. **No está presentada.**

- **Dónde:** sede de la Comunidad de Madrid, formulario 1974F1 «Solicitud de Acceso a la Información Pública»
  (https://sede.comunidad.madrid/comunicaciones-declaraciones/acceso-informacion-publica).
- **Organismo destinatario:** Consejería de Sanidad (Servicio Madrileño de Salud, Gerencia Asistencial de Atención Primaria).
- **Ley:** Ley 10/2019, de 10 de abril, de Transparencia y de Participación de la Comunidad de Madrid.
- **Firma:** Eneko, con certificado.

---

## Asunto

Demora media para cita en medicina de familia y pediatría por centro de salud, 11 municipios, desde enero de 2024

## Información solicitada

Demora media, en días naturales, hasta la primera cita ordinaria en medicina de familia y en pediatría, por centro de salud, de enero de 2024 al último mes disponible, de los centros de Parla, Getafe, Pinto, Fuenlabrada, Leganés, Alcorcón, Alcobendas, Móstoles, Torrejón de Ardoz, Pozuelo de Alarcón y Majadahonda.

Vale el cálculo, el formato y la periodicidad que ya tengan (si no hay serie mensual, la anual o el último corte). El dato existe: en junio de 2024 la Consejería entregó esta tabla por centro de salud (febrero de 2024) tras resolución del Consejo de Transparencia de 7-12-2023. Si alguna parte no se puede dar, pido acceso parcial al resto.

## Formato

Hoja de cálculo o CSV si es posible; si no, el formato en que ya esté.

## Motivo (opcional)

Proyecto ciudadano que compara los servicios públicos de Parla con los de otras diez ciudades. El Barómetro Sanitario solo da la espera por comunidad autónoma.

---

## Notas internas (no copiar al formulario)

- Fuente del antecedente: El Salto, 18-11-2024, «El Consejo de Transparencia obliga a Ayuso a dar información de listas de espera en atención primaria»
  (https://www.elsaltodiario.com/comunidad-madrid/consejo-transparencia-obliga-ayuso-dar-informacion-listas-espera-atencion-primaria).
  Cronología según la noticia: solicitud 18-11-2022, inadmitida 30-11-2022, otra resolución desfavorable 27-02-2023,
  resolución favorable del Consejo 7-12-2023 (la noticia no da número; se apoya en el anexo I del Real Decreto 605/2003),
  entrega del Excel 24-06-2024 (febrero de 2024; medicina de familia, pediatría y enfermería; días naturales de demora media,
  desde la fecha de petición hasta la de la cita). No se cita número de resolución porque no aparece.
- Versión corta (el formulario no admite textos largos): sin el anexo de centros ni el porcentaje en 48 horas. La lista de centros está en primaria.json si la piden.
- Lista de centros: `herramientas/primaria/primaria.json` (`ciudades.<id>.centros[].nombre`), 66 centros.
- Si la inadmiten por reelaboración (art. 18.1.c), el argumento es que ya se hizo esa misma extracción en 2024 para otros centros.
