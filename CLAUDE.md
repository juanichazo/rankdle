# Rankdle

Juego de geografía: ordenar países según una métrica elegida al azar
(población, superficie, PBI, esperanza de vida, consumo de café, etc.).
Una partida son 5 rondas con métricas distintas; al terminar cada ronda la
siguiente arranca sola, y al final se muestra el puntaje total. Estética
inspirada en los juegos diarios de NYT Games / Puzzmo (tipografía serif para
el título, tarjetas prolijas, paleta cálida y minimalista).

## Stack

- React + Vite.
- `@dnd-kit/core` + `@dnd-kit/sortable` + `@dnd-kit/utilities` para arrastrar
  las tarjetas. Se eligió sobre el drag-and-drop nativo de HTML5 porque ese
  no funciona en touch, y sobre una implementación propia con Pointer Events
  porque dnd-kit ya trae sensor de teclado y anuncios para lectores de
  pantalla. Cuesta ~18 kB gzip.
- Sin backend: los datos viven en `src/data/countries.js`, un array
  hardcodeado. A futuro se podría reemplazar por una API externa sin cambiar
  cómo los consumen los componentes.
- Sin router ni librería de estado; la navegación entre pantallas es un
  `useState` en `App.jsx`.

## Estructura

```
src/
  data/
    countries.js      # 20 países + getRandomCountriesForMetric()
    metrics.js         # 22 métricas jugables + getRandomMetrics()
  components/
    Header.jsx          # título y fecha (visible en toda la app)
    LandingPage.jsx      # pantalla inicial con reglas y botón "Jugar"
    GameSession.jsx       # sesión de 5 rondas: estado, drag, puntaje, avance
    ResultsSummary.jsx    # pantalla final con desglose y rango
    CountryCard.jsx        # una fila arrastrable
    AnimatedNumber.jsx     # contador que sube en vez de saltar
  utils/
    flag.js            # ISO 3166-1 alpha-2 -> emoji de bandera
    format.js           # formateo de números/moneda (es-AR)
    shuffle.js           # Fisher-Yates
```

## Flujo de pantallas

`App.jsx` guarda un único estado `screen` (`landing` | `playing` | `summary`).
`GameSession` arma las 5 rondas al montarse y maneja todo internamente; solo
avisa al padre una vez, al terminar la ronda 5, con
`onComplete({ rounds, scores, total, roundSize, pointsPerCorrect })`.
`ResultsSummary` recibe ese objeto y ofrece "Jugar de nuevo", que remonta
`GameSession` y genera una sesión nueva.

## Convenciones y decisiones

- Textos de UI en español (es-AR). Componentes en PascalCase, uno por archivo.
- Puntaje: 25 pts por país en la posición correcta, 100 por ronda, 500 por
  sesión. **Nunca se puede sacar 75 en una ronda**: si 3 de 4 países están
  bien, al cuarto solo le queda su propia posición. Los valores posibles son
  0, 25, 50 y 100.
- `roundSize` y `pointsPerCorrect` viajan en el payload de `onComplete` en vez
  de duplicarse como constantes en `ResultsSummary`, para que no se
  desincronicen.
- `getRandomCountriesForMetric` recorre una permutación al azar salteando
  valores ya vistos, así una ronda nunca tiene empates (que dejarían la ronda
  sin un único orden correcto). No reintenta ni acepta empates como fallback.
- Usar siempre `shuffle()` de `utils/shuffle.js`, nunca
  `sort(() => Math.random() - 0.5)`: ese atajo está muy sesgado en V8 (se midió
  un spread de 2,1× entre la primera y la última métrica, justo en contra de
  las métricas agregadas al final).
- El avance automático entre rondas usa `setTimeout` en un `useEffect`.
  `onComplete` y `scores` se leen desde refs a propósito: si estuvieran en las
  dependencias, cualquier re-render del padre reiniciaría el timer y la ronda
  dejaría de avanzar en silencio.
- `main.jsx` usa `StrictMode`, que duplica efectos en desarrollo. Cualquier
  timer o suscripción nueva necesita cleanup.
- Las animaciones respetan `prefers-reduced-motion` (bloque global en
  `index.css`).

## Datos

Las 11 métricas "inesperadas" (bosques, lluvia, consumo de carne, alcohol,
etc.) se bajaron programáticamente de las APIs del Banco Mundial y Our World
in Data, una sola fuente y un solo año por métrica para los 20 países. Las
fuentes están documentadas en el encabezado de `countries.js`. Al agregar una
métrica nueva: conseguir el valor real para los 20 países desde una única
fuente, nunca estimar los que falten, y revisar el ranking ordenado completo
para ver si es plausible.

Se descartó "Horas trabajadas por año" aunque el dato era real: Penn World
Table y la OCDE difieren fuerte en México (15º vs 1º) por metodología, y un
jugador que conoce el dato de la OCDE sentiría que el juego se equivoca.

## Ideas para siguientes iteraciones

Ver `docs/ROADMAP.md` para el plan priorizado. En resumen: definir si el juego
es un puzzle diario (semilla por fecha, racha, compartir resultado) o un modo
de práctica infinito, y ampliar la base de 20 países, que hoy se agota rápido.
