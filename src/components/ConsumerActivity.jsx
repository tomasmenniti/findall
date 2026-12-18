import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useProducts } from '../hooks/useProducts'
import { useEngagement } from '../hooks/useEngagement'
import { productKey, storeIdOf } from '../lib/catalog'
import Price from './Price'
import ProductImage from './ProductImage'
import { HeartButton, RatingLine, StarPicker } from './Rating'

const dateFormatter = new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })

// Tiendas y productos conocidos (para mostrar nombre, foto y mejor precio de cada id guardado)
function useCatalog() {
  const { catalogProducts } = useProducts()
  return useMemo(() => {
    const stores = new Map()
    const prods = new Map()
    catalogProducts.forEach((p) => {
      const sid = storeIdOf(p)
      if (!stores.has(sid)) stores.set(sid, { id: sid, name: p.store, offers: 0 })
      stores.get(sid).offers += 1

      const key = productKey(p)
      const cur = prods.get(key)
      if (!cur) prods.set(key, { key, name: p.name, best: p, stores: 1 })
      else {
        cur.stores += 1
        if (p.price < cur.best.price) cur.best = p
      }
    })
    return { stores, prods }
  }, [catalogProducts])
}

// Conmutador de dos paneles (ej. Tiendas | Productos)
function Segmented({ options, value, onChange, label }) {
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={value === o.id}
          className={`segmented-btn${value === o.id ? ' active' : ''}`}
          onClick={() => onChange(o.id)}
        >
          {o.label} <span className="segmented-count">{o.count}</span>
        </button>
      ))}
    </div>
  )
}

function Empty({ icon, title, text }) {
  return (
    <div className="empty-state compact">
      <p className="empty-icon" aria-hidden="true">
        {icon}
      </p>
      <p>
        <strong>{title}</strong>
        <br />
        {text}
      </p>
      <Link to="/" className="btn btn-ghost btn-sm" style={{ marginTop: '0.75rem' }}>
        Explorar ofertas
      </Link>
    </div>
  )
}

function StoreAvatar() {
  return (
    <span className="activity-avatar" aria-hidden="true">
      🏪
    </span>
  )
}

function useSubTab(defaultSub) {
  const [params, setParams] = useSearchParams()
  const sub = params.get('sub') || defaultSub
  const setSub = (next) => {
    const p = new URLSearchParams(params)
    p.set('sub', next)
    setParams(p, { replace: true })
  }
  return [sub, setSub]
}

export function FavoritesTab() {
  const { favList } = useEngagement()
  const { stores, prods } = useCatalog()
  const [sub, setSub] = useSubTab('tiendas')

  const favStores = favList('store')
  const favProducts = favList('product')

  return (
    <div className="activity">
      <Segmented
        label="Favoritos"
        value={sub}
        onChange={setSub}
        options={[
          { id: 'tiendas', label: 'Tiendas favoritas', count: favStores.length },
          { id: 'productos', label: 'Productos favoritos', count: favProducts.length }
        ]}
      />

      {sub === 'tiendas' ? (
        favStores.length === 0 ? (
          <Empty icon="🏪" title="Todavía no tenés tiendas favoritas" text="Tocá el ♡ junto al nombre de una tienda." />
        ) : (
          <ul className="activity-list">
            {favStores.map((id) => {
              const s = stores.get(id)
              const name = s?.name || id
              return (
                <li key={id} className="activity-item">
                  <StoreAvatar />
                  <div className="activity-body">
                    <span className="activity-name">{name}</span>
                    <RatingLine type="store" id={id} label="la tienda" compact />
                    {s && (
                      <Link to={`/tienda/${id}?tab=productos`} className="activity-link">
                        Ver {s.offers} producto{s.offers !== 1 ? 's' : ''} →
                      </Link>
                    )}
                  </div>
                  <HeartButton type="store" id={id} name={name} />
                </li>
              )
            })}
          </ul>
        )
      ) : favProducts.length === 0 ? (
        <Empty icon="🛒" title="Todavía no tenés productos favoritos" text="Tocá el ♡ en cualquier producto del listado." />
      ) : (
        <ul className="activity-list">
          {favProducts.map((key) => {
            const pr = prods.get(key)
            const name = pr?.name || key
            return (
              <li key={key} className="activity-item">
                {pr ? (
                  <div className="activity-thumb">
                    <ProductImage product={pr.best} />
                  </div>
                ) : (
                  <span className="activity-avatar" aria-hidden="true">
                    🛒
                  </span>
                )}
                <div className="activity-body">
                  <span className="activity-name">{name}</span>
                  <RatingLine type="product" id={key} label="el producto" compact />
                  {pr && (
                    <span className="activity-sub">
                      Desde <Price value={pr.best.price} size="sm" /> · {pr.stores} tienda{pr.stores !== 1 ? 's' : ''}
                    </span>
                  )}
                  {pr && (
                    <Link to={`/?q=${encodeURIComponent(name)}`} className="activity-link">
                      Comparar precios →
                    </Link>
                  )}
                </div>
                <HeartButton type="product" id={key} name={name} />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function RatingsTab() {
  const { myRatings, rate, removeRating } = useEngagement()
  const { stores, prods } = useCatalog()
  const [sub, setSub] = useSubTab('tiendas')

  const ratedStores = myRatings('store')
  const ratedProducts = myRatings('product')

  const renderRow = (type, r, name, lead) => (
    <li key={r.id} className="activity-item">
      {lead}
      <div className="activity-body">
        <span className="activity-name">{name}</span>
        <StarPicker
          value={r.stars}
          label={`Tu calificación de ${name}`}
          onChange={(n) => rate(type, r.id, n)}
        />
        <span className="activity-sub">Calificado el {dateFormatter.format(new Date(r.at))}</span>
      </div>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeRating(type, r.id)}>
        Quitar
      </button>
    </li>
  )

  return (
    <div className="activity">
      <Segmented
        label="Calificaciones"
        value={sub}
        onChange={setSub}
        options={[
          { id: 'tiendas', label: 'Tiendas calificadas', count: ratedStores.length },
          { id: 'productos', label: 'Productos calificados', count: ratedProducts.length }
        ]}
      />

      {sub === 'tiendas' ? (
        ratedStores.length === 0 ? (
          <Empty icon="⭐" title="Todavía no calificaste tiendas" text="Tocá “Calificar” debajo del nombre de una tienda." />
        ) : (
          <ul className="activity-list">
            {ratedStores.map((r) => renderRow('store', r, stores.get(r.id)?.name || r.id, <StoreAvatar />))}
          </ul>
        )
      ) : ratedProducts.length === 0 ? (
        <Empty icon="⭐" title="Todavía no calificaste productos" text="Tocá “Calificar” debajo del precio de un producto." />
      ) : (
        <ul className="activity-list">
          {ratedProducts.map((r) => {
            const pr = prods.get(r.id)
            return renderRow(
              'product',
              r,
              pr?.name || r.id,
              pr ? (
                <div className="activity-thumb">
                  <ProductImage product={pr.best} />
                </div>
              ) : (
                <span className="activity-avatar" aria-hidden="true">
                  🛒
                </span>
              )
            )
          })}
        </ul>
      )}
    </div>
  )
}

// Contadores para las pestañas del perfil
export function useActivityCounts() {
  const { favList, myRatings } = useEngagement()
  return {
    favorites: favList('store').length + favList('product').length,
    ratings: myRatings('store').length + myRatings('product').length
  }
}
