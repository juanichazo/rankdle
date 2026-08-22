import { useEffect, useMemo, useRef, useState } from 'react'
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { getRandomCountriesForMetric } from '../data/countries'
import { getRandomMetrics } from '../data/metrics'
import AnimatedNumber from './AnimatedNumber'
import CountryCard from './CountryCard'

const ROUNDS_PER_SESSION = 5
const ROUND_SIZE = 4
const POINTS_PER_CORRECT = 25
const ADVANCE_DELAY_MS = 2500
const BURST_DOTS = 10

// Lista vertical: anulamos el desplazamiento horizontal para que la tarjeta
// arrastrada siga al puntero sin salirse de la columna.
function restrictToVerticalAxis({ transform }) {
  return { ...transform, x: 0 }
}

function buildRounds() {
  return getRandomMetrics(ROUNDS_PER_SESSION).map((metric) => ({
    metric,
    countries: getRandomCountriesForMetric(metric, ROUND_SIZE),
  }))
}

function correctOrder(countries, metric) {
  const sorted = [...countries].sort((a, b) => b[metric.key] - a[metric.key])
  return metric.order === 'desc' ? sorted : sorted.reverse()
}

function dotState(index, roundIndex, checked) {
  if (index < roundIndex || (index === roundIndex && checked)) return 'is-done'
  if (index === roundIndex) return 'is-current'
  return ''
}

// Ojo: `correctCount` nunca puede ser `total - 1`. Si n-1 paises estan en su
// lugar, al ultimo solo le queda su propia posicion, asi que tambien acierta.
// Con rondas de 4 los aciertos posibles son 0, 1, 2 o 4 — nunca 3.
function roundMessage(correctCount, total) {
  if (correctCount === total) return '¡Perfecto!'
  if (correctCount === 0) return 'Ninguno en su lugar esta vez.'
  return `Acertaste ${correctCount} de ${total}.`
}

