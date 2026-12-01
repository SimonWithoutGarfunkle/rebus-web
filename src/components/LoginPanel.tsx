import { useState, type FormEvent } from 'react'
import { errorMessage } from '../api/errors'
import { useAuth } from '../auth/AuthContext'

type Mode = 'login' | 'register'

export function LoginPanel() {
  const { login, register } = useAuth()
  const [mode, setMode] = useState<Mode>('login')
  const [username, setUsername] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setPending(true)
    setError(null)
    let created = false
    try {
      if (mode === 'register') {
        await register(username)
        created = true
        // If logging in fails now, retrying must not sign up again (409).
        setMode('login')
      }
      await login(username)
    } catch (caught) {
      setError(
        created
          ? `Compte créé ! Mais la connexion a échoué : ${errorMessage(caught)}`
          : errorMessage(caught),
      )
      setPending(false)
    }
  }

  return (
    <section className="panel login">
      <div className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={mode === 'login'}
          className={mode === 'login' ? 'tab active' : 'tab'}
          onClick={() => setMode('login')}
        >
          Connexion
        </button>
        <button
          role="tab"
          aria-selected={mode === 'register'}
          className={mode === 'register' ? 'tab active' : 'tab'}
          onClick={() => setMode('register')}
        >
          Inscription <span className="badge blink">NEW!</span>
        </button>
      </div>

      <form onSubmit={submit}>
        <label htmlFor="username" className="label">
          {mode === 'login' ? '★ Ton pseudo ★' : '★ Choisis ton pseudo ★'}
        </label>
        <input
          id="username"
          className="neon-input"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="xX_simon_Xx"
          autoComplete="username"
          autoFocus
          required
        />
        <p className="hint">
          3 à 32 caractères : lettres sans accent, chiffres, « _ », « . », « - ». Pas de mot de
          passe. C'est la fête.
        </p>
        <button className="chrome-button" disabled={pending || !username.trim()}>
          {pending ? '⏳ ...' : mode === 'login' ? '⚡ ENTRER ⚡' : '✨ CRÉER MON COMPTE ✨'}
        </button>
        {error && <p className="error">⚠ {error}</p>}
      </form>
    </section>
  )
}
