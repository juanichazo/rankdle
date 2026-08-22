import AnimatedNumber from './AnimatedNumber'

// Rangos por proporción del puntaje máximo: 100% / 75% / 50% / 25% / resto.
// Con 5 rondas eso equivale a 500 / 375-475 / 250-350 / 125-225 / 0-100.
const RANKS = [
  { min: 1, label: 'Atlas viviente', note: 'Cinco de cinco. Impecable.' },
  { min: 0.75, label: 'Nivel experto', note: 'Casi no se te escapa nada.' },
  { min: 0.5, label: 'Buen ojo', note: 'Vas por buen camino.' },
  { min: 0.25, label: 'En camino', note: 'Hay base, falta rodaje.' },
  { min: 0, label: 'Primeros pasos', note: 'El mundo es grande. Dale otra vuelta.' },
]

function rankFor(total, maxTotal) {
  const ratio = maxTotal > 0 ? total / maxTotal : 0
  return RANKS.find((rank) => ratio >= rank.min) ?? RANKS[RANKS.length - 1]
}

export default function ResultsSummary({ results, onPlayAgain }) {
  // `roundSize` y `pointsPerCorrect` vienen de la sesion: son la unica fuente
  // de verdad, asi no se desincronizan con las constantes de GameSession.
  const { rounds, scores, total, roundSize, pointsPerCorrect } = results
  const maxTotal = rounds.length * roundSize * pointsPerCorrect
  const rank = rankFor(total, maxTotal)
  const fillPct = maxTotal > 0 ? Math.round((total / maxTotal) * 100) : 0

  return (
    <section className="game-board summary">
      <p className="summary-eyebrow">Resultado final</p>

      <p className="summary-total">
        <AnimatedNumber value={total} from={0} duration={1100} />
        <span className="summary-outof">/ {maxTotal}</span>
      </p>

      <div className="summary-meter" aria-hidden="true">
        <span style={{ width: `${fillPct}%` }} />
      </div>

      <h2 className="summary-rank">{rank.label}</h2>
      <p className="summary-note">{rank.note}</p>

      <ol className="summary-list">
        {rounds.map((round, index) => {
          const points = scores[index] ?? 0
          const hits = points / pointsPerCorrect
          return (
            <li
              key={round.metric.id}
              className="summary-row"
              style={{ '--reveal-delay': `${index * 80}ms` }}
            >
              <span className="summary-round">{index + 1}</span>
              <span className="summary-metric">{round.metric.label}</span>
              <span
                className="summary-hits"
                role="img"
                aria-label={`${hits} de ${roundSize} correctos`}
              >
                {Array.from({ length: roundSize }, (_, dot) => (
                  <i key={dot} className={dot < hits ? 'is-hit' : ''} />
                ))}
              </span>
              <span className="summary-points">{points}</span>
            </li>
          )
        })}
      </ol>

      <div className="actions">
        <button type="button" className="primary" onClick={onPlayAgain}>
          Jugar de nuevo
        </button>
      </div>
    </section>
  )
}
