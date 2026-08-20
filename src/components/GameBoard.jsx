import { useState } from 'react'
import { getRandomCountries } from '../data/countries'
import { getRandomMetric } from '../data/metrics'
import CountryCard from './CountryCard'

const ROUND_SIZE = 4

function newRound() {
  return {
    metric: getRandomMetric(),
    countries: getRandomCountries(ROUND_SIZE),
  }
}

function correctOrder(countries, metric) {
  const sorted = [...countries].sort((a, b) => b[metric.key] - a[metric.key])
  return metric.order === 'desc' ? sorted : sorted.reverse()
}

export default function GameBoard() {
  const [round, setRound] = useState(newRound)
  const [order, setOrder] = useState(round.countries)
  const [checked, setChecked] = useState(false)

  function move(index, direction) {
    if (checked) return
    const next = [...order]
    const target = index + direction
    ;[next[index], next[target]] = [next[target], next[index]]
    setOrder(next)
  }

  function handleCheck() {
    setChecked(true)
  }

  function handleRestart() {
    const next = newRound()
    setRound(next)
    setOrder(next.countries)
    setChecked(false)
  }

  const solution = correctOrder(order, round.metric)
  const correctCount = order.filter((c, i) => c === solution[i]).length
  const won = checked && correctCount === order.length

  return (
    <section className="game-board">
      <p className="prompt">
        Ordena estos paises de mayor a menor segun su <strong>{round.metric.label}</strong>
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
            isFirst={index === 0}
            isLast={index === order.length - 1}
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
              {won ? '¡Perfecto! Acertaste el orden completo.' : `Acertaste ${correctCount} de ${order.length}.`}
            </p>
            <button type="button" className="primary" onClick={handleRestart}>
              Jugar de nuevo
            </button>
          </>
        )}
      </div>
    </section>
  )
}
