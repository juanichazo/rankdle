# Rankdle

Juego diario de geografía: ordenar un grupo de países según una métrica
elegida al azar (población, superficie, PBI, densidad poblacional).
Estética inspirada en los juegos diarios de NYT Games / Puzzmo (tipografía
serif para el título, tarjetas prolijas, paleta cálida y minimalista).

## Stack

- React + Vite, sin TypeScript.
- Sin backend por ahora: los datos de países viven en `src/data/countries.js`,
  un array hardcodeado. A futuro se podría reemplazar por una API externa
  (World Bank, REST Countries, etc.) sin cambiar la forma en que los
  componentes consumen los datos (mismos campos: `population`, `areaKm2`,
  `gdpUsd`, `densityKm2`).
- Sin librerías de estado externas; todo con `useState` local a `GameBoard`.

## Estructura

```
src/
  data/
    countries.js   # base de países + getRandomCountries()
    metrics.js      # métricas jugables + getRandomMetric()
  components/
    Header.jsx      # título y fecha del día
    GameBoard.jsx    # estado del round, lógica de comprobación
    CountryCard.jsx  # una fila ordenable de la lista
  utils/
    flag.js          # ISO 3166-1 alpha-2 -> emoji de bandera
    format.js         # formateo de números/moneda (es-AR)
```

## Convenciones

- Textos de UI en español (es-AR).
- Nombres de archivos de componentes en PascalCase, uno por archivo.
- Reordenar la lista se hace con botones subir/bajar (sin drag-and-drop
  todavía) para mantener el MVP simple y accesible.
- Al comprobar un round, se compara la lista del jugador contra el orden
  correcto calculado en `GameBoard` (`correctOrder`), no se guarda estado
  global de puntaje ni rachas (streaks) todavía.

## Ideas para siguientes iteraciones

- Drag-and-drop real para reordenar.
- Semilla diaria (mismo desafío para todos en la misma fecha, como Wordle).
- Persistencia de resultados/rachas en localStorage.
- Más métricas y más países en la base de datos.
- Reemplazar `countries.js` por datos obtenidos de una API real.
