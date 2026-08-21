import { useState } from 'react'
import Header from './components/Header'
import LandingPage from './components/LandingPage'
import GameSession from './components/GameSession'
import ResultsSummary from './components/ResultsSummary'
import './App.css'

const SCREEN = { LANDING: 'landing', PLAYING: 'playing', SUMMARY: 'summary' }

function App() {
  const [screen, setScreen] = useState(SCREEN.LANDING)
  const [results, setResults] = useState(null)

  function handleSessionComplete(sessionResults) {
    setResults(sessionResults)
    setScreen(SCREEN.SUMMARY)
  }

  return (
    <div className="app">
      <Header />
      <main>
        {screen === SCREEN.LANDING && <LandingPage onPlay={() => setScreen(SCREEN.PLAYING)} />}
        {screen === SCREEN.PLAYING && <GameSession onComplete={handleSessionComplete} />}
        {screen === SCREEN.SUMMARY && (
          <ResultsSummary results={results} onPlayAgain={() => setScreen(SCREEN.PLAYING)} />
        )}
      </main>
      <footer className="footer">
        <p>Hecho para practicar geografia, un pais a la vez.</p>
      </footer>
    </div>
  )
}

export default App
