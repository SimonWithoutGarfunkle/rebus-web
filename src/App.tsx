import { useEffect, useState } from 'react'
import { usingMock } from './api'
import { useAuth } from './auth/AuthContext'
import { Dashboard } from './components/Dashboard'
import { Marquee, NeonTitle, SparkleTrail, VisitorCounter } from './components/Kitsch'
import { LoginPanel } from './components/LoginPanel'

const CALM_KEY = 'rebus-web.calm'

export default function App() {
  const { state, logout } = useAuth()
  // Some people need the blinking to stop. Respect them: the user's explicit
  // choice wins, otherwise the system's reduced-motion setting decides.
  const [calm, setCalm] = useState(() => {
    const stored = localStorage.getItem(CALM_KEY)
    if (stored !== null) return stored === 'true'
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    document.documentElement.classList.toggle('calm', calm)
  }, [calm])

  function toggleCalm() {
    // Only a click is stored, so the system setting keeps applying until then.
    localStorage.setItem(CALM_KEY, String(!calm))
    setCalm(!calm)
  }

  return (
    <>
      <div className="synthwave-bg" aria-hidden>
        <div className="sun" />
        <div className="grid" />
      </div>
      <SparkleTrail enabled={!calm} />

      <Marquee>
        ★彡 BIENVENUE SUR RÉBUS 彡★ LE GÉNÉRATEUR DE RÉBUS LE PLUS FLUO DU WEB ★ 100% NÉON ★ 0% MOT DE PASSE ★ MEILLEUR SITE 1999 ★
      </Marquee>

      <header className="header">
        <NeonTitle text="RÉBUS" />
        <p className="subtitle">~ ta phrase en images, version boule à facettes ~</p>
        <div className="header-bar">
          {state.status === 'authenticated' && (
            <>
              <span className="user-chip">
                👾 <strong>{state.user.username}</strong>
              </span>
              <button className="chrome-button small alt" onClick={() => void logout()}>
                🚪 Déconnexion
              </button>
            </>
          )}
          <button className="chrome-button small calm-toggle" onClick={toggleCalm}>
            {calm ? '💡 Rallumer les néons' : '😵 Calmer les néons'}
          </button>
        </div>
        {usingMock && (
          <p className="construction">
            🚧 <span className="blink">MODE MOCK</span> : le back est en construction, les données
            restent dans ton navigateur 🚧
          </p>
        )}
      </header>

      <main>
        {state.status === 'loading' && <p className="hint blink center">Connexion au mainframe...</p>}
        {state.status === 'anonymous' && <LoginPanel />}
        {state.status === 'authenticated' && <Dashboard key={state.token} token={state.token} />}
      </main>

      <footer className="footer">
        <VisitorCounter />
        <p>
          Site optimisé pour Netscape Navigator 4 en 800×600 · <span className="blink">♥</span> Fait
          main avec des néons
        </p>
      </footer>
    </>
  )
}
