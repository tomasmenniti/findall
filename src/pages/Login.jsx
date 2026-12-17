import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Login() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) return null
  if (user) return <Navigate to="/" replace />

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const result = login(email, password)
    setSubmitting(false)
    if (result.ok) {
      navigate('/')
    } else {
      setError(result.error)
    }
  }

  const fillMock = (mockEmail, mockPass) => {
    setEmail(mockEmail)
    setPassword(mockPass)
    setError('')
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="logo">
          <span className="logo-icon" aria-hidden="true">
            📍
          </span>
          <h1>CercaPrecio</h1>
        </div>
        <p className="tagline">Encontrá los mejores precios cerca de vos</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              autoComplete="username"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          {error && <p className="error-msg">{error}</p>}

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>

        <div className="mock-accounts">
          <p className="mock-title">Cuentas de prueba (clic para completar)</p>
          <div className="mock-btns">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => fillMock('consumidor@cercaprecio.com', '123456')}
            >
              👤 Consumidor
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => fillMock('tienda@cercaprecio.com', '123456')}
            >
              🏪 Tienda
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
