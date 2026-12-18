import { useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useProducts } from '../hooks/useProducts'
import ProductCard from '../components/ProductCard'
import { formatPrice } from '../components/Price'
import { PROMO_DISCOUNTS, PROMO_PLANS, isPromoActive, withPromo } from '../lib/promo'

const dateFormatter = new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })

// Publicidad: la tienda paga para que el producto aparezca en el panel de promociones de Inicio
function PromoEditor({ product, onStart, onStop }) {
  const [open, setOpen] = useState(false)
  const [pct, setPct] = useState(15)
  const [days, setDays] = useState(7)
  const active = isPromoActive(product)
  const plan = PROMO_PLANS.find((p) => p.days === days)
  const basePrice = product.listPrice ?? product.price

  if (active) {
    return (
      <div className="promo-editor active">
        <span>
          📣 Promoción activa: <strong>-{product.promo.discountPct}%</strong>
          {product.promo.until && <> · hasta {dateFormatter.format(new Date(product.promo.until))}</>}
          {product.promo.sponsored && <> · <em>ejemplo</em></>}
        </span>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onStop(product.id)}>
          Detener
        </button>
      </div>
    )
  }

  if (!open) {
    return (
      <div className="promo-editor">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
          📣 Promocionar
        </button>
        <span className="hint">Aparecé en el panel de promociones de Inicio.</span>
      </div>
    )
  }

  return (
    <div className="promo-editor open">
      <div className="field-row">
        <div className="field">
          <label htmlFor={`pct-${product.id}`}>Descuento</label>
          <select id={`pct-${product.id}`} value={pct} onChange={(e) => setPct(Number(e.target.value))}>
            {PROMO_DISCOUNTS.map((d) => (
              <option key={d} value={d}>
                {d}% OFF
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor={`days-${product.id}`}>Duración</label>
          <select id={`days-${product.id}`} value={days} onChange={(e) => setDays(Number(e.target.value))}>
            {PROMO_PLANS.map((p) => (
              <option key={p.days} value={p.days}>
                {p.days} días · {formatPrice(p.cost)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p className="promo-summary">
        Precio promocional: <strong>{formatPrice(Math.round(basePrice * (1 - pct / 100)))}</strong>{' '}
        <span className="price-old">{formatPrice(basePrice)}</span>
      </p>
      <div className="promo-editor-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
          Cancelar
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            onStart(product.id, { discountPct: pct, days, cost: plan.cost })
            setOpen(false)
          }}
        >
          Pagar {formatPrice(plan.cost)} y activar
        </button>
      </div>
      <p className="hint">Pago simulado (demo): no se realiza ningún cobro real.</p>
    </div>
  )
}

export default function MyProducts() {
  const { user } = useAuth()
  const { products, removeProduct, userLocation, startPromotion, stopPromotion } = useProducts()

  const mine = useMemo(() => {
    const owned = products.filter((p) => p.ownerEmail === user?.email)
    return owned.map((p) => {
      let distance = null
      if (userLocation && p.lat != null && p.lng != null) {
        const R = 6371
        const dLat = ((p.lat - userLocation.lat) * Math.PI) / 180
        const dLon = ((p.lng - userLocation.lng) * Math.PI) / 180
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos((userLocation.lat * Math.PI) / 180) *
            Math.cos((p.lat * Math.PI) / 180) *
            Math.sin(dLon / 2) ** 2
        distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
      }
      return { ...withPromo(p), distance }
    })
  }, [products, user, userLocation])

  return (
    <section>
      <header className="page-header">
        <h1 className="page-title">Mis publicaciones</h1>
        <p className="page-subtitle">Ofertas que publicaste vos</p>
      </header>

      {mine.length === 0 ? (
        <div className="empty-state">
          <p style={{ fontSize: '2rem' }}>📦</p>
          <p>
            Todavía no publicaste nada.
            <br />
            Andá a <strong>Publicar</strong> para agregar tu primera oferta.
          </p>
        </div>
      ) : (
        <>
          <p className="results-count">
            {mine.length} producto{mine.length !== 1 ? 's' : ''} publicado
            {mine.length !== 1 ? 's' : ''}
          </p>
          <div className="results">
            {mine.map((p) => (
              <div key={p.id} className="owned-item">
                <ProductCard product={p} onDelete={removeProduct} />
                <PromoEditor product={p} onStart={startPromotion} onStop={stopPromotion} />
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
