import { useEffect, useState } from 'react'
import { getRandomCountriesForMetric } from '../data/countries'
import { getRandomMetrics } from '../data/metrics'
import CountryCard from './CountryCard'

const ROUNDS_PER_SESSION = 5
const ROUND_SIZE = 4
const POINTS_PER_CORRECT = 25
const ADVANCE_DELAY_MS = 2500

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

export default function GameSession({ onComplete }) {
  const [rounds] = useState(buildRounds)
  const [roundIndex, setRoundIndex] = useState(0)
  const [order, setOrder] = useState(() => rounds[0].countries)
  const [checked, setChecked] = useState(false)
  const [scores, setScores] = useState([])

  const round = rounds[roundIndex]
  const isLastRound = roundIndex === rounds.length - 1

  // Cuando se comprueba una ronda, avanza sola a la siguiente (o cierra la
  // sesion en la ultima) despues de un breve delay para mostrar el feedback.
  useEffect(() => {
    if (!checked) return undefined

    const timer = setTimeout(() => {
      if (isLastRound) {
        onComplete({ rounds, scores, total: scores.reduce((sum, points) => sum + points, 0) })
        return
      }
      const nextIndex = roundIndex + 1
      setRoundIndex(nextIndex)
      setOrder(rounds[nextIndex].countries)
      setChecked(false)
    }, ADVANCE_DELAY_MS)

    return () => clearTimeout(timer)
  }, [checked, roundIndex, isLastRound, onComplete, rounds, scores])

  function move(index, direction) {
    if (checked) return
    const next = [...order]
    const target = index + direction
    ;[next[index], next[target]] = [next[target], next[index]]
    setOrder(next)
  }

  function handleCheck() {
    const solution = correctOrder(order, round.metric)
    const correctCount = order.filter((country, i) => country === solution[i]).length
    setScores((prev) => {
      const next = [...prev]
      next[roundIndex] = correctCount * POINTS_PER_CORRECT
      return next
    })
    setChecked(true)
  }

  const solution = correctOrder(order, round.metric)
  const correctCount = order.filter((country, i) => country === solution[i]).length
  const won = checked && correctCount === order.length
  const runningTotal = scores.reduce((sum, points) => sum + points, 0)

  return (
    <section className="game-board">
      <div className="session-progress">
        <span>
          Ronda {roundIndex + 1} de {rounds.length}
        </span>
        <span>{runningTotal} pts</span>
      </div>

      <p className="prompt">
        Ordená estos países de mayor a menor según su <strong>{round.metric.label}</strong>
      </p>

      <ol className="country-list">
        {order.map((country, index) => (
          <CountryCard
            key={country.iso2}
            position={index + 1}
            country={country}
            metric={round.metric}
            status={checked ? (country === solution[index] ? 'correct' : 'incorrect') : undefined}
            revealedValue={checked ? country[round.metric.key] : undefined}
            onMoveUp={() => move(index, -1)}
            onMoveDown={() => move(index, 1)}
            isFirst={checked || index === 0}
            isLast={checked || index === order.length - 1}
          />
        ))}
      </ol>

      <div className="actions">
        {!checked ? (
          <button type="button" className="primary" onClick={handleCheck}>
            Comprobar
          </button>
        ) : (
          <>
            <p className="result">
              {won ? '¡Perfecto!' : `Acertaste ${correctCount} de ${order.length}.`}{' '}
              +{scores[roundIndex]} pts
            </p>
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
