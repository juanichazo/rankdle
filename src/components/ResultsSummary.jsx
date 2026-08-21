export default function ResultsSummary({ results, onPlayAgain }) {
  const { rounds, scores, total } = results
  const maxTotal = rounds.length * 100

  return (
    <section className="game-board summary">
      <h2 className="summary-title">Resultado final</h2>
      <p className="summary-total">
        {total}
        <span> / {maxTotal} pts</span>
      </p>

      <ol className="summary-list">
        {rounds.map((round, index) => (
          <li key={round.metric.id} className="summary-row">
            <span className="summary-round">Ronda {index + 1}</span>
            <span className="summary-metric">{round.metric.label}</span>
            <span className="summary-points">{scores[index] ?? 0} pts</span>
          </li>
        ))}
      </ol>

      <div className="actions">
        <button type="button" className="primary" onClick={onPlayAgain}>
          Jugar de nuevo
        </button>
      </div>
    </section>
  )
}
