/* ─────────────────────────────────────────────────────────────────────────
   PARLA, A LA COLA · datos
   ─────────────────────────────────────────────────────────────────────────
   Este archivo es el único sitio donde hay que tocar para actualizar la web.
   Todas las cifras proceden de fuentes oficiales, y cada indicador lleva
   enlazada la suya en la propia página.

   Poblaciones totales: INE, cifras oficiales del Padrón a 1-1-2025.
   Tramos de edad:      INE, población por edad año a año a 1-1-2025.
   Equipamientos:       registros oficiales de la Comunidad de Madrid,
                        Metro de Madrid, Renfe Cercanías y CRTM.
   ───────────────────────────────────────────────────────────────────────── */

window.DATOS = (function () {
  const ACTUALIZADO = 'noviembre de 2026';
  const REFERENCIA = 'parla';
  /* El nombre de la web. Lo que se escribe con JavaScript (títulos, carteles,
     vistas previas) sale de aquí; en los HTML va escrito tal cual. */
  const NOMBRE_WEB = 'Parla, a la cola';

  const MUNICIPIOS = [
    { id: 'getafe', nombre: 'Getafe', activo: true },
    { id: 'parla', nombre: 'Parla', activo: true },
    { id: 'pinto', nombre: 'Pinto', activo: true },
    { id: 'fuenlabrada', nombre: 'Fuenlabrada', activo: true },
    { id: 'leganes', nombre: 'Leganés', activo: true },
    { id: 'alcorcon', nombre: 'Alcorcón', activo: true },
    { id: 'alcobendas', nombre: 'Alcobendas', activo: true },
    { id: 'mostoles', nombre: 'Móstoles', activo: true },
    { id: 'torrejon', nombre: 'Torrejón de Ardoz', activo: true },
    { id: 'pozuelo', nombre: 'Pozuelo de Alarcón', activo: true },
    { id: 'majadahonda', nombre: 'Majadahonda', activo: true }
  ];

  /* Contra qué población se mide cada indicador. Un colegio no se mide contra
     los habitantes de una ciudad, sino contra los niños que tienen edad de ir. */
  const BASES = {
    total: {
      etiqueta: 'habitantes',
      corto: 'población total',
      por: 100000,
      fuenteId: 'ine',
      valores: {
        getafe: 193238,
        parla: 137471,
        pinto: 56651,
        fuenlabrada: 190076,
        leganes: 195734,
        alcorcon: 175719,
        alcobendas: 123342,
        mostoles: 214817,
        torrejon: 143526,
        pozuelo: 89770,
        majadahonda: 73625
      }
    },
    infantil: {
      etiqueta: 'niños y niñas de 0 a 2 años',
      corto: 'población de 0 a 2 años',
      por: 10000,
      fuenteId: 'edades',
      valores: {
        getafe: 4497,
        parla: 3315,
        pinto: 1278,
        fuenlabrada: 3634,
        leganes: 3573,
        alcorcon: 3226,
        alcobendas: 2631,
        mostoles: 4219,
        torrejon: 3283,
        pozuelo: 1988,
        majadahonda: 1627
      }
    },
    primaria: {
      etiqueta: 'niños y niñas de 3 a 11 años',
      corto: 'población de 3 a 11 años',
      por: 10000,
      fuenteId: 'edades',
      valores: {
        getafe: 17671,
        parla: 14212,
        pinto: 5322,
        fuenlabrada: 14531,
        leganes: 14771,
        alcorcon: 13351,
        alcobendas: 10914,
        mostoles: 17039,
        torrejon: 12865,
        pozuelo: 7879,
        majadahonda: 6455
      }
    },
    secundaria: {
      etiqueta: 'chicos y chicas de 12 a 17 años',
      corto: 'población de 12 a 17 años',
      por: 10000,
      fuenteId: 'edades',
      valores: {
        getafe: 12760,
        parla: 11919,
        pinto: 4456,
        fuenlabrada: 12772,
        leganes: 12991,
        alcorcon: 11288,
        alcobendas: 9160,
        mostoles: 12992,
        torrejon: 9974,
        pozuelo: 7029,
        majadahonda: 5842
      }
    },
    mayores: {
      etiqueta: 'personas de 65 años o más',
      corto: 'población de 65 años o más',
      por: 10000,
      fuenteId: 'edades',
      valores: {
        getafe: 38119,
        parla: 19323,
        pinto: 8130,
        fuenlabrada: 36611,
        leganes: 44465,
        alcorcon: 40010,
        alcobendas: 21998,
        mostoles: 49845,
        torrejon: 23698,
        pozuelo: 17700,
        majadahonda: 14300
      }
    }
  };

  const F = {
    ine: {
      t: 'INE · Cifras oficiales de población de los municipios españoles, 1 de enero de 2025',
      url: 'https://www.ine.es/jaxiT3/Tabla.htm?t=2881'
    },
    edades: {
      t: 'INE · Población por sexo, edad año a año y nacionalidad, 1 de enero de 2025',
      url: 'https://www.ine.es/jaxiT3/Tabla.htm?t=68543'
    },
    superficie: {
      t: 'INE · Indicadores Urbanos: superficie total del municipio, 2024',
      url: 'https://www.ine.es/jaxiT3/Tabla.htm?t=69333'
    },
    paro: {
      t: 'INE · Indicadores Urbanos: tasa de paro municipal, 2024',
      url: 'https://www.ine.es/jaxiT3/Tabla.htm?t=69331'
    },
    urbanAtlas: {
      t: 'Copernicus · Urban Atlas 2018: zonas verdes urbanas e instalaciones deportivas y de ocio',
      url: 'https://land.copernicus.eu/en/products/urban-atlas'
    },
    limites: {
      t: 'IGN · Unidades administrativas (WFS INSPIRE): términos municipales',
      url: 'https://www.ign.es/wfs-inspire/unidades-administrativas'
    },
    metro: {
      t: 'Metro de Madrid · Estaciones por línea (líneas 10, 11 y 12)',
      url: 'https://www.metromadrid.es/es/viaja-en-metro/lineas-y-horarios'
    },
    cercanias: {
      t: 'Renfe Cercanías Madrid · líneas C-2, C-3, C-4, C-5, C-7 y C-10',
      url: 'https://www.renfe.com/es/es/cercanias/cercanias-madrid'
    },
    sanitarios: {
      t: 'Comunidad de Madrid · Registro de centros, servicios y establecimientos sanitarios',
      url: 'https://datos.comunidad.madrid/catalogo/dataset/centros_servicios_establecimientos_sanitarios'
    },
    farmacias: {
      t: 'Comunidad de Madrid · Recursos sanitarios: farmacias por municipio, 2025',
      url: 'https://datos.comunidad.madrid/catalogo/dataset/farmacias'
    },
    educacion: {
      t: 'Comunidad de Madrid · Centros educativos, centros públicos en alta',
      url: 'https://datos.comunidad.madrid/catalogo/dataset/centros_educativos'
    },
    universidades: {
      t: 'Universidad Carlos III, Rey Juan Carlos, Alcalá y Complutense · campus oficiales',
      url: 'https://www.urjc.es/universidad/campus'
    },
    bibliotecas: {
      t: 'Comunidad de Madrid · Total bibliotecas públicas por municipio, 2025',
      url: 'https://datos.comunidad.madrid/catalogo/dataset/701042'
    },
    atencionSocial: {
      t: 'Comunidad de Madrid · Registro de centros de atención social',
      url: 'https://datos.comunidad.madrid/catalogo/dataset/atencion_social_registro_centros'
    },
    renta: {
      t: 'Comunidad de Madrid · Indicador de Renta Disponible Bruta Municipal, 2023',
      url: 'https://datos.comunidad.madrid/catalogo/dataset/irpf_indicador_renta'
    },
    rentaAdrh: {
      t: 'INE · Atlas de Distribución de Renta de los Hogares: renta bruta media por persona, 2024',
      url: 'https://www.ine.es/jaxiT3/Tabla.htm?t=31097'
    },
    pobreza: {
      t: 'INE · Atlas de Distribución de Renta de los Hogares: población bajo umbrales relativos de ingresos, 2024',
      url: 'https://www.ine.es/jaxiT3/Tabla.htm?t=31102'
    },
    pobrezaEdad: {
      t: 'INE · Atlas de Distribución de Renta de los Hogares: población bajo umbrales relativos por edad, 2024',
      url: 'https://www.ine.es/jaxiT3/Tabla.htm?t=31103'
    },
    camas: {
      t: 'Ministerio de Sanidad · Catálogo Nacional de Hospitales 2025, camas instaladas',
      url: 'https://www.sanidad.gob.es/estadEstudios/estadisticas/sisInfSanSNS/ofertaRecursos/hospitales/home.htm'
    },
    alumnadoFp: {
      t: 'Comunidad de Madrid · Alumnos de régimen general por tipo de centro y enseñanza, 2024',
      url: 'https://datos.comunidad.madrid/catalogo/dataset/alumnos_no_universitarios_general_por_tipo_y_ensenanza'
    },
    alumnado: {
      t: 'Comunidad de Madrid · Alumnos matriculados por tipo de centro y régimen, 2024',
      url: 'https://datos.comunidad.madrid/catalogo/dataset/alumnos_no_universitarios_por_tipo_y_regimen'
    },
    aeat: {
      t: 'Agencia Tributaria · Buscador de oficinas, provincia de Madrid',
      url: 'https://sede.agenciatributaria.gob.es/Sede/buscador-oficinas/madrid.html'
    },
    segsocial: {
      t: 'Seguridad Social · Buscador de oficinas, provincia de Madrid',
      url: 'https://www.seg-social.es/wps/portal/wss/internet/OficinaSeguridadSocial'
    },
    pib: {
      t: 'Comunidad de Madrid · Estimación del PIB municipal per cápita por rama de actividad, base 2021',
      url: 'https://datos.comunidad.madrid/catalogo/dataset/pib_municipal_per_capita_2021'
    },
    conprel: {
      t: 'Ministerio de Hacienda · Liquidaciones de los presupuestos de las entidades locales, 2021 a 2024',
      url: 'https://serviciostelematicosext.hacienda.gob.es/SGFAL/CONPREL'
    },
    deudaViva: {
      t: 'Ministerio de Hacienda · Deuda viva de los ayuntamientos a 31 de diciembre de 2025 (XLSX)',
      url: 'https://www.hacienda.gob.es/cdi/sist%20financiacion%20y%20deuda/informacioneells/2025/deuda-viva-ayuntamientos-202512.xlsx'
    },
    deudaMetodo: {
      t: 'Ministerio de Hacienda · Definición de deuda viva',
      url: 'https://www.hacienda.gob.es/es-ES/CDI/Paginas/SistemasFinanciacionDeuda/InformacionEELLs/DeudaViva.aspx'
    }
  };

  const indicadores = [
    {
      id: 'metro',
      sing: 'estación de Metro',
      gen: 'f',
      base: 'total',
      grupo: 'Transporte',
      titulo: 'Estaciones de Metro',
      fuenteId: 'metro',
      nota: 'MetroSur (línea 12) rodea Alcorcón, Móstoles, Fuenlabrada, Leganés y Getafe desde 2003, y Parla se quedó fuera. Tiene el tranvía ML-4: 15 paradas en un anillo de 8,3\u00a0km que no sale del municipio. Por eso no se cuenta junto al Metro: desde él solo se llega a otras paradas de Parla.',
      datos: {
        getafe: {
          n: 8,
          lista: [
            'El Bercial', 'Los Espartales', 'El Casar', 'Juan de la Cierva', 'Getafe Central',
            'Alonso de Mendoza', 'Conservatorio', 'Arroyo Culebro'
          ]
        },
        parla: { n: 0, lista: [] },
        pinto: { n: 0, lista: [] },
        fuenlabrada: {
          n: 5,
          lista: [
            'Loranca', 'Hospital de Fuenlabrada', 'Parque Europa', 'Fuenlabrada Central',
            'Parque de los Estados'
          ]
        },
        leganes: {
          n: 7,
          lista: [
            'El Carrascal', 'Julián Besteiro', 'Casa del Reloj', 'Hospital Severo Ochoa',
            'Leganés Central', 'San Nicasio', 'La Fortuna'
          ]
        },
        alcorcon: { n: 5, lista: ['Puerta del Sur', 'Joaquín Vilumbrales', 'Parque Lisboa', 'Alcorcón Central', 'Parque Oeste'] },
        alcobendas: {
          n: 4,
          lista: ['La Granja', 'La Moraleja', 'Marqués de la Valdavia', 'Manuel de Falla']
        },
        mostoles: {
          n: 5,
          lista: [
            'Universidad Rey Juan Carlos', 'Móstoles Central', 'Pradillo',
            'Hospital de Móstoles', 'Manuela Malasaña'
          ]
        },
        torrejon: { n: 0, lista: [] },
        pozuelo: { n: 0, lista: [] },
        majadahonda: { n: 0, lista: [] }
      }
    },

    {
      id: 'cercanias',
      sing: 'estación de Cercanías',
      gen: 'f',
      base: 'total',
      grupo: 'Transporte',
      titulo: 'Estaciones de Cercanías',
      fuenteId: 'cercanias',
      nota: 'Una sola estación para todo el municipio, y además es final de línea de la C-4.',
      datos: {
        getafe: {
          n: 5,
          lista: [
            'Getafe Centro (C-4)', 'Las Margaritas-Universidad (C-4)',
            'Getafe Industrial (C-3)', 'El Casar (C-3)', 'Getafe Sector 3 (C-4)'
          ]
        },
        parla: { n: 1, lista: ['Parla (C-4)'] },
        pinto: { n: 1, lista: ['Pinto (C-3)'] },
        fuenlabrada: { n: 2, lista: ['Fuenlabrada (C-5)', 'La Serna (C-5)'] },
        leganes: { n: 3, lista: ['Leganés (C-5)', 'Zarzaquemada (C-5)', 'Parque Polvoranca (C-5)'] },
        alcorcon: { n: 3, lista: ['Alcorcón (C-5)', 'San José de Valderas (C-5)', 'Las Retamas (C-5)'] },
        alcobendas: {
          n: 2,
          lista: ['Alcobendas-San Sebastián de los Reyes (C-4)', 'Valdelasfuentes (C-4)']
        },
        mostoles: { n: 2, lista: ['Móstoles (C-5)', 'Móstoles-El Soto (C-5)'] },
        torrejon: { n: 2, lista: ['Torrejón de Ardoz (C-2, C-7)', 'Soto del Henares (C-2, C-7)'] },
        pozuelo: { n: 1, lista: ['Pozuelo (C-7, C-10)'] },
        majadahonda: { n: 1, lista: ['Majadahonda (C-7, C-10)'] }
      }
    },

    {
      id: 'farmacias',
      sing: 'farmacia',
      gen: 'f',
      base: 'total',
      grupo: 'Sanidad',
      titulo: 'Oficinas de farmacia',
      fuenteId: 'farmacias',
      /* No suma al recuento: una farmacia es un negocio privado con licencia y
         no pesa lo que un centro de salud o un colegio. Con ellas dentro, eran
         casi la mitad de lo que le faltaba a Parla frente a algunas ciudades. */
      enTotal: false, mide: 'farmacias',
      porQueFuera: 'Las farmacias se cuentan aparte porque son negocios privados con licencia y no pesan lo que un centro de salud.',
      nota: 'La Comunidad de Madrid planifica la apertura de oficinas de farmacia con módulos de población por zona farmacéutica.',
      datos: {
        getafe: { n: 61, lista: [] },
        parla: { n: 28, lista: [] },
        pinto: { n: 17, lista: [] },
        fuenlabrada: { n: 65, lista: [] },
        leganes: { n: 68, lista: [] },
        alcorcon: { n: 69, lista: [] },
        alcobendas: { n: 37, lista: [] },
        mostoles: { n: 73, lista: [] },
        torrejon: { n: 35, lista: [] },
        pozuelo: { n: 30, lista: [] },
        majadahonda: { n: 25, lista: [] }
      }
    },

    {
      id: 'bibliotecas',
      sing: 'biblioteca pública',
      gen: 'f',
      base: 'total',
      grupo: 'Cultura',
      titulo: 'Bibliotecas públicas',
      fuenteId: 'bibliotecas',
      /* La estadística de la Comunidad cuenta 4 en Pozuelo desde 2014, el año
         después de que abriera la de ESIC: es de la red municipal, pero la
         construye, la paga y la gestiona la universidad (su normativa, 2022). */
      notaCiudad: {
        pozuelo: 'Una de las cuatro de Pozuelo de Alarcón es la Biblioteca Municipal Universitaria ESIC: es de la red municipal, pero la gestiona la universidad y solo pueden usarla quienes estudian segundo de bachillerato, FP de grado superior o en la universidad.'
      },
      datos: {
        getafe: {
          n: 6,
          lista: [
            'Ricardo de la Vega · Centro', 'José Luis Sampedro · Juan de la Cierva',
            'Jorge Luis Borges · Sector III', 'Carmen Martín Gaite · El Bercial',
            'Almudena Grandes · La Alhóndiga', 'Lorenzo Silva · Getafe Norte'
          ]
        },
        parla: { n: 2, lista: ['Gloria Fuertes', 'Isaac Albéniz'] },
        pinto: { n: 2, lista: ['Casa de la Cadena', 'Javier Lapeña'] },
        fuenlabrada: {
          n: 7,
          lista: [
            'Tomás y Valiente', 'Antonio Machado', 'El Arroyo', 'Fernando de los Ríos',
            'José Manuel Caballero Bonald', 'Parque de la Paz', 'Loranca'
          ]
        },
        leganes: {
          n: 6,
          lista: [
            'Biblioteca Central', 'Julio Caro Baroja', 'Centro Cultural Julián Besteiro',
            'Enrique Tierno Galván', 'Rigoberta Menchú', 'Santiago Amón'
          ]
        },
        alcorcon: {
          n: 7,
          lista: [
            'José Hierro', 'Ciudad de Nejapa', 'Almudena Grandes', 'Alcalde Jesús Salvador',
            'Joaquín Vilumbrales', 'Fuente Cisneros', 'Miguel Delibes'
          ]
        },
        alcobendas: { n: 4, lista: ['Anabel Segura', 'Centro de Arte', 'Miguel Delibes', 'Pablo Iglesias'] },
        mostoles: {
          n: 6,
          lista: [
            'Almudena Grandes', 'Norte-Universidad', 'Parque Coimbra', 'El Soto', 'Joan Miró',
            'Caleidoscopio'
          ]
        },
        torrejon: {
          n: 4,
          lista: [
            'Federico García Lorca · Central', 'Gabriel Celaya · Las Fronteras', 'La Caja del Arte',
            'La Isla Misteriosa · La Cañada'
          ]
        },
        pozuelo: {
          n: 4,
          lista: [
            'Miguel de Cervantes · Central', 'Rosalía de Castro · La Estación',
            'Benito Pérez Galdós · Volturno', 'Universitaria ESIC'
          ]
        },
        majadahonda: { n: 1, lista: ['Francisco Umbral'] }
      }
    },

    {
      id: 'centros-salud',
      sing: 'centro de salud',
      gen: 'm',
      base: 'total',
      grupo: 'Sanidad',
      titulo: 'Centros de salud',
      fuenteId: 'sanitarios',
      nota: 'Atención primaria del Servicio Madrileño de Salud. Incluye el centro de Parla Este, abierto en 2026.',
      datos: {
        getafe: {
          n: 9,
          lista: [
            'Las Ciudades', 'Juan de la Cierva', 'Getafe Norte', 'Las Margaritas', 'El Greco',
            'El Bercial', 'Perales del Río', 'Sánchez Morate', 'Sector III'
          ]
        },
        parla: { n: 5, lista: ['Isabel II', 'Los Pintores', 'Las Américas', 'San Blas', 'Parla Este'] },
        pinto: { n: 2, lista: ['Pinto', 'Parque Europa'] },
        fuenlabrada: {
          n: 7,
          lista: [
            'Alicante', 'Castilla la Nueva', 'Cuzco', 'Francia', 'Panaderas', 'Parque Loranca',
            'El Naranjo'
          ]
        },
        leganes: {
          n: 9,
          lista: [
            'Doctor Mendiguchía Carriche', 'Huerta de los Frailes', 'Jaime Vera',
            'Leganés Norte', 'María Ángeles López Gómez', 'María Jesús Hereza',
            'María Montessori', 'Marie Curie · La Fortuna', 'Santa Isabel'
          ]
        },
        alcorcon: {
          n: 8,
          lista: [
            'Ramón y Cajal', 'Gregorio Marañón', 'Miguel Servet', 'Los Castillos',
            'Doctor Pedro Laín Entralgo', 'Doctor Trueta', 'La Rivota', 'Parque Oeste'
          ]
        },
        alcobendas: {
          n: 5,
          lista: [
            'Arroyo de la Vega', 'La Chopera', 'Marqués de la Valdavia', 'Miraflores',
            'Valdelasfuentes'
          ]
        },
        mostoles: {
          n: 10,
          lista: [
            'Alcalde Bartolomé González', 'Barcelona', 'Doctor Luengo Rodríguez', 'Dos de Mayo',
            'El Soto', 'Enfermera Carmen Vázquez', 'Felipe II', 'La Princesa', 'Parque Coimbra',
            'Presentación Sabio'
          ]
        },
        torrejon: {
          n: 6,
          lista: ['Brújula', 'Fronteras', 'Juncal', 'La Plata', 'Las Veredillas', 'Los Fresnos']
        },
        pozuelo: { n: 3, lista: ['Pozuelo-Estación', 'San Juan de la Cruz', 'Somosaguas'] },
        majadahonda: { n: 2, lista: ['Cerro del Aire', 'Valle de la Oliva'] }
      }
    },

    {
      id: 'camas',
      mide: 'camas',
      sing: 'cama de hospital público',
      gen: 'f',
      base: 'total',
      enTotal: false,
      grupo: 'Sanidad',
      titulo: 'Camas de hospital público',
      fuenteId: 'camas',
      nota: 'Camas instaladas en los hospitales públicos generales del municipio. Quedan fuera los hospitales privados y los psiquiátricos. Se dividen entre los habitantes del municipio, aunque cada hospital atiende también a los de alrededor.',
      datos: {
        getafe: { n: 543, lista: ['Hospital Universitario de Getafe · 543 camas'] },
        parla: { n: 188, lista: ['Hospital Universitario Infanta Cristina · 188 camas'] },
        pinto: { n: 0, lista: [] },
        fuenlabrada: { n: 413, lista: ['Hospital Universitario de Fuenlabrada · 413 camas'] },
        leganes: { n: 386, lista: ['Hospital Universitario Severo Ochoa · 386 camas'] },
        alcorcon: { n: 401, lista: ['Hospital Universitario Fundación Alcorcón · 401 camas'] },
        alcobendas: { n: 0, lista: [] },
        mostoles: {
          n: 690,
          lista: [
            'Hospital Universitario de Móstoles · 328 camas',
            'Hospital Universitario Rey Juan Carlos · 362 camas'
          ]
        },
        torrejon: { n: 250, lista: ['Hospital Universitario de Torrejón · 250 camas'] },
        pozuelo: { n: 0, lista: [] },
        majadahonda: { n: 613, lista: ['Hospital Universitario Puerta de Hierro Majadahonda · 613 camas'] }
      }
    },

    {
      id: 'escuelas-infantiles',
      sing: 'escuela infantil pública',
      gen: 'f',
      base: 'infantil',
      grupo: 'Educación',
      titulo: 'Escuelas infantiles públicas y casas de niños',
      fuenteId: 'educacion',
      nota: 'Centros públicos de 0 a 3 años. Se comparan contra los niños de 0 a 2 años de cada ciudad.',
      datos: {
        getafe: {
          n: 14,
          lista: [
            'Acuarela', 'Arcoíris', 'Arte', 'Cancionero', 'Casa de los Niños', 'Cascanueces',
            'Casiopea', 'Colorines', 'El Duende', 'El Prado', 'La Luna', 'Mafalda',
            'Marta Mata', 'Santa Madre Maravillas'
          ]
        },
        parla: {
          n: 9,
          lista: [
            'El Bosque', 'El Limonero', 'El Manzano', 'El Naranjo', 'Los Abetos', 'Momo',
            'Pilocha', 'Tris-Tras', 'Zarabanda'
          ]
        },
        pinto: {
          n: 5,
          lista: ['Pimpollitos', 'Tragaluz', 'Triángulo', 'Trébol', 'Virgen de la Asunción']
        },
        fuenlabrada: {
          n: 16,
          lista: [
            'El Bonsái', 'El Cocherito Leré', 'El Escondite', 'El Lago', 'El Molino',
            'El Naranjo', 'El Sacapuntas', 'Gallipatos', 'La Alameda', 'La Linterna Mágica',
            'La Mimosa', 'La Piñata', 'Las Cigüeñas', 'Los Gorriones', 'Pablo Picasso',
            'Valle de Ordesa'
          ]
        },
        leganes: {
          n: 18,
          lista: [
            'Aventuras', 'Burbujas', 'Dulcinea', 'El Cuco', 'El Romancero', 'Fortuna',
            'Jeromín', 'Koala', 'La Comba', 'La Noria', 'Las Flores de la Fortuna',
            'Lope de Vega', 'Los Pinos', 'Pandora', 'Primeros Pasos', 'Rincón Infantil',
            'Rosa Caramelo', 'Valle Inclán'
          ]
        },
        alcorcon: {
          n: 15,
          lista: [
            'Adivinanzas', 'Andersen', 'Arco Iris', 'Campanilla', 'El Corro de la Patata',
            'Gloria Fuertes', 'La Princesa', 'Las Flores', 'Los Pingüinos',
            'Los Pinos de Maeve', 'Mago de Oz', 'Nanas', 'Rodari', 'Sol y Luna', 'Sueños'
          ]
        },
        alcobendas: {
          n: 6,
          lista: ['Cascabeles', 'El Cuquillo', 'Fuentelucha', 'La Chopera', 'Pío Pío', 'Valdelaparra']
        },
        mostoles: {
          n: 12,
          lista: [
            'Antusana', 'Caleidoscopio', 'Colores', 'El Columpio', 'El Juglar',
            'El Pequeño Sauce', 'El Soto', 'Fábulas y Leyendas', 'Joan Miró', 'Osa Mayor',
            'Parque Coimbra', 'Villaamil'
          ]
        },
        torrejon: {
          n: 6,
          lista: [
            'El Gato con Botas', 'Juan sin Miedo', 'La Cañada de Ardoz', 'La Cigarra y la Hormiga',
            'Loreto', 'Marionetas'
          ]
        },
        pozuelo: { n: 3, lista: ['La Encina', 'Los Álamos', 'Los Madroños'] },
        majadahonda: { n: 4, lista: ['La Tarara', 'Tacataca', 'Talín', 'Tamaral'] }
      }
    },

    {
      id: 'colegios',
      sing: 'colegio público',
      gen: 'm',
      base: 'primaria',
      grupo: 'Educación',
      titulo: 'Colegios públicos de infantil y primaria',
      fuenteId: 'educacion',
      nota: 'Se comparan contra los niños y niñas de 3 a 11 años de cada ciudad, que son los que van al colegio. Parla es el municipio más joven de los {N}.',
      /* Solo donde el divisor le da la vuelta al resultado: con la población
         total Parla no saldría por debajo, y con los niños en edad escolar sí.
         Lo decide app.js ciudad a ciudad; en el resto va `nota`. */
      notaGiro: 'Se comparan contra los niños y niñas de 3 a 11 años de cada ciudad. Contra la población total, Parla saldría bien parada frente a {aqui}, porque es el municipio más joven de los {N}.',
      datos: {
        getafe: {
          n: 29,
          lista: [
            'Ana María Matute', 'Ciudad de Getafe', 'Ciudad de Madrid', 'Concepción Arenal',
            'Daoiz y Velarde', 'Doctor Severo Ochoa', 'El Bercial', 'Emperador Carlos V',
            'Enrique Tierno Galván', 'Fernando de los Ríos', 'Francisco de Quevedo',
            'Gabriel García Márquez', 'Gloria Fuertes', 'Jorge Guillén', 'Julio Cortázar',
            'Julián Besteiro', 'La Alhóndiga', 'Manuel Núñez de Arenas', 'Mariana Pineda',
            'María Blanchard', 'Miguel Hernández', 'Miguel de Cervantes', 'Ortiz Echagüe',
            'Rosalía de Castro', 'Sagrado Corazón', 'San José de Calasanz',
            'Santa Margarita María Alacoque', 'Seseña y Benavente', 'Vicente Ferrer'
          ]
        },
        parla: {
          n: 22,
          lista: [
            'Antonio Machado', 'Blas de Lezo', 'Ciudad de Mérida', 'Ciudad de Parla',
            'Clara Campoamor', 'Gerardo Diego', 'Giner de los Ríos', 'José Hierro',
            'Julián Besteiro', 'La Paloma', 'Los Lagos', 'Luis Vives',
            'Madre Teresa de Calcuta', 'Magerit', 'María Moliner', 'Miguel Delibes',
            'Miguel Hernández', 'Pablo Picasso', 'Rosa Luxemburgo', 'Rosa Montero', 'Séneca',
            'Virgen del Carmen'
          ]
        },
        pinto: {
          n: 6,
          lista: [
            'Buenos Aires', 'Dos de Mayo', 'El Prado', 'Europa', 'Isabel la Católica',
            'Las Artes'
          ]
        },
        fuenlabrada: {
          n: 37,
          lista: [
            'Andrés Manjón', 'Antonio Machado', 'Arcipreste de Hita', 'Aula 3',
            'Benito Pérez Galdós', 'Carlos Cano', 'Cervantes', 'Clara Campoamor',
            'Dulce Chacón', 'El Trigal', 'Enrique Tierno Galván', 'Francisco de Goya',
            'Francisco de Quevedo', 'Fregacedos', 'Giner de los Ríos', 'Green Peace',
            'John Lennon', 'Juan de la Cierva', 'La Cañada', 'León Felipe', 'Lope de Vega',
            'Loranca', 'Maestra Trinidad García', 'Manuel de Falla', 'Manuela Malasaña',
            'Miguel Hernández', 'Pablo Neruda', 'Poetisa Celia Viñas', 'Rayuela',
            'Rosalía de Castro', 'Salvador Dalí', 'San Esteban', 'Santiago Ramón y Cajal',
            'Velázquez', 'Vicente Blasco Ibáñez', 'Víctor Jara', 'Yvonne Blake'
          ]
        },
        leganes: {
          n: 33,
          lista: [
            'Aben Hazam', 'Andrés Segovia', 'Antonio Machado', 'Calderón de la Barca',
            'Carmen Conde', 'Concepción Arenal', 'Constitución de 1812',
            'Federico García Lorca', 'Francisco de Quevedo', 'Gabriela Morreale',
            'Gerardo Diego', 'Giner de los Ríos', 'Gonzalo de Berceo', 'Jacinto Benavente',
            'Joan Miró', 'José María de Pereda', 'Juan de Austria', 'Lepanto', 'León Felipe',
            'Lope de Vega', 'Luis de Góngora', 'Manuel Vázquez Montalbán', 'Marqués de Leganés',
            'Miguel Delibes', 'Miguel Hernández', 'Miguel de Cervantes', 'Ortega y Gasset',
            'Pardo Bazán', 'Pérez Galdós', 'Pío Baroja', 'Trabenco', 'Víctor Pradera',
            'Ángel González'
          ]
        },
        alcorcon: {
          n: 23,
          lista: [
            'Agustín de Argüelles', 'Bellas Vistas', 'Blas de Otero', 'Carmen Conde',
            'Chaves Nogales', 'Clara Campoamor', 'Claudio Sánchez Albornoz', 'Daniel Martín',
            'Federico García Lorca', 'Fernando de los Ríos', 'Fuente del Palomar',
            'Isabel la Católica', 'Jesús Varela', 'Joaquín Costa', 'Los Castillos',
            'Miguel Hernández', 'Miguel de Cervantes', 'Parque de Lisboa',
            'Párroco D. Victoriano', 'San José de Valderas', 'Santiago Ramón y Cajal',
            'Santo Domingo', 'Vicente Aleixandre'
          ]
        },
        alcobendas: {
          n: 14,
          lista: [
            'Antonio Machado', 'Bachiller Alonso López', 'Castilla', 'Daoiz y Velarde',
            'Emilio Casado', 'Federico García Lorca', 'Gabriel y Galán', 'Luis Buñuel',
            'Miguel Hernández', 'Miraflores', 'Parque de Cataluña', 'Profesor Tierno Galván',
            'Seis de Diciembre', 'Valdepalitos'
          ]
        },
        mostoles: {
          n: 36,
          lista: [
            'Alfonso R. Castelao', 'Alonso Cano', 'Andrés Segovia', 'Andrés Torrejón',
            'Antonio Hernández', 'Antusana', 'Beato Simón de Rojas', 'Benito Pérez Galdós',
            'Blas de Otero', 'Celso Emilio Ferreiro', 'Ciudad de Roma', 'Federico García Lorca',
            'Gabriel Celaya', 'Joan Miró', 'Jorge Guillén', 'Juan Ocaña',
            'Juan Pérez Villaamil', 'Julián Besteiro', 'Las Cumbres', 'Leonardo da Vinci',
            'León Felipe', 'Luis Álvarez Lencero', 'Margarita Xirgu', 'Maruja Mallo',
            'María Montessori', 'Miguel Delibes', 'Pablo Sarasate', 'Pablo Sorozábal',
            'Príncipe de Asturias', 'Pío Baroja', 'Rafael Alberti', 'Río Bidasoa',
            'Rosalía de Castro', 'Salzillo-Valle Inclán', 'Severo Ochoa', 'Vicente Aleixandre'
          ]
        },
        torrejon: {
          n: 20,
          lista: [
            'Andrés Segovia', 'Antonio Machado', 'Beethoven', 'El Buen Gobernador',
            'Gabriel y Galán', 'Giner de los Ríos', 'Jaime Vera', 'Joaquín Blume',
            'Juan Ramón Jiménez', 'La Gaviota', 'La Zarzuela', 'Miguel de Cervantes',
            'Miguel Hernández', 'Pinocho', 'Ramón Carande', 'Ramón y Cajal', 'Seis de Diciembre',
            'Severo Ochoa', 'Uno de Mayo', 'Vicente Aleixandre'
          ]
        },
        pozuelo: {
          n: 8,
          lista: [
            'Asunción de Nuestra Señora', 'Divino Maestro', 'Infanta Elena', 'Las Acacias',
            'Los Ángeles', 'Pinar Prados de Torrejón', 'Príncipes de Asturias', 'San José Obrero'
          ]
        },
        majadahonda: {
          n: 8,
          lista: [
            'Antonio Machado', 'Benito Pérez Galdós', 'El Tejar', 'Federico García Lorca',
            'Francisco de Quevedo', 'Rosalía de Castro', 'San Pío X', 'Santa Catalina'
          ]
        }
      }
    },

    {
      id: 'institutos',
      sing: 'instituto público',
      gen: 'm',
      base: 'secundaria',
      grupo: 'Educación',
      titulo: 'Institutos públicos de secundaria',
      fuenteId: 'educacion',
      nota: 'Institutos públicos de educación secundaria (IES), también los que solo dan Formación Profesional, salvo los de enseñanza a distancia; sus alumnos se cuentan aparte, en «Alumnos de Formación Profesional pública». Se comparan contra los chicos y chicas de 12 a 17 años de cada ciudad.',
      datos: {
        getafe: {
          n: 13,
          lista: [
            'Alarnes', 'Altaír', 'Antonio López García', 'Elisa Soriano Fischer',
            'Ignacio Aldecoa', 'José Hierro', 'La Senda', 'Laguna de Joatzel', 'León Felipe',
            'Matemático Puig Adam', 'Menéndez Pelayo', 'Satafi', 'Ícaro'
          ]
        },
        parla: {
          n: 9,
          lista: [
            'El Olivo', 'Enrique Tierno Galván', 'Humanejos', 'José Pedro Pérez Llorca',
            'La Laguna', 'Las Américas', 'Manuel Elkin Patarroyo', 'Narcís Monturiol',
            'Nicolás Copérnico'
          ]
        },
        pinto: { n: 3, lista: ['Calderón de la Barca', 'Pablo Picasso', 'Vicente Aleixandre'] },
        fuenlabrada: {
          n: 13,
          lista: [
            'Barrio Loranca', 'Carpe Diem', 'Dionisio Aguado', 'Dolores Ibárruri',
            'Gaspar Melchor de Jovellanos', 'Jimena Menéndez Pidal', 'Joaquín Araujo',
            'José Luis López Aranguren', 'Julio Caro Baroja', 'La Serna', 'Salvador Allende',
            'Victoria Kent', 'África'
          ]
        },
        leganes: {
          n: 16,
          lista: [
            'Arquitecto Peridis', 'Butarque', 'Enrique Tierno Galván', 'Gabriel García Márquez',
            'Isaac Albéniz', 'José de Churriguera', 'Julio Verne', 'La Fortuna', 'Luis Vives',
            'María Zambrano', 'Pablo Neruda', 'Pedro Duque', 'Rafael Frühbeck de Burgos',
            'Salvador Dalí', 'San Nicasio', 'Siglo XXI'
          ]
        },
        /* Sin el CIFP a distancia Ignacio Ellacuría, que el registro da como
           IES pero solo enseña FP a distancia: no tiene alumnos que vayan a clase. */
        alcorcon: {
          n: 10,
          lista: [
            'El Pinar', 'Galileo Galilei', 'Jorge Guillén', 'Josefina Aldecoa', 'La Arboleda',
            'Los Castillos', 'Luis Buñuel', 'Parque de Lisboa', 'Prado de Santo Domingo',
            'Ítaca'
          ]
        },
        alcobendas: {
          n: 6,
          lista: [
            'Ágora', 'Aldebarán', 'Francisco Giner de los Ríos', 'Gloria Fuertes',
            'Severo Ochoa', 'Virgen de la Paz'
          ]
        },
        mostoles: {
          n: 17,
          lista: [
            'Antonio Gala', 'Antonio de Nebrija', 'Benjamín Rúa', 'Clara Campoamor',
            'El Cañaveral', 'Europa', 'Felipe Trigo', 'Gabriel Cisneros', 'Juan Gris',
            'Los Rosales', 'Luis Buñuel', 'Manuel de Falla', 'Manuela Malasaña',
            'Miguel Hernández', 'Miguel de Cervantes', 'Rayuela', 'Velázquez'
          ]
        },
        torrejon: {
          n: 8,
          lista: [
            'Isaac Peral', 'Juan Bautista Monegro', 'Las Veredillas', 'León Felipe',
            'Luis de Góngora', 'Palas Atenea', 'Valle Inclán', 'Victoria Kent'
          ]
        },
        pozuelo: { n: 3, lista: ['Camilo José Cela', 'Gerardo Diego', 'San Juan de la Cruz'] },
        majadahonda: {
          n: 5,
          lista: [
            'Carlos Bousoño', 'José Saramago', 'Leonardo da Vinci', 'Margarita Salas',
            'María de Zayas y Sotomayor'
          ]
        }
      }
    },

    {
      id: 'universidad',
      sing: 'campus universitario público',
      gen: 'm',
      base: 'total',
      grupo: 'Educación',
      titulo: 'Campus universitario público',
      fuenteId: 'universidades',
      nota: 'En Parla no hay campus universitario público. Quien estudia una carrera pública la cursa fuera del municipio.',
      datos: {
        getafe: { n: 1, lista: ['Universidad Carlos III · Campus de Getafe'] },
        parla: { n: 0, lista: [] },
        pinto: { n: 0, lista: [] },
        fuenlabrada: { n: 1, lista: ['Universidad Rey Juan Carlos · Campus de Fuenlabrada'] },
        leganes: { n: 1, lista: ['Universidad Carlos III · Campus de Leganés'] },
        alcorcon: { n: 1, lista: ['Universidad Rey Juan Carlos · Campus de Alcorcón'] },
        alcobendas: { n: 0, lista: [] },
        mostoles: { n: 1, lista: ['Universidad Rey Juan Carlos · Campus de Móstoles'] },
        torrejon: { n: 1, lista: ['Universidad de Alcalá · Campus de Torrejón de Ardoz'] },
        pozuelo: { n: 1, lista: ['Universidad Complutense · Campus de Somosaguas'] },
        majadahonda: { n: 0, lista: [] }
      }
    },

    {
      id: 'conservatorio',
      sing: 'conservatorio profesional',
      gen: 'm',
      base: 'total',
      grupo: 'Educación',
      titulo: 'Conservatorio profesional de música',
      fuenteId: 'educacion',
      nota: 'Parla tiene escuela municipal de música. Las enseñanzas regladas que dan titulación oficial hay que cursarlas fuera del municipio.',
      datos: {
        getafe: { n: 1, lista: ['Conservatorio Profesional de Música de Getafe'] },
        parla: { n: 0, lista: [] },
        pinto: { n: 0, lista: [] },
        fuenlabrada: { n: 0, lista: [] },
        leganes: { n: 1, lista: ['Conservatorio Profesional Manuel Rodríguez Sales'] },
        alcorcon: { n: 1, lista: ['Conservatorio Profesional Manuel de Falla'] },
        alcobendas: { n: 0, lista: [] },
        mostoles: { n: 1, lista: ['Conservatorio Profesional Rodolfo Halffter'] },
        torrejon: { n: 0, lista: [] },
        pozuelo: { n: 0, lista: [] },
        majadahonda: { n: 1, lista: ['Conservatorio Profesional de Música de Majadahonda'] }
      }
    },

    {
      id: 'artes',
      mide: 'alumnos',
      sing: 'alumno',
      gen: 'm',
      base: 'total',
      enTotal: false,
      grupo: 'Educación',
      titulo: 'Alumnos en música, idiomas y artes',
      fuenteId: 'alumnado',
      nota: 'Enseñanzas de régimen especial en centros públicos: música, danza, idiomas y artes plásticas. Cuenta alumnos matriculados y suma la enseñanza autonómica (escuelas oficiales de idiomas, conservatorios) con la municipal (escuelas de música y danza).',
      datos: {
        getafe: { n: 2198, lista: [] },
        parla: { n: 1169, lista: [] },
        pinto: { n: 1278, lista: [] },
        fuenlabrada: { n: 2100, lista: [] },
        leganes: { n: 1965, lista: [] },
        alcorcon: { n: 2825, lista: [] },
        alcobendas: { n: 1733, lista: [] },
        mostoles: { n: 1936, lista: [] },
        torrejon: { n: 1360, lista: [] },
        pozuelo: { n: 2162, lista: [] },
        majadahonda: { n: 1416, lista: [] }
      }
    },

    {
      id: 'fp',
      mide: 'alumnos',
      sing: 'alumno',
      gen: 'm',
      /* No hay tramo de 16 a 24 en BASES: se mide, como los institutos, contra
         quien llegará a la FP. */
      base: 'secundaria',
      enTotal: false,
      grupo: 'Educación',
      titulo: 'Alumnos de Formación Profesional pública',
      fuenteId: 'alumnadoFp',
      /* Curso 2023-24, centros públicos: FP Básica, Grado Medio presencial y
         Grado Superior presencial. Fuera, la FP a distancia, que se concentra
         en pocos centros de toda la región (Alcorcón y Móstoles), y los cursos
         de especialización. Unidades escolares públicas de FP, por si se
         quieren: Getafe 109, Parla 60, Pinto 20, Fuenlabrada 189, Leganés 155,
         Alcorcón 122, Alcobendas 107, Móstoles 231, Torrejón 72, Pozuelo 49,
         Majadahonda 52. Por nivel (Básica / Medio / Superior): Getafe
         349/1.022/1.350, Parla 304/720/421, Pinto 37/210/242, Fuenlabrada
         528/1.797/2.145, Leganés 254/1.382/1.928, Alcorcón 278/1.119/1.446,
         Alcobendas 316/719/1.391, Móstoles 649/1.919/2.634, Torrejón
         414/523/435, Pozuelo 49/381/546, Majadahonda 75/282/731. */
      nota: 'FP Básica, Grado Medio y Grado Superior presenciales en centros públicos. Cuenta alumnos matriculados, porque las plazas ofertadas no se publican por municipio, y cuenta a cada uno en la ciudad donde estudia.',
      datos: {
        getafe: { n: 2721, lista: [] },
        parla: { n: 1445, lista: [] },
        pinto: { n: 489, lista: [] },
        fuenlabrada: { n: 4470, lista: [] },
        leganes: { n: 3564, lista: [] },
        alcorcon: { n: 2843, lista: [] },
        alcobendas: { n: 2426, lista: [] },
        mostoles: { n: 5202, lista: [] },
        torrejon: { n: 1372, lista: [] },
        pozuelo: { n: 976, lista: [] },
        majadahonda: { n: 1088, lista: [] }
      }
    },

    {
      id: 'plazas-residencia',
      mide: 'plazas',
      sing: 'plaza residencial pública',
      gen: 'f',
      base: 'mayores',
      grupo: 'Servicios sociales',
      titulo: 'Plazas en residencias públicas de mayores',
      enTotal: false,
      fuenteId: 'atencionSocial',
      nota: 'Se cuentan plazas, que es la unidad que se ocupa. Solo residencias de titularidad pública.',
      datos: {
        getafe: {
          n: 134,
          lista: [
            'Residencia de Personas Mayores de Getafe · 64 plazas',
            'Getafe Alzheimer · 70 plazas'
          ]
        },
        parla: { n: 64, lista: ['Residencia de Personas Mayores de Parla · 64 plazas'] },
        pinto: { n: 0, lista: [] },
        fuenlabrada: { n: 63, lista: ['Residencia Municipal de Fuenlabrada · 63 plazas'] },
        leganes: { n: 220, lista: ['Parque de los Frailes · 220 plazas'] },
        alcorcon: { n: 208, lista: ['Residencia de Personas Mayores de Alcorcón · 208 plazas'] },
        alcobendas: { n: 201, lista: ['Gastón Baquero · 201 plazas'] },
        mostoles: { n: 249, lista: ['Parque Coimbra · 220 plazas', 'Juan XXIII · 29 plazas'] },
        torrejon: { n: 0, lista: [] },
        pozuelo: { n: 0, lista: [] },
        majadahonda: { n: 0, lista: [] }
      }
    },

    {
      id: 'hacienda',
      sing: 'oficina de la Agencia Tributaria',
      gen: 'f',
      base: 'total',
      grupo: 'Administración',
      titulo: 'Oficinas de la Agencia Tributaria',
      fuenteId: 'aeat',
      nota: 'La Agencia Tributaria tiene trece administraciones en la Comunidad de Madrid fuera de la capital, y Parla es el municipio más poblado de la región sin ninguna. La de El Escorial atiende a 17.171 vecinos. La Oficina Nacional de Gestión Tributaria, que comparte edificio con la de Alcorcón, es una unidad estatal y queda fuera de la cuenta.',
      datos: {
        getafe: { n: 1, lista: ['Administración de Getafe'] },
        parla: { n: 0, lista: [] },
        pinto: { n: 0, lista: [] },
        fuenlabrada: { n: 1, lista: ['Administración de Fuenlabrada'] },
        leganes: { n: 1, lista: ['Administración de Leganés'] },
        alcorcon: { n: 1, lista: ['Administración de Alcorcón'] },
        alcobendas: { n: 1, lista: ['Administración de Alcobendas'] },
        mostoles: { n: 1, lista: ['Administración de Móstoles'] },
        torrejon: { n: 1, lista: ['Administración de Torrejón de Ardoz'] },
        pozuelo: { n: 1, lista: ['Administración de Pozuelo de Alarcón'] },
        majadahonda: { n: 0, lista: [] }
      }
    },

    {
      id: 'seguridad-social',
      sing: 'oficina de la Seguridad Social',
      gen: 'f',
      base: 'total',
      grupo: 'Administración',
      titulo: 'Oficinas de la Seguridad Social',
      fuenteId: 'segsocial',
      nota: 'El buscador de la Seguridad Social lista dieciséis municipios con oficina en la Comunidad de Madrid, y Parla no está entre ellos. Donde el centro del INSS y la administración de la Tesorería comparten edificio, cuenta como una sola oficina.',
      datos: {
        getafe: { n: 2, lista: ['Avda. de los Ángeles, 53', 'C/ San Isidro, 2'] },
        parla: { n: 0, lista: [] },
        pinto: { n: 0, lista: [] },
        fuenlabrada: { n: 1, lista: ['C/ Portugal, 33'] },
        leganes: { n: 1, lista: ['Avda. Dos de Mayo, 29'] },
        alcorcon: { n: 2, lista: ['Paseo de Extremadura, 17', 'C/ Inspector Juan Antonio Bueno'] },
        alcobendas: { n: 2, lista: ['C/ Marqués de la Valdavia, 75', 'C/ Marqués de la Valdavia, 30'] },
        mostoles: { n: 1, lista: ['Paseo de Arroyomolinos, 59'] },
        torrejon: { n: 2, lista: ['Avda. de Madrid, 11', 'C/ Manuel Sandoval, 3-5'] },
        pozuelo: { n: 1, lista: ['Avda. de Europa, 8'] },
        majadahonda: { n: 0, lista: [] }
      }
    }
  ];

  /* Los hospitales no se reparten por habitante: se compara su cartera de servicios. */
  const hospitales = {
    /* Unidades del registro que no entran en la comparación. «Otras unidades
       asistenciales» no dice qué servicio es. «Laboratorio Clínico» y
       «Vacunación» los declaran los demás hospitales, pero el de Parla cubre lo
       mismo con otros epígrafes de su cartera: Bioquímica clínica, Laboratorio
       de hematología, Microbiología y Medicina preventiva. Se descuentan
       también del total de unidades de cada ciudad. */
    noComparables: ['Otras unidades asistenciales', 'Laboratorio Clínico', 'Vacunación'],
    /* El orden en que se enseña lo que se pierde, de más a menos grave, y por
       tanto qué nombres caben en el cartel. No sale de ninguna fuente: es
       nuestro. Primero lo que atiende una urgencia vital,
       después la cirugía y el diagnóstico complejos, luego lo que se hace con
       cita y al final la reproducción asistida. Lo que no esté en la lista va
       detrás, por orden alfabético. */
    gravedad: [
      'Hemodinámica', 'Cuidados intensivos neonatales', 'Neurocirugía', 'Cirugía cardiaca',
      'Trasplante de órganos',
      'Quemados', 'Radioterapia', 'Cirugía torácica', 'Angiología y Cirugía Vascular',
      'Cirugía pediátrica', 'Medicina nuclear', 'Neurofisiología', 'Cirugía maxilofacial',
      'Cirugía plástica y reparadora', 'Genética', 'Inmunología',
      'Psiquiatría Infantil y de la Adolescencia', 'Interrupción voluntaria del embarazo',
      'Litotricia renal', 'Banco de tejidos', 'Farmacología clínica', 'Logopedia', 'Foniatría',
      'Odontología/Estomatología', 'Planificación familiar', 'Cirugía refractiva',
      'Medicina general/de familia', 'Fecundación in vitro', 'Inseminación artificial',
      'Recuperación de oocitos', 'Banco de embriones', 'Banco de oocitos', 'Banco de semen',
      'Laboratorio de semen para capacitación espermática'
    ],
    getafe: {
      nombre: 'Hospital Universitario de Getafe',
      unidades: 74,
      faltanEnReferencia: [
        'Angiología y Cirugía Vascular', 'Banco de tejidos', 'Cirugía plástica y reparadora',
        'Cirugía torácica', 'Cuidados intensivos neonatales', 'Foniatría', 'Genética',
        'Hemodinámica', 'Inseminación artificial', 'Laboratorio Clínico',
        'Laboratorio de semen para capacitación espermática', 'Logopedia', 'Medicina nuclear',
        'Neurocirugía', 'Neurofisiología', 'Odontología/Estomatología',
        'Otras unidades asistenciales', 'Planificación familiar', 'Quemados', 'Vacunación'
      ],
      faltanAqui: []
    },
    parla: {
      nombre: 'Hospital Universitario Infanta Cristina',
      unidades: 54,
      faltanEnReferencia: [],
      faltanAqui: []
    },
    pinto: {
      nombre: null,
      unidades: 0,
      faltanEnReferencia: [],
      faltanAqui: [
        'Alergología', 'Anatomía patológica', 'Anestesia y Reanimación', 'Aparato digestivo',
        'Atención Continuada en Atención Primaria', 'Atención sanitaria domiciliaria',
        'Bioquímica clínica', 'Cardiología', 'Cirugía general y digestivo',
        'Cirugía mayor ambulatoria', 'Cirugía menor ambulatoria',
        'Cirugía ortopédica y Traumatología', 'Cuidados intermedios neonatales',
        'Cuidados paliativos', 'Dermatología', 'Diálisis', 'Endocrinología', 'Enfermería',
        'Enfermería obstétrico-ginecológica (matrona)', 'Extracción de sangre para donación',
        'Extracción de órganos', 'Farmacia', 'Fisioterapia', 'Geriatría', 'Ginecología',
        'Hematología clínica', 'Hospital de día', 'Implantación de tejidos',
        'Laboratorio de hematología', 'Medicina del trabajo', 'Medicina intensiva',
        'Medicina interna', 'Medicina preventiva', 'Microbiología y Parasitología',
        'Nefrología', 'Neumología', 'Neurología', 'Nutrición y Dietética', 'Obstetricia',
        'Obtención de muestras', 'Obtención de tejidos', 'Oftalmología', 'Oncología',
        'Otorrinolaringología', 'Pediatría', 'Psicología clínica', 'Psiquiatría',
        'Radiodiagnóstico', 'Rehabilitación', 'Reumatología', 'Servicio de transfusión',
        'Terapia ocupacional', 'Tratamiento del dolor', 'Urología'
      ]
    },
    fuenlabrada: {
      nombre: 'Hospital Universitario de Fuenlabrada',
      unidades: 69,
      faltanEnReferencia: [
        'Cirugía refractiva', 'Cuidados intensivos neonatales', 'Foniatría', 'Hemodinámica',
        'Inseminación artificial', 'Interrupción voluntaria del embarazo',
        'Laboratorio Clínico', 'Laboratorio de semen para capacitación espermática',
        'Logopedia', 'Medicina general/de familia', 'Medicina nuclear', 'Neurofisiología',
        'Otras unidades asistenciales', 'Planificación familiar', 'Radioterapia', 'Vacunación'
      ],
      faltanAqui: ['Diálisis']
    },
    leganes: {
      nombre: 'Hospital Universitario Severo Ochoa',
      unidades: 62,
      faltanEnReferencia: [
        'Angiología y Cirugía Vascular', 'Banco de tejidos', 'Cuidados intensivos neonatales',
        'Farmacología clínica', 'Hemodinámica', 'Inseminación artificial',
        'Laboratorio Clínico', 'Laboratorio de semen para capacitación espermática',
        'Planificación familiar', 'Vacunación'
      ],
      faltanAqui: ['Atención sanitaria domiciliaria', 'Terapia ocupacional']
    },
    alcorcon: {
      nombre: 'Hospital Universitario Fundación Alcorcón',
      unidades: 70,
      faltanEnReferencia: [
        'Angiología y Cirugía Vascular', 'Banco de embriones', 'Banco de oocitos',
        'Banco de semen', 'Banco de tejidos', 'Cuidados intensivos neonatales',
        'Fecundación in vitro', 'Hemodinámica', 'Inseminación artificial',
        'Interrupción voluntaria del embarazo', 'Laboratorio Clínico',
        'Laboratorio de semen para capacitación espermática', 'Litotricia renal',
        'Medicina nuclear', 'Neurofisiología', 'Otras unidades asistenciales',
        'Planificación familiar', 'Recuperación de oocitos', 'Vacunación'
      ],
      faltanAqui: ['Atención sanitaria domiciliaria', 'Bioquímica clínica', 'Cuidados paliativos']
    },
    alcobendas: {
      nombre: null,
      unidades: 0,
      faltanEnReferencia: [],
      faltanAqui: [
        'Alergología', 'Anatomía patológica', 'Anestesia y Reanimación', 'Aparato digestivo',
        'Atención Continuada en Atención Primaria', 'Atención sanitaria domiciliaria',
        'Bioquímica clínica', 'Cardiología', 'Cirugía general y digestivo',
        'Cirugía mayor ambulatoria', 'Cirugía menor ambulatoria',
        'Cirugía ortopédica y Traumatología', 'Cuidados intermedios neonatales',
        'Cuidados paliativos', 'Dermatología', 'Diálisis', 'Endocrinología', 'Enfermería',
        'Enfermería obstétrico-ginecológica (matrona)', 'Extracción de sangre para donación',
        'Extracción de órganos', 'Farmacia', 'Fisioterapia', 'Geriatría', 'Ginecología',
        'Hematología clínica', 'Hospital de día', 'Implantación de tejidos',
        'Laboratorio de hematología', 'Medicina del trabajo', 'Medicina intensiva',
        'Medicina interna', 'Medicina preventiva', 'Microbiología y Parasitología',
        'Nefrología', 'Neumología', 'Neurología', 'Nutrición y Dietética', 'Obstetricia',
        'Obtención de muestras', 'Obtención de tejidos', 'Oftalmología', 'Oncología',
        'Otorrinolaringología', 'Pediatría', 'Psicología clínica', 'Psiquiatría',
        'Radiodiagnóstico', 'Rehabilitación', 'Reumatología', 'Servicio de transfusión',
        'Terapia ocupacional', 'Tratamiento del dolor', 'Urología'
      ]
    },
    mostoles: {
      nombre: 'Hospital Universitario de Móstoles y Hospital Universitario Rey Juan Carlos',
      /* Son dos: en las frases van juntos y con el verbo en plural. */
      frase: 'los hospitales de Móstoles y Rey Juan Carlos',
      plural: true,
      unidades: 79,
      faltanEnReferencia: [
        'Angiología y Cirugía Vascular', 'Banco de embriones', 'Banco de oocitos',
        'Banco de semen', 'Cirugía cardiaca', 'Cirugía maxilofacial', 'Cirugía pediátrica',
        'Cirugía plástica y reparadora', 'Cirugía torácica', 'Cuidados intensivos neonatales',
        'Fecundación in vitro', 'Genética', 'Hemodinámica', 'Inseminación artificial',
        'Laboratorio Clínico', 'Laboratorio de semen para capacitación espermática',
        'Logopedia', 'Medicina nuclear', 'Neurocirugía', 'Neurofisiología',
        'Otras unidades asistenciales', 'Planificación familiar', 'Radioterapia',
        'Recuperación de oocitos', 'Vacunación'
      ],
      faltanAqui: []
    },
    torrejon: {
      nombre: 'Hospital Universitario de Torrejón',
      unidades: 71,
      faltanEnReferencia: [
        'Angiología y Cirugía Vascular', 'Cirugía cardiaca', 'Cirugía maxilofacial',
        'Cirugía pediátrica', 'Cirugía plástica y reparadora', 'Cirugía torácica', 'Foniatría',
        'Genética', 'Hemodinámica', 'Inmunología', 'Inseminación artificial',
        'Laboratorio Clínico', 'Laboratorio de semen para capacitación espermática', 'Logopedia',
        'Neurocirugía', 'Neurofisiología', 'Planificación familiar',
        'Psiquiatría Infantil y de la Adolescencia', 'Radioterapia'
      ],
      faltanAqui: ['Geriatría', 'Terapia ocupacional']
    },
    pozuelo: {
      nombre: null,
      unidades: 0,
      faltanEnReferencia: [],
      faltanAqui: [
        'Alergología', 'Anatomía patológica', 'Anestesia y Reanimación', 'Aparato digestivo',
        'Atención Continuada en Atención Primaria', 'Atención sanitaria domiciliaria',
        'Bioquímica clínica', 'Cardiología', 'Cirugía general y digestivo',
        'Cirugía mayor ambulatoria', 'Cirugía menor ambulatoria',
        'Cirugía ortopédica y Traumatología', 'Cuidados intermedios neonatales',
        'Cuidados paliativos', 'Dermatología', 'Diálisis', 'Endocrinología', 'Enfermería',
        'Enfermería obstétrico-ginecológica (matrona)', 'Extracción de sangre para donación',
        'Extracción de órganos', 'Farmacia', 'Fisioterapia', 'Geriatría', 'Ginecología',
        'Hematología clínica', 'Hospital de día', 'Implantación de tejidos',
        'Laboratorio de hematología', 'Medicina del trabajo', 'Medicina intensiva',
        'Medicina interna', 'Medicina preventiva', 'Microbiología y Parasitología',
        'Nefrología', 'Neumología', 'Neurología', 'Nutrición y Dietética', 'Obstetricia',
        'Obtención de muestras', 'Obtención de tejidos', 'Oftalmología', 'Oncología',
        'Otorrinolaringología', 'Pediatría', 'Psicología clínica', 'Psiquiatría',
        'Radiodiagnóstico', 'Rehabilitación', 'Reumatología', 'Servicio de transfusión',
        'Terapia ocupacional', 'Tratamiento del dolor', 'Urología'
      ]
    },
    majadahonda: {
      nombre: 'Hospital Universitario Puerta de Hierro Majadahonda',
      unidades: 80,
      faltanEnReferencia: [
        'Angiología y Cirugía Vascular', 'Banco de tejidos', 'Cirugía cardiaca',
        'Cirugía maxilofacial', 'Cirugía pediátrica', 'Cirugía plástica y reparadora',
        'Cirugía torácica', 'Cuidados intensivos neonatales', 'Farmacología clínica', 'Genética',
        'Hemodinámica', 'Inmunología', 'Inseminación artificial', 'Laboratorio Clínico',
        'Laboratorio de semen para capacitación espermática', 'Litotricia renal', 'Logopedia',
        'Medicina nuclear', 'Neurocirugía', 'Neurofisiología', 'Otras unidades asistenciales',
        'Planificación familiar', 'Psiquiatría Infantil y de la Adolescencia', 'Radioterapia',
        'Trasplante de órganos', 'Vacunación'
      ],
      faltanAqui: []
    }
  };

  const contexto = {
    edades: {
      fuenteId: 'edades',
      total: {
        getafe: 195628,
        parla: 138012,
        pinto: 56592,
        fuenlabrada: 189814,
        leganes: 195946,
        alcorcon: 176806,
        alcobendas: 123222,
        mostoles: 214293,
        torrejon: 144211,
        pozuelo: 89474,
        majadahonda: 73662
      },
      tramos: [
        {
          etiqueta: '0 a 2 años',
          valores: {
            getafe: 4497,
            parla: 3315,
            pinto: 1278,
            fuenlabrada: 3634,
            leganes: 3573,
            alcorcon: 3226,
            alcobendas: 2631,
            mostoles: 4219,
            torrejon: 3283,
            pozuelo: 1988,
            majadahonda: 1627
          }
        },
        {
          etiqueta: '3 a 11 años',
          valores: {
            getafe: 17671,
            parla: 14212,
            pinto: 5322,
            fuenlabrada: 14531,
            leganes: 14771,
            alcorcon: 13351,
            alcobendas: 10914,
            mostoles: 17039,
            torrejon: 12865,
            pozuelo: 7879,
            majadahonda: 6455
          }
        },
        {
          etiqueta: '12 a 17 años',
          valores: {
            getafe: 12760,
            parla: 11919,
            pinto: 4456,
            fuenlabrada: 12772,
            leganes: 12991,
            alcorcon: 11288,
            alcobendas: 9160,
            mostoles: 12992,
            torrejon: 9974,
            pozuelo: 7029,
            majadahonda: 5842
          }
        },
        {
          etiqueta: '65 años o más',
          valores: {
            getafe: 38119,
            parla: 19323,
            pinto: 8130,
            fuenlabrada: 36611,
            leganes: 44465,
            alcorcon: 40010,
            alcobendas: 21998,
            mostoles: 49845,
            torrejon: 23698,
            pozuelo: 17700,
            majadahonda: 14300
          }
        }
      ],
      nota: 'Parla es el municipio más joven de los {N} comparados. De ahí que los colegios, los institutos y las escuelas infantiles se midan contra los niños de esa edad.'
    },
    /* Cuánto suelo hay que repartir. Va con las edades, en la base de la cuenta. */
    superficie: {
      fuenteId: 'superficie',
      valores: {
        getafe: 78.4,
        parla: 24.5,
        pinto: 62,
        fuenlabrada: 39.4,
        leganes: 43.1,
        alcorcon: 33.7,
        alcobendas: 45,
        mostoles: 45.4,
        torrejon: 32.6,
        pozuelo: 43.2,
        majadahonda: 38.5
      }
    },
    /* Verde y deporte, en metros cuadrados, del Urban Atlas 2018 y recortados
       con los términos municipales del IGN. No lo publica ninguna estadística
       oficial: lo calcula herramientas/zonas-verdes.py, que es donde está el
       cómo. Las dos clases que se suman son 14100 (zonas verdes urbanas) y
       14200 (instalaciones deportivas y de ocio, el «y de ocio» es del Urban
       Atlas). La edición de 2012 da cifras bastante más bajas, así que no vale
       para comparar años entre sí. */
    zonasVerdes: {
      fuenteId: 'urbanAtlas',
      limitesFuenteId: 'limites',
      anio: 2018,
      valores: {
        getafe: { verde: 4261877, deporte: 1018117 },
        parla: { verde: 1228622, deporte: 285678 },
        pinto: { verde: 1169291, deporte: 229438 },
        fuenlabrada: { verde: 2392821, deporte: 499055 },
        leganes: { verde: 6916956, deporte: 648126 },
        alcorcon: { verde: 2756468, deporte: 1574157 },
        alcobendas: { verde: 2160651, deporte: 1283677 },
        mostoles: { verde: 1817280, deporte: 544268 },
        torrejon: { verde: 1334971, deporte: 449793 },
        pozuelo: { verde: 9570712, deporte: 1107194 },
        majadahonda: { verde: 4168847, deporte: 810887 }
      }
    },
    dinero: [
      {
        id: 'paro',
        /* Sin media regional: esta fuente da la tasa por ciudad y no publica una
           de la Comunidad comparable. La de la EPA es otra encuesta. */
        titulo: 'Quien busca trabajo y no lo encuentra',
        pie: 'Tasa de paro, 2024',
        unidad: '%',
        valores: {
          getafe: 10.01,
          parla: 12.35,
          pinto: 9.39,
          fuenlabrada: 11.11,
          leganes: 10.34,
          alcorcon: 9.56,
          alcobendas: 7.07,
          mostoles: 10.7,
          torrejon: 10.04,
          pozuelo: 5.08,
          majadahonda: 5.64
        },
        fuenteId: 'paro',
        nota: 'Mide a quien quiere trabajar y no encuentra sobre la población activa. El paro registrado es otra cifra: cuenta solo a quien se apunta al servicio de empleo. Parla es la última de los {N} comparados.'
      },
      {
        id: 'renta',
        /* La media de la Comunidad es la del mismo atlas (tabla nacional 53689),
           que va en datos/economia.js; economia.html la pinta y escribe la nota. */
        titulo: 'Lo que gana quien vive aquí',
        pie: 'Renta bruta media por persona, 2024',
        valores: {
          getafe: 20614,
          parla: 14349,
          pinto: 19929,
          fuenlabrada: 17033,
          leganes: 18564,
          alcorcon: 20225,
          alcobendas: 32405,
          mostoles: 17764,
          torrejon: 18701,
          pozuelo: 47217,
          majadahonda: 35059
        },
        fuenteId: 'rentaAdrh',
        nota: 'Parla tiene la renta más baja de los {N} municipios comparados.'
      },
      {
        id: 'pobreza',
        /* El umbral es el mismo para todos: la mediana de España. La Comunidad y
           España salen de las tablas nacionales del atlas (53694 y siguientes);
           economia.html pinta esta pieza desde datos/economia.js
           (herramientas/economia/pobreza.py), con las mismas cifras. */
        titulo: 'Quien vive en riesgo de pobreza',
        pie: 'De cada 100 vecinos, los que están en riesgo de pobreza (ingresos por debajo del 60\u00a0% de la mediana de España), 2024',
        unidad: '%',
        decimales: 1,
        valores: {
          getafe: 14.9,
          parla: 25.8,
          pinto: 13.9,
          fuenlabrada: 16.3,
          leganes: 17.6,
          alcorcon: 15.0,
          alcobendas: 14.5,
          mostoles: 17.2,
          torrejon: 16.0,
          pozuelo: 7.8,
          majadahonda: 10.9
        },
        extra: {
          /* Bajo el 40 % de la mediana, misma tabla y año. */
          severa: {
            getafe: 6.2,
            parla: 11.4,
            pinto: 5.6,
            fuenlabrada: 6.5,
            leganes: 7.3,
            alcorcon: 6.1,
            alcobendas: 6.6,
            mostoles: 7.2,
            torrejon: 6.6,
            pozuelo: 4.2,
            majadahonda: 5.0
          },
          /* Menores de 18 años bajo el 60 %, tabla por edad. */
          menores: {
            getafe: 19.8,
            parla: 34.3,
            pinto: 17.6,
            fuenlabrada: 24.8,
            leganes: 24.1,
            alcorcon: 20,
            alcobendas: 18.7,
            mostoles: 24.4,
            torrejon: 21.6,
            pozuelo: 9.6,
            majadahonda: 13.2
          }
        },
        fuenteId: 'pobreza',
        masFuentes: [['pobrezaEdad', 'Menores: ']],
        nota: 'Cuenta a quien vive en un hogar cuyos ingresos, ajustados por el número de miembros, no llegan al 60\u00a0% de la mediana de España. Bajo el 40\u00a0%, lo que se suele llamar pobreza severa, están el {severaRef}\u00a0% de {ref} y el {severaAqui}\u00a0% de {aqui}. Entre los menores de 18 años, bajo el 60\u00a0%, el {menoresRef}\u00a0% en {ref} y el {menoresAqui}\u00a0% en {aqui}.'
      },
      {
        id: 'pib',
        refNombre: 'Media de la Comunidad',
        mediaRegional: 43413,
        titulo: 'Lo que se produce aquí',
        pie: 'PIB por habitante, 2023',
        valores: {
          getafe: 37722,
          parla: 14021,
          pinto: 36822,
          fuenlabrada: 25566,
          leganes: 28654,
          alcorcon: 28390,
          alcobendas: 85853,
          mostoles: 18993,
          torrejon: 26657,
          pozuelo: 72166,
          majadahonda: 40886
        },
        /* La rama «Minería, industria y energía», misma fuente y año. */
        extra: { industria: {
          getafe: 6509,
          parla: 1398,
          pinto: 7505,
          fuenlabrada: 3999,
          leganes: 3348,
          alcorcon: 3276,
          alcobendas: 10143,
          mostoles: 1758,
          torrejon: 6614,
          pozuelo: 1973,
          majadahonda: 977
        } },
        fuenteId: 'pib',
        nota: 'Mide el valor de lo que se genera dentro del municipio. Lo que ganan sus vecinos es la renta, que va aparte. Parla se queda en el 32\u00a0% de la media regional y es la última de los 24 municipios de la Comunidad de Madrid que pasan de 50.000 habitantes. En la rama industrial, {industriaRef}\u00a0€ por habitante en {ref} y {industriaAqui}\u00a0€ en {aqui}. La cifra de 2023 es provisional; la de 2022, ya definitiva, deja a Parla en el mismo 32\u00a0%.'
      },
      {
        id: 'gasto',
        /* Con portada, también en el resumen de index.html; todas van en economia.html. */
        portada: true,
        refNombre: 'Media de la Comunidad',
        mediaRegional: 1345,
        /* Madrid capital la empuja hacia arriba; se enseñan las dos. */
        mediaSinCapital: 1032,
        /* Se dice también en euros al año: la misma cuenta que el resto de la
           web, la tasa de la otra ciudad aplicada a la población de Parla. */
        alAnio: { con: 'el gasto', verbo: 'gastaría', si: 'gastara' },
        titulo: 'Lo que gasta cada ayuntamiento',
        pie: 'Gasto municipal por habitante, media de 2021 a 2024',
        /* Pozuelo no tiene liquidación publicada de 2022 ni de 2023. */
        pieCiudad: {
          pozuelo: 'Gasto municipal por habitante, media de 2021 y 2024: Hacienda no publica ' +
            'las liquidaciones de 2022 y 2023 de Pozuelo de Alarcón'
        },
        valores: {
          getafe: 978,
          parla: 780,
          pinto: 945,
          fuenlabrada: 1014,
          leganes: 782,
          alcorcon: 877,
          alcobendas: 1428,
          mostoles: 885,
          torrejon: 941,
          pozuelo: 1273,
          majadahonda: 1146
        },
        fuenteId: 'conprel',
        nota: 'Todo lo que gasta el ayuntamiento en el año, sumando sus organismos y sin contar dos veces el dinero que se pasan entre ellos (obligaciones reconocidas netas, capítulos 1 a 9, consolidado con sus organismos autónomos). Madrid capital gasta 1.662\u00a0€ por habitante, un 61\u00a0% más que el resto de la Comunidad, y empuja la media hacia arriba, así que se da también sin ella. Parla es la última de los {N} municipios comparados.'
      },
      {
        id: 'inversion',
        portada: true,
        refNombre: 'Media de la Comunidad',
        mediaRegional: 139,
        /* Madrid capital la empuja hacia arriba; se enseñan las dos. */
        mediaSinCapital: 112,
        alAnio: { con: 'la inversión', verbo: 'invertiría', si: 'invirtiera' },
        titulo: 'Lo que construye',
        pie: 'Lo que invierte en obra y equipamiento, por habitante (inversión real), media de 2021 a 2024',
        /* Pozuelo no tiene liquidación publicada de 2022 ni de 2023. */
        pieCiudad: {
          pozuelo: 'Lo que invierte en obra y equipamiento, por habitante (inversión real), media de 2021 y 2024: Hacienda no publica ' +
            'las liquidaciones de 2022 y 2023 de Pozuelo de Alarcón'
        },
        valores: {
          getafe: 156,
          parla: 23,
          pinto: 55,
          fuenlabrada: 98,
          leganes: 107,
          alcorcon: 58,
          alcobendas: 93,
          mostoles: 52,
          torrejon: 142,
          pozuelo: 119,
          majadahonda: 135
        },
        fuenteId: 'conprel',
        nota: 'Lo que gasta en obra nueva, reformas de colegios y calles y equipamiento (capítulo VI del presupuesto, inversiones reales). Es la partida que más se mueve de un año a otro, así que se promedian cuatro ejercicios. Parla es la última de los {N} en tres de esos cuatro años.'
      },
      {
        id: 'servicios-sociales',
        /* Sin euros al año: va con el gasto y la inversión, pero sin cartel. */
        municipal: true,
        refNombre: 'Media de la Comunidad',
        mediaRegional: 105.83,
        /* Madrid capital la dobla; se enseñan las dos. */
        mediaSinCapital: 54.44,
        titulo: 'Lo que gasta en servicios sociales',
        pie: 'Gasto municipal en servicios sociales por habitante, media de 2021 a 2024',
        pieCiudad: {
          pozuelo: 'Gasto municipal en servicios sociales por habitante, media de 2021 y 2024: ' +
            'Hacienda no publica las liquidaciones de 2022 y 2023 de Pozuelo de Alarcón'
        },
        /* Política de gasto 23, obligaciones reconocidas netas, consolidado. */
        valores: {
          getafe: 52.77,
          parla: 52.91,
          pinto: 68.25,
          fuenlabrada: 91.72,
          leganes: 45.21,
          alcorcon: 53.00,
          alcobendas: 57.85,
          mostoles: 52.65,
          torrejon: 63.29,
          pozuelo: 47.83,
          majadahonda: 48.72
        },
        fuenteId: 'conprel',
        nota: 'La política de gasto 23, servicios sociales y promoción social, consolidando el ayuntamiento con sus organismos autónomos. Cada ayuntamiento decide qué apunta aquí y qué en otras partidas, como empleo o escuelas infantiles. Mide lo que se gasta. Cuánto haría falta no lo dice.'
      },
      {
        id: 'comunidad',
        municipal: true,
        refNombre: 'Media de la Comunidad',
        mediaRegional: 13.26,
        /* Aquí Madrid capital tira hacia abajo; se enseñan las dos igual. */
        mediaSinCapital: 19.43,
        titulo: 'Lo que pone la Comunidad para invertir',
        pie: 'Transferencias de capital de la Comunidad de Madrid por habitante, media de 2021 a 2024',
        pieCiudad: {
          pozuelo: 'Transferencias de capital de la Comunidad de Madrid por habitante, media de 2021 ' +
            'y 2024: Hacienda no publica las liquidaciones de 2022 y 2023 de Pozuelo de Alarcón'
        },
        /* Capítulo 7 de ingresos, artículo 75, derechos reconocidos netos,
           consolidado. */
        valores: {
          getafe: 12.54,
          parla: 1.49,
          pinto: 0,
          fuenlabrada: 7.26,
          leganes: 11.68,
          alcorcon: 2.59,
          alcobendas: 2.18,
          mostoles: 2.04,
          torrejon: 63.79,
          pozuelo: 1.73,
          majadahonda: 0.03
        },
        extra: {
          /* El capítulo 7 entero: Comunidad, Estado y Unión Europea. En
             Alcobendas incluye un ajuste de consolidación negativo de 2021. */
          capital: {
            getafe: 17.80,
            parla: 23.88,
            pinto: 28.02,
            fuenlabrada: 34.86,
            leganes: 16.15,
            alcorcon: 13.06,
            alcobendas: 22.16,
            mostoles: 4.14,
            torrejon: 87.74,
            pozuelo: 1.73,
            majadahonda: 3.90
          }
        },
        fuenteId: 'conprel',
        nota: 'Lo que la Comunidad de Madrid transfiere al ayuntamiento para obras y equipamientos. No recoge las obras que la Comunidad contrata y paga por su cuenta, porque no pasan por el presupuesto municipal, y un solo convenio puede mover la media de todo el periodo. Contando también los fondos del Estado y de la Unión Europea, {ref} recibe {capitalRef}\u00a0€ por habitante y {aqui}, {capitalAqui}\u00a0€.'
      },
      {
        id: 'deuda',
        portada: true,
        titulo: 'Lo que debe cada ayuntamiento',
        pie: 'Deuda viva por habitante, 31 de diciembre de 2025',
        /* El XLSX publica miles de euros. Aquí se guardan euros, sin redondear
           a millones. La tasa se calcula abajo con BASES.total: actualizar la
           población no deja un cociente antiguo. Es un saldo, sin alAnio. */
        saldoEuros: {
          getafe: 8244964,
          parla: 520280348.98,
          pinto: 1333,
          fuenlabrada: 66913976,
          leganes: 22803520.30,
          alcorcon: 88015077.75,
          alcobendas: 2329165,
          mostoles: 3020356,
          torrejon: 84343046.60,
          pozuelo: 278975,
          majadahonda: 185111
        },
        fuenteId: 'deudaViva',
        nota: 'La deuda financiera que queda por devolver al acabar el año. No recoge todas las facturas pendientes ni dice cuánto se paga cada año en intereses y devolución de préstamos.'
      }
    ],
    /* Impuestos directos por habitante: capítulo 1 de ingresos, derechos
       reconocidos netos, consolidado, media de 2021 a 2024 de CONPREL, entre la
       población del INE a 1 de enero de 2025. Los usa la nota de cierre. En
       Pozuelo, media de 2021 y 2024: no hay liquidación publicada de 2022 ni 2023. */
    impuestosDirectos: {
      getafe: 460,
      parla: 254,
      pinto: 433,
      fuenlabrada: 367,
      leganes: 326,
      alcorcon: 470,
      alcobendas: 707,
      mostoles: 370,
      torrejon: 358,
      pozuelo: 733,
      majadahonda: 518
    },
    /* El cierre de las fichas del dinero, en la portada y en economia.html. La última frase
       solo va en la portada: en economia.html la inversión y la deuda siguen más abajo. */
    dineroNota: 'En impuestos directos, sobre todo el IBI, {ref} ingresa {impuestosRef}\u00a0€ por habitante y {aqui}, {impuestosAqui}. Con menos ingresos propios hay menos margen para gastar e invertir.',
    dineroNotaPortada: 'Estas cifras no dicen cuánto de la inversión que falta se debe a la financiación y cuánto al pago de la deuda.'
  };

  /* La deuda es contexto económico y nunca entra en indicadores ni en el
     total de equipamientos. Solo se redondea al mostrarla. */
  contexto.dinero.forEach(function (s) {
    if (!s.saldoEuros) return;
    s.valores = {};
    Object.keys(s.saldoEuros).forEach(function (m) {
      s.valores[m] = s.saldoEuros[m] / BASES.total.valores[m];
    });
  });

  /* El verde entra como un indicador más, con la misma cuenta que el resto,
     pero se mide en metros cuadrados y no suma al recuento de la portada. Sus
     cifras se leen de contexto.zonasVerdes, que es el bloque que imprime
     herramientas/zonas-verdes.py: así rehacer el cálculo es pegar y listo. */
  const zv = contexto.zonasVerdes.valores;
  const verdeDatos = {};
  Object.keys(zv).forEach(function (m) { verdeDatos[m] = { n: zv[m].verde + zv[m].deporte }; });
  indicadores.push({
    id: 'zonas-verdes',
    medida: 'superficie',
    mide: 'superficie',
    base: 'total',
    enTotal: false,
    grupo: 'Medio ambiente',
    titulo: 'Zonas verdes e instalaciones deportivas',
    fuenteId: 'urbanAtlas',
    limitesFuenteId: 'limites',
    nota: 'Parques, jardines e instalaciones deportivas, medidos sobre el mapa europeo de usos del suelo. Ninguna estadística oficial lo publica por municipio, así que la cuenta es nuestra y está en el repositorio. El mapa cuenta como parque cualquier zona verde, también un club privado con césped.',
    datos: verdeDatos
  });

  return {
    ACTUALIZADO, REFERENCIA, NOMBRE_WEB, MUNICIPIOS, BASES,
    indicadores, hospitales, contexto,
    fuentes: F,
  };
})();
