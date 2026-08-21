# Rankdle

Juego diario de geografía: ordenar países según una métrica elegida al azar
(población, superficie, PBI, esperanza de vida, etc.). Una partida son 5
rondas con métricas distintas; al terminar cada ronda la siguiente arranca
sola, y al final se muestra el puntaje total. Estética inspirada en los
juegos diarios de NYT Games / Puzzmo (tipografía serif para el título,
tarjetas prolijas, paleta cálida y minimalista).

## Stack

- React + Vite.
- Sin backend: los datos de países viven en `src/data/countries.js`, un
  array hardcodeado. A futuro se podría reemplazar por una API externa
  (World Bank, REST Countries, etc.) sin cambiar la forma en que los
  componentes consumen los datos (mismos nombres de campo).
- Sin librerías de estado externas ni router; la navegación entre pantallas
  es un `useState` simple en `App.jsx`.

## Estructura

```
src/
  data/
    countries.js    # 20 países + getRandomCountriesForMetric()
    metrics.js       # 11 métricas jugables + getRandomMetrics()
  components/
    Header.jsx        # título y fecha del día (visible en toda la app)
    LandingPage.jsx    # pantalla inicial con reglas y botón "Jugar"
    GameSession.jsx     # sesión de 5 rondas: estado, puntaje y avance automático
    ResultsSummary.jsx  # pantalla final con el desglose de puntos
    CountryCard.jsx      # una fila ordenable de la lista
  utils/
    flag.js          # ISO 3166-1 alpha-2 -> emoji de bandera
    format.js         # formateo de números/moneda (es-AR)
```

## Flujo de pantallas

`App.jsx` guarda un único estado `screen` (`landing` | `playing` | `summary`)
y renderiza el componente correspondiente:

1. `LandingPage` → botón "Jugar" pasa a `playing`.
2. `GameSession` arma 5 rondas al montarse (`getRandomMetrics(5)` +
   `getRandomCountriesForMetric` por ronda) y maneja todo internamente:
   reordenar, comprobar, sumar puntos y el timer de avance automático. Solo
   avisa al padre una vez, al terminar la ronda 5, con `onComplete({ rounds,
   scores, total })`.
3. `ResultsSummary` recibe ese resultado y ofrece "Jugar de nuevo", que
   vuelve a `playing` (al desmontarse y remontarse, `GameSession` genera una
   sesión nueva desde cero).

## Convenciones

- Textos de UI en español (es-AR).
- Nombres de archivos de componentes en PascalCase, uno por archivo.
- Reordenar la lista se hace con botones subir/bajar (sin drag-and-drop
  todavía) para mantener el MVP simple y accesible; se deshabilitan al
  comprobar la ronda.
- Puntaje: 25 pts por país en la posición correcta, 100 pts máx. por ronda,
  500 pts máx. por sesión (5 rondas). Ver `POINTS_PER_CORRECT` en
  `GameSession.jsx`.
- `getRandomCountriesForMetric` evita elegir países con el mismo valor para
  la métrica activa (reintenta el muestreo), para que siempre exista un
  único orden correcto posible.
- El avance automático entre rondas usa `setTimeout` dentro de un
  `useEffect` con cleanup explícito (importante porque `main.jsx` usa
  `StrictMode`, que duplica efectos en desarrollo).

## Ideas para siguientes iteraciones

- Drag-and-drop real para reordenar.
- Semilla diaria (mismo desafío para todos en la misma fecha, como Wordle).
- Persistencia de resultados/rachas en localStorage.
- Más países en la base de datos.
- Reemplazar `countries.js` por datos obtenidos de una API real.
