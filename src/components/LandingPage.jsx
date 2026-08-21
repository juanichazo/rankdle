export default function LandingPage({ onPlay }) {
  return (
    <section className="game-board landing">
      <p className="landing-blurb">
        Ordená países según distintas métricas: población, superficie, PBI, esperanza de
        vida y más.
      </p>
      <ul className="landing-rules">
        <li>Cada partida tiene 5 rondas, cada una con una métrica distinta.</li>
        <li>En cada ronda ves 4 países y los reordenás de mayor a menor con las flechas.</li>
        <li>Sumás 25 puntos por cada país que quede en su posición correcta.</li>
        <li>Al terminar una ronda, la siguiente arranca sola.</li>
      </ul>
      <div className="actions">
        <button type="button" className="primary" onClick={onPlay}>
          Jugar
        </button>
      </div>
    </section>
  )
}
