import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useProducts } from '../hooks/useProducts'

const CATEGORIES = [
  'Lácteos',
  'Panadería',
  'Almacén',
  'Bebidas',
  'Frescos',
  'Limpieza',
  'Otros'
]

export default function Publish() {
  const { user } = useAuth()
  const { addProduct, userLocation } = useProducts()

  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('')
  const [store, setStore] = useState(user?.storeName || '')
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setFeedback(null)
    setSubmitting(true)

    const priceNum = Number(price)
    if (!name.trim() || !priceNum || priceNum <= 0 || !category) {
      setFeedback({ type: 'error', message: 'Completá nombre, precio válido y categoría.' })
      setSubmitting(false)
      return
    }

    // Prioridad: coordenadas del formulario > ubicación guardada en el perfil de la tienda > ubicación actual
    let finalLat = lat ? Number(lat) : user?.lat ?? userLocation?.lat
    let finalLng = lng ? Number(lng) : user?.lng ?? userLocation?.lng

    if (finalLat == null || finalLng == null) {
      setFeedback({
        type: 'error',
        message: 'No hay ubicación disponible. Ingresá latitud y longitud manualmente.'
      })
      setSubmitting(false)
      return
    }

    addProduct({
      name: name.trim(),
      price: priceNum,
      category,
      store: store.trim() || user?.storeName || 'Mi tienda',
      storeId: user?.storeId || null,
      lat: finalLat,
      lng: finalLng,
      ownerEmail: user?.email || null
    })

    setFeedback({ type: 'success', message: '¡Producto publicado correctamente!' })
    setName('')
    setPrice('')
    setCategory('')
    setLat('')
    setLng('')
    setSubmitting(false)
  }

  return (
    <section>
      <header className="page-header">
        <h1 className="page-title">Publicar</h1>
        <p className="page-subtitle">Cargá una oferta con precio y ubicación</p>
      </header>
      <form className="publish-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="prod-name">Nombre del producto</label>
          <input
            id="prod-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Leche entera 1L"
            required
          />
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="prod-price">Precio (ARS)</label>
            <input
              id="prod-price"
              type="number"
              min="1"
              step="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="1500"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="prod-category">Categoría</label>
            <select
              id="prod-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              <option value="">Elegir…</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="prod-store">Nombre de la tienda</label>
          <input
            id="prod-store"
            type="text"
            value={store}
            onChange={(e) => setStore(e.target.value)}
            placeholder="Mi Supermercado"
            required
          />
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="prod-lat">Latitud (opcional)</label>
            <input
              id="prod-lat"
              type="number"
              step="any"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              placeholder={userLocation ? userLocation.lat.toFixed(5) : '-34.58'}
            />
          </div>
          <div className="field">
            <label htmlFor="prod-lng">Longitud (opcional)</label>
            <input
              id="prod-lng"
              type="number"
              step="any"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              placeholder={userLocation ? userLocation.lng.toFixed(5) : '-58.53'}
            />
          </div>
        </div>
        <p className="hint">
          {user?.lat != null && user?.lng != null
            ? `Si dejás lat/lng vacíos se usa la ubicación de tu perfil (${user.lat}, ${user.lng}).`
            : `Si dejás lat/lng vacíos se usa tu ubicación actual${
                userLocation ? ` (${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)})` : ''
              }.`}
        </p>

        <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
          {submitting ? 'Publicando…' : 'Publicar oferta'}
        </button>
      </form>

      {feedback && (
        <div className={`feedback ${feedback.type}`} role="status">
          {feedback.message}
        </div>
      )}
    </section>
  )
}
