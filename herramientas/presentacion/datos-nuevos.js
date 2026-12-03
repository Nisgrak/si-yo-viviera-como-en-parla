/* ─────────────────────────────────────────────────────────────────────────
   Presentación «La pobreza en Parla» · cifras que todavía no están en la web
   ─────────────────────────────────────────────────────────────────────────
   Las cifras que ya publica la web se leen de datos/*.js. Aquí van solo las
   nuevas, cada una con su valor, año, unidad, fuente y enlace. Comprobadas el
   1-12-2026 contra el fichero descargado de cada fuente.

   ADRH = INE, Atlas de Distribución de Renta de los Hogares, edición 2024
   (renta de 2024). El umbral es el 60 % (o el 40 %) de la mediana de España,
   el mismo para todos: los municipios salen de las tablas provinciales
   (31097-31105) y la Comunidad y España, de las nacionales (53687-53776).
   ───────────────────────────────────────────────────────────────────────── */

window.NUEVOS = (function () {
  const INE = (t) => 'https://www.ine.es/jaxiT3/Tabla.htm?t=' + t;

  return {
    /* ── Pobreza: la Comunidad y España, con el mismo umbral ─────────── */
    pobreza: {
      anio: 2024,
      unidad: '% de la población',
      fuente: 'INE · Atlas de Distribución de Renta de los Hogares 2024, tablas 31102 (municipios) y 53694 (Comunidad y España)',
      url: INE(53694),
      bajo60: { comunidad: 16.2, espana: 20.2 },
      bajo40: { comunidad: 7.5, espana: 8.9 }
    },

    /* ── Por edad, bajo el 60 % ──────────────────────────────────────── */
    edad: {
      anio: 2024,
      unidad: '% de cada grupo de edad',
      fuente: 'INE · Atlas de Distribución de Renta de los Hogares 2024, tablas 31103 (municipios) y 53695 (Comunidad)',
      url: INE(53695),
      /* Los menores de Parla ya están en la web (DATOS, pobreza.extra.menores). */
      menores: { comunidad: 21.8 },
      adultos: { parla: 24.6, comunidad: 16.1 },
      mayores: { parla: 18.4, comunidad: 11.5 }
    },

    /* ── Por nacionalidad, bajo el 60 % ──────────────────────────────── */
    nacionalidad: {
      anio: 2024,
      unidad: '% de cada grupo',
      fuente: 'INE · Atlas de Distribución de Renta de los Hogares 2024, tablas 31104 (municipios) y 53696 (Comunidad)',
      url: INE(53696),
      espanola: { parla: 18.6, comunidad: 11.4 },
      extranjera: { parla: 49.3, comunidad: 41.8 },
      /* Las ciudades del sur, tabla 31104 (Total sexos, bajo el 60 %). */
      porCiudad: {
        espanola: { parla: 18.6, getafe: 10.4, leganes: 12.9, fuenlabrada: 12.3, mostoles: 12.6, alcorcon: 10.8, pinto: 10.2 },
        extranjera: { parla: 49.3, getafe: 41.3, leganes: 46.9, fuenlabrada: 48.1, mostoles: 46.6, alcorcon: 43.5, pinto: 40.4 }
      },
      /* Peso de la población extranjera en el propio ADRH (100 − % de
         población española, tablas 31105 y 53776). */
      pesoExtranjeros: { parla: 23.3, comunidad: 16.1 },
      poblacionAdrh: { parla: 135647 },
      /* CÁLCULO PROPIO. Descomposición de Kitagawa de la diferencia con la
         Comunidad bajo el 60 % (9,6 puntos publicados; 9,46 recompuestos):
         composición = (0,233 − 0,161) × media de (extranjeros − españoles);
         tasa = peso medio × diferencia de tasa en cada grupo. */
      descomposicion: {
        composicion: 2.2,
        tasaEspanoles: 5.8,
        tasaExtranjeros: 1.5,
        recompuesta: 9.46
      },
      /* CÁLCULO PROPIO. Personas bajo el 60 % en Parla: población ADRH ×
         peso del grupo × tasa del grupo, en centenas. */
      personas: { espanolas: 19400, extranjeras: 15600, total: 35000 }
    },

    /* ── Umbral fijo: menos de 7.500 € al año por unidad de consumo ──── */
    menos7500: {
      anio: 2024,
      unidad: '% de la población',
      fuente: 'INE · Atlas de Distribución de Renta de los Hogares 2024, tablas 31099 (municipios) y 53690 (Comunidad)',
      url: INE(53690),
      parla: 10.1, comunidad: 6.6, espana: 7.9
    },

    /* ── Renta mediana por unidad de consumo ─────────────────────────── */
    mediana: {
      anio: 2024,
      unidad: '€ al año por unidad de consumo',
      fuente: 'INE · Atlas de Distribución de Renta de los Hogares 2024, tablas 31097 (municipios) y 53689 (Comunidad y España)',
      url: INE(53689),
      parla: 17850, comunidad: 23450, espana: 19950,
      porCiudad: { parla: 17850, getafe: 22750, leganes: 20650, fuenlabrada: 20650, mostoles: 20650, alcorcon: 22750, pinto: 22050 }
    },

    /* ── Fuentes de ingreso y desigualdad de la Comunidad ────────────── */
    /* Los de Parla ya están en la web (ECONOMIA, renta.fuentes y renta.gini). */
    fuentesIngreso: {
      anio: 2024,
      unidad: '% de la renta bruta',
      fuente: 'INE · Atlas de Distribución de Renta de los Hogares 2024, tablas 31098 (municipios) y 53687 (Comunidad)',
      url: INE(53687),
      comunidad: { salario: 64.7, pensiones: 15.9, desempleo: 1.1, otrasPrestaciones: 3.3, otros: 15.1 }
    },
    gini: {
      anio: 2024,
      unidad: 'índice de Gini (0 a 100) de la renta por unidad de consumo',
      fuente: 'INE · Atlas de Distribución de Renta de los Hogares 2024, tablas 37727 (municipios) y 53688 (Comunidad)',
      url: INE(53688),
      comunidad: 35.0, p80p20Comunidad: 2.9
    },

    /* ── Catálogo de Barrios Vulnerables 2021 ────────────────────────── */
    barrios: {
      anio: 2021,
      unidad: '% de la población que vive en un barrio vulnerable',
      fuente: 'Ministerio de Vivienda y Agenda Urbana y Universidad Politécnica de Madrid (giau+s) · Catálogo de Barrios Vulnerables 2021, fichero resumen de la Comunidad de Madrid y ficha de Parla',
      url: 'https://doi.org/10.21950/UNXBWZ',
      /* Se analizan los municipios de más de 50.000 habitantes; Pinto entra
         en 2021 y no tiene ninguno. */
      pct: {
        parla: 48.56, leganes: 31.82, alcorcon: 30.58, fuenlabrada: 30.51,
        torrejon: 14.29, getafe: 11.64, alcobendas: 7.35, majadahonda: 5.82,
        mostoles: 4.58, pozuelo: 3.92, pinto: 0
      },
      /* «TOTAL» del fichero resumen: los 23 municipios analizados de la
         Comunidad, Madrid capital incluida. */
      comunidad: 24.23,
      comunidadNota: 'los 23 municipios de la Comunidad que analiza el catálogo, Madrid capital incluida',
      serie: {
        anios: [1991, 2001, 2011, 2021],
        parla: [0, 14.16, 25.75, 48.56],
        comunidad: [4.34, 16.04, 19.77, 24.23]
      },
      /* Los seis barrios de Parla, con su población del Censo 2021 y el % de
         vecinos bajo el 60 % de la mediana (IREN 21; el umbral del catálogo
         es 30,42 %). Los seis son vulnerables por renta, de grado medio. */
      lista: [
        { nombre: 'Parla Centro-San Ramón-Barrio 2001', pob: 12395, iren: 30.54 },
        { nombre: 'Villayuventus II', pob: 12181, iren: 33.50 },
        { nombre: 'El Nido-Villayuventus I', pob: 11622, iren: 34.90 },
        { nombre: 'Inlasa', pob: 10207, iren: 37.26 },
        { nombre: 'Fuentebella-San Fermín-El Leguario Norte', pob: 9769, iren: 30.92 },
        { nombre: 'Pryconsa-Reina Victoria', pob: 7224, iren: 33.22 }
      ],
      poblacionBarrios: 63398,
      poblacionParla: 130551,
      /* Cálculo propio desde el fichero de secciones del catálogo: 25 de las
         66 secciones son vulnerables y suman 49.711 vecinos de 130.550. */
      seccionesPct: 38.1,
      seccionesNota: 'cálculo propio: 25 de 66 secciones censales, 49.711 vecinos'
    },

    /* ── Esperanza de vida al nacer, las once ────────────────────────── */
    /* La web usa la del Instituto de Estadística de la Comunidad (8 de 11,
       Parla 83,70). La del INE trae las once. */
    esperanza: {
      anio: 2024,
      unidad: 'años de esperanza de vida al nacer',
      fuente: 'INE · Indicadores demográficos por municipio: esperanza de vida al nacer, tabla 30687',
      url: INE(30687),
      total: {
        parla: 83.64, fuenlabrada: 84.65, mostoles: 84.92, torrejon: 85.08,
        getafe: 85.10, leganes: 85.30, pinto: 85.45, alcorcon: 85.68,
        alcobendas: 85.92, pozuelo: 86.91, majadahonda: 87.10
      },
      hombres: { parla: 80.98, majadahonda: 85.50 },
      mujeres: { parla: 86.20, majadahonda: 88.41 }
    },

    /* ── Paro de larga duración ──────────────────────────────────────── */
    larga: {
      fecha: '31 de diciembre de 2025',
      unidad: '% de los parados registrados que llevan más de un año buscando empleo',
      fuente: 'SEPE · Boletín anual del mercado de trabajo municipal 2025 (Parla) e Informe del mercado de trabajo de la provincia de Madrid, datos 2025',
      url: 'https://www.sepe.es/HomeSepe/que-es-observatorio/informes-anuales-mercado-trabajo-provincial-municipal.html',
      parla: 41.59, comunidad: 40.89,
      parladosLarga: 2801, parados: 6735,
      /* A 31 de diciembre. Municipios: cálculo propio (larga duración /
         parados) desde los boletines municipales; Comunidad 2021, cálculo
         propio aproximado desde el informe provincial de 2022. */
      serie: {
        anios: [2021, 2022, 2023, 2024, 2025],
        parla: [55.3, 36.8, 38.7, 42.1, 41.6],
        comunidad: [55.6, 39.5, 40.0, 40.4, 40.9]
      }
    },

    /* ── Paro registrado por nacionalidad, 31-3-2026 ─────────────────── */
    /* Parados por cada 100 vecinos de 16 a 64 años de cada nacionalidad.
       CÁLCULO PROPIO del denominador (16-64 desde grupos de cinco años del
       Censo anual a 1-1-2026). Quien no tiene permiso de trabajo no puede
       inscribirse: la cifra de extranjeros se queda corta. */
    paroNacionalidad: {
      fecha: '31 de marzo de 2026',
      unidad: 'parados registrados por cada 100 vecinos de 16 a 64 años',
      fuente: 'Comunidad de Madrid · Paro registrado por nacionalidad, sector y sexo (municipios), y Censo anual de población por edad y nacionalidad',
      url: 'https://datos.comunidad.madrid/dataset/paro_por_nacionalidad_sector_y_sexo_25',
      espanoles: { parla: 7.50, comunidad: 6.09 },
      extranjeros: { parla: 6.90, comunidad: 5.22 },
      pctExtranjerosParados: { parla: 27.3, comunidad: 18.0 },
      pctExtranjeros1664: { parla: 29.0, comunidad: 20.4 }
    },
    /* ── Ingreso Mínimo Vital: hogares por cada 10.000 habitantes ────── */
    /* DATO DE PRENSA. La Administración solo publica el IMV por provincia;
       elDiario.es pidió el reparto por municipio por transparencia. Mide
       hogares que cobran, no pobreza: más IMV puede ser más pobreza y
       también más acceso a la ayuda. */
    imv: {
      fecha: 'junio de 2025',
      unidad: 'hogares con IMV por cada 10.000 habitantes (población 2024)',
      fuente: 'elDiario.es (Yuly Jara, Laura Olías y Raúl Sánchez, 17-8-2025), con datos de la Seguridad Social de junio de 2025 obtenidos por transparencia. Dato de prensa: la Administración no lo publica por municipio',
      url: 'https://www.eldiario.es/economia/mapa-ingreso-minimo-vital-explica-combate-pobreza-municipio-municipio_1_12535873.html',
      tabla: 'https://datawrapper.dwcdn.net/nlByr/23/dataset.csv',
      por10000: {
        parla: 177.33, fuenlabrada: 109.54, leganes: 96.04, mostoles: 95.46,
        torrejon: 95.22, getafe: 84.62, pinto: 72.67, alcorcon: 71.99,
        alcobendas: 58.58, majadahonda: 22.90, pozuelo: 15.44
      },
      hogaresParla: 2391,
      /* CÁLCULO PROPIO desde la tabla: suma de los 173 municipios de la
         Comunidad del fichero (59.483 hogares, 7.001.000 habitantes). */
      comunidad: 85.0,
      /* CÁLCULO PROPIO: todos los municipios del fichero (sin País Vasco ni
         Navarra, que gestionan su propia prestación). */
      espana: 154,
      /* Entre los 24 municipios de la Comunidad de más de 50.000 habitantes,
         Parla es el primero; le sigue Aranjuez (153,15). */
      segundoGrandes: { nombre: 'Aranjuez', valor: 153.15 },
      grandes: 24
    },
    /* ── Paro registrado de la Comunidad, misma medida que la web ────── */
    /* Parados registrados (media de los 12 meses, suma de los municipios de
       la provincia de Madrid en el CSV del SEPE; las celdas «<5» cuentan
       como 2, como mucho 10 por mes) por cada 100 habitantes de 16 a 64 a
       1 de enero. CÁLCULO PROPIO. Denominador: Censo anual (INE) por grupos
       de cinco años, publicado por la Comunidad: 16-64 = 15-64 − 1/5 de
       15-19. Con Parla, esa aproximación se desvía un 0,06 % (2021) y un
       0,17 % (2025) de la suma año a año que usa la web. 2015-2019 sin
       dato: el padrón por edades del INE no respondía al calcularlo. La
       misma cuenta da Parla 12,54 (2021) y 7,60 (2025), igual que la web. */
    paroComunidad: {
      unidad: 'parados registrados por cada 100 habitantes de 16 a 64 años',
      fuente: 'SEPE, paro registrado por municipios (media anual) · INE, Censo anual, población por edad, vía Comunidad de Madrid',
      url: 'https://datos.gob.es/es/catalogo/ea0041513-paro-registrado-por-municipio',
      urlPoblacion: 'https://datos.comunidad.madrid/dataset/poblacion_censada_por_edad_nacionalidad_y_sexo',
      anios: [2021, 2022, 2023, 2024, 2025],
      parados: [418178, 319784, 305252, 294359, 282008],
      pob1664: [4455578, 4464754, 4564690, 4672480, 4749102],
      valor: [9.39, 7.16, 6.69, 6.30, 5.94]
    },
    /* ── Trabajar a tiempo parcial (vecinos afiliados, por residencia) ── */
    /* CÁLCULO PROPIO: tiempo parcial / (completo + parcial + fijo
       discontinuo); «no consta» (sobre todo autónomos) se deja fuera. A 1
       de enero de cada año. */
    parcial: {
      unidad: '% de los vecinos afiliados con tipo de jornada que trabajan a tiempo parcial',
      fuente: 'Comunidad de Madrid, datos abiertos · Afiliados a la Seguridad Social por lugar de residencia y tipo de jornada. Municipios (a partir de la Tesorería General de la Seguridad Social)',
      url: 'https://datos.comunidad.madrid/dataset/afiliados_por_residencia_y_jornada',
      anios: [2014, 2026],
      serie: {
        parla: [28.6, 29.0, 29.1, 29.4, 29.1, 28.8, 28.1, 26.5, 26.8, 25.2, 24.7, 24.7, 24.4],
        getafe: [23.0, 23.3, 23.4, 23.4, 23.1, 22.9, 22.5, 21.0, 21.4, 19.5, 19.5, 19.4, 19.1],
        leganes: [23.5, 23.9, 24.2, 24.1, 24.0, 23.4, 23.2, 21.7, 22.1, 21.0, 20.8, 20.8, 20.9],
        fuenlabrada: [26.0, 26.5, 26.6, 26.7, 26.4, 26.0, 25.2, 23.8, 24.0, 22.2, 21.8, 21.8, 21.4],
        mostoles: [26.0, 26.6, 26.8, 26.6, 26.3, 26.0, 25.3, 23.7, 24.1, 22.9, 22.4, 22.3, 21.9],
        alcorcon: [23.0, 23.2, 23.7, 24.0, 23.9, 23.6, 23.4, 21.8, 22.4, 20.9, 20.6, 20.9, 20.7],
        pinto: [21.9, 22.3, 22.6, 22.2, 22.6, 22.9, 22.3, 20.8, 21.3, 19.8, 19.4, 19.5, 19.4]
      },
      comunidad: [22.4, 22.8, 23.0, 23.2, 23.1, 22.7, 22.3, 20.9, 21.1, 19.4, 19.1, 19.0, 18.8],
      personasParla: 12800
    },

    /* ── Lo que deja el trabajo: IRPF 2024 ──────────────────────────── */
    /* Ingresos íntegros de los rendimientos del trabajo, media por
       declaración que los tiene. Incluye pensiones y prestaciones por
       desempleo. Municipios: los mismos de herramientas/economia/fuentes/
       renta.json; Comunidad: estadística por territorios de la AEAT. */
    trabajoIrpf: {
      anio: 2024,
      unidad: '€ al año por declaración con rendimientos del trabajo',
      fuente: 'Agencia Tributaria · Estadística de los declarantes del IRPF por municipios, 2024 (ingresos íntegros del trabajo)',
      url: 'https://sede.agenciatributaria.gob.es/AEAT/Contenidos_Comunes/La_Agencia_Tributaria/Estadisticas/Publicaciones/sites/irpfmunicipios/2024/home.html',
      valores: { parla: 24839, getafe: 30829, leganes: 28280, fuenlabrada: 26080, mostoles: 27469, alcorcon: 30375, pinto: 30645 },
      comunidad: 35821
    },

    /* ── España: pobreza de quienes trabajan (no hay dato local) ─────── */
    trabajoEspana: {
      anio: 2025,
      fuente: 'Eurostat, a partir de la Encuesta de Condiciones de Vida del INE: ilc_iw07 (por jornada) e ilc_iw01 (ocupados de 18 a 64 años)',
      url: 'https://ec.europa.eu/eurostat/databrowser/view/ilc_iw07/default/table',
      parcial: 18.6, completa: 9.5, ocupados: 11.2
    },
    /* ── IMV en España: cuántos hogares con derecho lo cobran ────────── */
    /* Territorio fiscal común (sin País Vasco ni Navarra). Estimaciones
       de la AIReF; el Ministerio discute el método. */
    imvEspana: {
      fuente: 'AIReF · 5.ª Opinión sobre el Ingreso Mínimo Vital, resumen ejecutivo (Opinión 2/26, julio de 2026), pp. 4 y 7',
      url: 'https://www.airef.es/wp-content/uploads/2026/07/IMV/IMV_Opinion5_Resumen_Ejecutivo.pdf',
      anio: 2025,
      hogaresPotenciales: 1031442, hogaresCobran: 455401,
      cobertura: 44.2, noLoPiden: 52, coberturaCapi: 27.9, noPidenCapi: 71,
      /* Tribunal de Cuentas, informe n.º 1.626 (IMV 2022-2023),
         BOE-A-2026-20791, 6-10-2026. */
      tcu: {
        fuente: 'Tribunal de Cuentas · Informe de fiscalización n.º 1.626, BOE-A-2026-20791 (6-10-2026)',
        url: 'https://www.boe.es/boe/dias/2026/10/06/pdfs/BOE-A-2026-20791.pdf',
        pobrezaSeveraCubierta: 20.78,     // p. 131540, 2023
        denegadas2023: 74.37,             // p. 131583, solicitudes resueltas
        ucDenegadas2023: 31.95, economicas2023: 30.73  // p. 131585, % de resueltas
      }
    },
    /* ── Lo que pone la Comunidad para servicios sociales ────────────── */
    /* Convenio de Atención Social Primaria, 2024: aportación de la
       Comunidad según la adenda de cada ayuntamiento (BOCM, julio-agosto de
       2024). Por habitante y por vecino en riesgo de pobreza: cálculo
       propio con la población del INE a 1-1-2025 y la tasa del Atlas 2024.
       La Comunidad paga el 70 % del personal en municipios de 100.000 a
       250.000 hab. (75 % por debajo) y el 50 % de los programas; reparte
       «en función de los niveles básicos de cobertura establecidos y de
       criterios sociodemográficos y económicos», sin publicar la fórmula.
       No incluye ayuda a domicilio para dependientes ni otros convenios. */
    convenioASP: {
      anio: 2024,
      fuente: 'Comunidad de Madrid · Convenios de Atención Social Primaria, adendas de 2024 (BOCM, julio-agosto de 2024)',
      comunidad: { parla: 1982775.03, getafe: 2194614.21, leganes: 2248974.32, fuenlabrada: 2475257.47, mostoles: 2242841.18, alcorcon: 2056367.43, pinto: 686659.54 },
      bocm: {
        parla: 'https://www.bocm.es/boletin/CM_Orden_BOCM/2024/07/24/BOCM-20240724-51.PDF',
        getafe: 'https://www.bocm.es/boletin/CM_Orden_BOCM/2024/07/29/BOCM-20240729-35.PDF',
        leganes: 'https://www.bocm.es/boletin/CM_Orden_BOCM/2024/07/29/BOCM-20240729-33.PDF',
        fuenlabrada: 'https://www.bocm.es/boletin/CM_Orden_BOCM/2024/07/27/BOCM-20240727-5.PDF',
        mostoles: 'https://www.bocm.es/boletin/CM_Orden_BOCM/2024/08/21/BOCM-20240821-17.PDF',
        alcorcon: 'https://www.bocm.es/boletin/CM_Orden_BOCM/2024/07/30/BOCM-20240730-34.PDF',
        pinto: 'https://www.bocm.es/boletin/CM_Orden_BOCM/2024/08/02/BOCM-20240802-39.PDF'
      },
      /* Comprobación con CONPREL (Hacienda), artículo 45 de ingresos,
         transferencias corrientes de la Comunidad, media 2021-2024 por
         habitante y por vecino en riesgo de pobreza (cálculo propio). */
      art45: {
        porHab: { parla: 73.42, getafe: 59.83, leganes: 54.61, fuenlabrada: 71.88, mostoles: 50.78, alcorcon: 58.14, pinto: 72.94 },
        porPobre: { parla: 284.59, getafe: 401.57, leganes: 310.26, fuenlabrada: 440.97, mostoles: 295.25, alcorcon: 387.61, pinto: 524.73 }
      }
    },

    /* ── Servicios de empleo en Parla ───────────────────────────────── */
    empleoParla: {
      oficinaCM: 'C/ Carolina Coronado, 10',
      agencia: 'C/ Ramón y Cajal, 3-5',
      memorias: 'https://www.ayuntamientoparla.es/servicios/empleo-y-formacion/publicacion',
      /* Contratos conseguidos en empresas por intermediación, memorias. */
      contratos: { 2020: 41, 2021: 36, 2022: 18, 2023: 8 }
    }
  };
})();
