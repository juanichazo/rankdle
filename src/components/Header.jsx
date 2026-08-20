const today = new Date()
const formattedDate = today.toLocaleDateString('es-AR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

export default function Header() {
  return (
    <header className="header">
      <p className="eyebrow">Juego diario de geografia</p>
      <h1 className="title">Rankdle</h1>
      <p className="date">{formattedDate}</p>
    </header>
  )
}
