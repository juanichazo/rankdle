import Header from './components/Header'
import GameBoard from './components/GameBoard'
import './App.css'

function App() {
  return (
    <div className="app">
      <Header />
      <main>
        <GameBoard />
      </main>
      <footer className="footer">
        <p>Hecho para practicar geografia, un pais a la vez.</p>
      </footer>
    </div>
  )
}

export default App
