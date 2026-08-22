export default function LandingPage({ onPlay }) {
  return (
    <section className="game-board landing">
      <p className="landing-blurb">
        Ordená países según distintas métricas: población, superficie, PBI, esperanza de
        vida y más.
      </p>
      <ol className="landing-rules">
        <li>Cada partida tiene 5 rondas, cada una con una métrica distinta.</li>
        <li>
          En cada ronda ves 4 países y los <strong>arrastrás</strong> para ordenarlos de
          mayor a menor.
        </li>
        <li>Sumás 25 puntos por cada país que quede en su posición correcta.</li>
        <li>Al terminar una ronda, la siguiente arranca sola.</li>
      </ol>
      <div className="actions">
        <button type="button" className="primary" onClick={onPlay}>
          Jugar
        </button>
        <p className="landing-hint">
          Sin mouse: Tab hasta una fila, espacio para levantarla y las flechas para moverla.
        </p>
      </div>
    </section>
  )
}