export default function GameSession({ onComplete }) {
  const [rounds] = useState(buildRounds)
  const [roundIndex, setRoundIndex] = useState(0)
  const [order, setOrder] = useState(() => rounds[0].countries)
  const [checked, setChecked] = useState(false)
  const [scores, setScores] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [overId, setOverId] = useState(null)

  const round = rounds[roundIndex]
  const isLastRound = roundIndex === rounds.length - 1

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 130, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  // `onComplete` y `scores` se leen desde refs a proposito. Si estuvieran en
  // las dependencias del efecto de abajo, cualquier re-render del padre le
  // daria una identidad nueva a `onComplete`, el cleanup cortaria el timer y
  // la ronda dejaria de avanzar en silencio.
  const onCompleteRef = useRef(onComplete)
  const scoresRef = useRef(scores)
  useEffect(() => {
    onCompleteRef.current = onComplete
    scoresRef.current = scores
  })

  // Cuando se comprueba una ronda, avanza sola a la siguiente (o cierra la
  // sesion en la ultima) despues de un breve delay para mostrar el feedback.
  useEffect(() => {
    if (!checked) return undefined

    const timer = setTimeout(() => {
      if (isLastRound) {
        const finalScores = scoresRef.current
        // Mandamos tambien el tamaño de ronda y el puntaje por acierto para que
        // el resumen no tenga que reconstruirlos con constantes propias.
        onCompleteRef.current({
          rounds,
          scores: finalScores,
          total: finalScores.reduce((sum, points) => sum + points, 0),
          roundSize: ROUND_SIZE,
          pointsPerCorrect: POINTS_PER_CORRECT,
        })
        return
      }
      const nextIndex = roundIndex + 1
      setRoundIndex(nextIndex)
      setOrder(rounds[nextIndex].countries)
      setChecked(false)
    }, ADVANCE_DELAY_MS)

    return () => clearTimeout(timer)
  }, [checked, roundIndex, isLastRound, rounds])

  // Orden "proyectado": mientras arrastrás, dnd-kit corre las tarjetas
  // visualmente pero no toca el estado. Calculamos acá el orden que va a
  // quedar para que los números 1-4 se actualicen en vivo.
  const projected = useMemo(() => {
    if (!activeId || !overId || activeId === overId) return order
    const from = order.findIndex((country) => country.iso2 === activeId)
    const to = order.findIndex((country) => country.iso2 === overId)
    if (from === -1 || to === -1) return order
    return arrayMove(order, from, to)
  }, [order, activeId, overId])

  function resetDrag() {
    setActiveId(null)
    setOverId(null)
  }

  function handleDragEnd({ active, over }) {
    resetDrag()
    if (checked || !over || active.id === over.id) return
    setOrder((current) => {
      const from = current.findIndex((country) => country.iso2 === active.id)
      const to = current.findIndex((country) => country.iso2 === over.id)
      if (from === -1 || to === -1) return current
      return arrayMove(current, from, to)
    })
  }

  function handleCheck() {
    const solution = correctOrder(order, round.metric)
    const correctCount = order.filter((country, i) => country === solution[i]).length
    setScores((prev) => {
      const next = [...prev]
      next[roundIndex] = correctCount * POINTS_PER_CORRECT
      return next
    })
    resetDrag()
    setChecked(true)
  }

  const solution = correctOrder(order, round.metric)
  const correctCount = order.filter((country, i) => country === solution[i]).length
  const won = checked && correctCount === order.length
  const runningTotal = scores.reduce((sum, points) => sum + points, 0)

  const nameOf = (id) => order.find((country) => country.iso2 === id)?.name ?? ''
  const positionOf = (id, list) => list.findIndex((country) => country.iso2 === id) + 1

  const accessibility = {
    screenReaderInstructions: {
      draggable:
        'Presioná espacio o enter para levantar la fila. Usá las flechas arriba y abajo para cambiarla de lugar, espacio o enter para soltarla y escape para cancelar.',
    },
    announcements: {
      onDragStart: ({ active }) =>
        `Levantaste ${nameOf(active.id)}, en la posición ${positionOf(active.id, order)} de ${order.length}.`,
      onDragOver: ({ active, over }) =>
        over
          ? `${nameOf(active.id)} pasaría a la posición ${positionOf(over.id, order)} de ${order.length}.`
          : undefined,
      onDragEnd: ({ active, over }) =>
        over
          ? `Soltaste ${nameOf(active.id)} en la posición ${positionOf(over.id, order)} de ${order.length}.`
          : `Soltaste ${nameOf(active.id)}.`,
      onDragCancel: ({ active }) => `Cancelaste el movimiento de ${nameOf(active.id)}.`,
    },
  }

  return (
    <section className="game-board">
      <div className="session-progress">
        <span>
          Ronda {roundIndex + 1} de {rounds.length}
        </span>
        <span className="progress-dots" aria-hidden="true">
          {rounds.map((item, index) => (
            <i key={item.metric.id} className={dotState(index, roundIndex, checked)} />
          ))}
        </span>
        <span className="progress-points">
          <AnimatedNumber value={runningTotal} /> pts
        </span>
      </div>

      <p className="prompt" key={round.metric.id}>
        Ordená estos países de mayor a menor según su <strong>{round.metric.label}</strong>
      </p>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis]}
        accessibility={accessibility}
        onDragStart={({ active }) => {
          setActiveId(active.id)
          setOverId(active.id)
        }}
        onDragOver={({ over }) => setOverId(over?.id ?? null)}
        onDragEnd={handleDragEnd}
        onDragCancel={resetDrag}
      >
        <SortableContext
          items={order.map((country) => country.iso2)}
          strategy={verticalListSortingStrategy}
          disabled={checked}
        >
          <ol className={`country-list${activeId ? ' is-dragging' : ''}`}>
            {order.map((country, index) => (
              <CountryCard
                key={country.iso2}
                position={positionOf(country.iso2, projected)}
                country={country}
                metric={round.metric}
                status={checked ? (country === solution[index] ? 'correct' : 'incorrect') : undefined}
                revealedValue={checked ? country[round.metric.key] : undefined}
                revealIndex={index}
                locked={checked}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>

      {!checked && (
        <p className="drag-hint">Arrastrá las tarjetas · o Tab, espacio y las flechas</p>
      )}

      <div className="actions">
        {!checked ? (
          <button type="button" className="primary" onClick={handleCheck}>
            Comprobar
          </button>
        ) : (
          <>
            {/* role="status" para que el lector de pantalla anuncie el
                resultado: al comprobar desaparece el boton y las tarjetas
                dejan de ser enfocables, asi que sin esto no se entera. */}
            <div className="result-block" role="status">
              <p className={`result${won ? ' perfect' : ''}`}>
                {won && (
                  <span className="perfect-burst" aria-hidden="true">
                    {Array.from({ length: BURST_DOTS }, (_, i) => (
                      <i key={i} style={{ '--i': i }} />
                    ))}
                  </span>
                )}
                {roundMessage(correctCount, order.length)}
              </p>
              <p className="result-points">+{scores[roundIndex]} pts</p>
            </div>
            <div className="advance-bar" aria-hidden="true">
              <span style={{ animationDuration: `${ADVANCE_DELAY_MS}ms` }} />
            </div>
            <p className="advance-label">
              {isLastRound ? 'Calculando resultado final…' : 'Siguiente ronda…'}
            </p>
          </>
        )}
      </div>
    </section>
  )
}
