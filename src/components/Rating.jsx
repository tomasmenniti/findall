import { useEffect, useRef, useState } from 'react'
import { useEngagement } from '../hooks/useEngagement'

const countFormatter = new Intl.NumberFormat('es-AR')

export const formatAvg = (n) => n.toFixed(1).replace('.', ',')

// Estrellas con relleno parcial (ej. 4,6 de 5)
export function Stars({ value = 0 }) {
  return (
    <span className="stars" style={{ '--pct': `${(value / 5) * 100}%` }} aria-hidden="true">
      ★★★★★
    </span>
  )
}

// Selector de 1 a 5 estrellas
export function StarPicker({ value = 0, onChange, label }) {
  const [hover, setHover] = useState(0)
  const shown = hover || value
  return (
    <div className="star-picker" role="radiogroup" aria-label={label} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} estrella${n > 1 ? 's' : ''}`}
          className={`star-btn${n <= shown ? ' on' : ''}`}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </div>
  )
}

// Promedio + cantidad; los consumidores pueden además calificar desde acá
export function RatingLine({ type, id, label, compact = false }) {
  const { getSummary, getMyRating, rate, removeRating, canInteract } = useEngagement()
  const [open, setOpen] = useState(false)
  const summary = getSummary(type, id)
  const mine = getMyRating(type, id)

  return (
    <div className={`rating-line${compact ? ' compact' : ''}`}>
      {summary.count > 0 ? (
        <span
          className="rating-summary"
          title={`${formatAvg(summary.avg)} de 5 · ${countFormatter.format(summary.count)} calificaciones`}
        >
          <Stars value={summary.avg} />
          <strong className="rating-avg">{formatAvg(summary.avg)}</strong>
          <span className="rating-count">({countFormatter.format(summary.count)})</span>
        </span>
      ) : (
        <span className="rating-count">Sin calificaciones</span>
      )}

      {canInteract && (
        <button
          type="button"
          className="rate-link"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {mine ? `Tu nota: ${mine.stars}★` : 'Calificar'}
        </button>
      )}

      {open && canInteract && (
        <div className="rate-popover">
          <span className="rate-popover-label">Calificá {label}</span>
          <StarPicker
            value={mine?.stars || 0}
            label={`Calificación de ${label}`}
            onChange={(n) => {
              rate(type, id, n)
              setOpen(false)
            }}
          />
          {mine && (
            <button
              type="button"
              className="rate-link"
              onClick={() => {
                removeRating(type, id)
                setOpen(false)
              }}
            >
              Quitar
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// Calificación compacta: una estrella + promedio (+ total). Para consumidores es un botón que abre el selector.
export function RatingChip({ type, id, label, showCount = true, align = 'right', direction = 'down' }) {
  const { getSummary, getMyRating, rate, removeRating, canInteract } = useEngagement()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const summary = getSummary(type, id)
  const mine = getMyRating(type, id)

  // Cerrar al tocar fuera o con Escape
  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('touchstart', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('touchstart', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const content =
    summary.count > 0 ? (
      <>
        <span className="rc-star" aria-hidden="true">
          ★
        </span>
        <strong>{formatAvg(summary.avg)}</strong>
        {showCount && <span className="rc-count">({countFormatter.format(summary.count)})</span>}
      </>
    ) : (
      <>
        <span className="rc-star empty" aria-hidden="true">
          ★
        </span>
        <span className="rc-count">{canInteract ? 'Calificar' : 'Sin notas'}</span>
      </>
    )

  const aria =
    summary.count > 0
      ? `${formatAvg(summary.avg)} de 5, ${countFormatter.format(summary.count)} calificaciones`
      : 'Sin calificaciones'

  return (
    <span className="rating-chip" ref={ref}>
      {canInteract ? (
        <button
          type="button"
          className="rating-chip-btn"
          aria-expanded={open}
          aria-label={`${aria}. Tocá para calificar ${label}`}
          title={mine ? `Tu nota: ${mine.stars}★` : 'Tocá para calificar'}
          onClick={() => setOpen((o) => !o)}
        >
          {content}
        </button>
      ) : (
        <span className="rating-chip-btn static" aria-label={aria}>
          {content}
        </span>
      )}

      {open && canInteract && (
        <div className={`rate-popover floating ${align} ${direction}`}>
          <span className="rate-popover-label">Calificá {label}</span>
          <StarPicker
            value={mine?.stars || 0}
            label={`Calificación de ${label}`}
            onChange={(n) => {
              rate(type, id, n)
              setOpen(false)
            }}
          />
          {mine && (
            <button
              type="button"
              className="rate-link"
              onClick={() => {
                removeRating(type, id)
                setOpen(false)
              }}
            >
              Quitar mi nota
            </button>
          )}
        </div>
      )}
    </span>
  )
}

// Corazón de favoritos (solo visible para consumidores)
export function HeartButton({ type, id, name, small = false }) {
  const { canInteract, isFavorite, toggleFavorite } = useEngagement()
  if (!canInteract) return null
  const active = isFavorite(type, id)
  const what = type === 'store' ? 'la tienda' : 'el producto'
  return (
    <button
      type="button"
      className={`heart-btn${active ? ' active' : ''}${small ? ' small' : ''}`}
      aria-pressed={active}
      aria-label={`${active ? 'Quitar de favoritos' : 'Agregar a favoritos'} ${what} ${name || ''}`.trim()}
      title={active ? 'Quitar de favoritos' : 'Agregar a favoritos'}
      onClick={() => toggleFavorite(type, id)}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3 5 6.5 5c2 0 3.5 1.1 5.5 3.3C14 6.1 15.5 5 17.5 5 21 5 22.800 8.600 21.500 11.800 19.500 16.400 12 21 12 21z"
          fill={active ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}
