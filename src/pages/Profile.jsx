import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useProducts } from '../hooks/useProducts'
import { FavoritesTab, RatingsTab, useActivityCounts } from '../components/ConsumerActivity'

const AVATARS = {
  consumer: ['👤', '🧑', '👩', '👨', '🧓', '🧑‍🍳', '🛒', '🌟'],
  store: ['🏪', '🛒', '🥖', '🥩', '🧺', '🍎', '🧀', '⭐']
}

const RADIUS_OPTIONS = [2, 5, 10, 15]

const ROLE_LABEL = { consumer: 'Consumidor', store: 'Tienda' }

const PHONE_RE = /^[\d\s()+\-]{6,20}$/

function toForm(user) {
  return {
    name: user.name || '',
    storeName: user.storeName || '',
    avatar: user.avatar || (user.role === 'store' ? '🏪' : '👤'),
    description: user.description || '',
    phone: user.phone || '',
    website: user.website || '',
    address: user.address || '',
    city: user.city || '',
    hours: user.hours || '',
    radiusKm: user.radiusKm ?? 5,
    lat: user.lat != null ? String(user.lat) : '',
    lng: user.lng != null ? String(user.lng) : ''
  }
}

function validate(role, form) {
  const errors = {}
  if (role === 'consumer' && form.name.trim().length < 2) {
    errors.name = 'Ingresá tu nombre (mínimo 2 letras).'
  }
  if (role === 'store' && form.storeName.trim().length < 2) {
    errors.storeName = 'Ingresá el nombre de la tienda.'
  }
  if (form.phone.trim() && !PHONE_RE.test(form.phone.trim())) {
    errors.phone = 'Ingresá un teléfono válido (solo números, espacios, + - ( )).'
  }
  if (role === 'store') {
    const hasLat = form.lat.trim() !== ''
    const hasLng = form.lng.trim() !== ''
    if (hasLat !== hasLng) {
      errors.lat = 'Completá latitud y longitud, o dejá ambas vacías.'
    } else if (hasLat && hasLng) {
      const lat = Number(form.lat)
      const lng = Number(form.lng)
      if (!Number.isFinite(lat) || lat < -90 || lat > 90) errors.lat = 'Latitud inválida (entre -90 y 90).'
      if (!Number.isFinite(lng) || lng < -180 || lng > 180) errors.lng = 'Longitud inválida (entre -180 y 180).'
    }
  }
  return errors
}

function Row({ label, value }) {
  return (
    <div className="profile-row">
      <dt>{label}</dt>
      <dd className={value ? '' : 'is-empty'}>{value || 'No cargado'}</dd>
    </div>
  )
}

function Field({ id, label, error, hint, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p className="error-msg" role="alert">
          {error}
        </p>
      )}
      {hint && !error && <p className="hint">{hint}</p>}
    </div>
  )
}

export default function Profile() {
  const { user, updateProfile } = useAuth()
  const { products, renameStoreForOwner, userLocation, requestLocation } = useProducts()

  const isStore = user.role === 'store'
  const counts = useActivityCounts()
  const [params, setParams] = useSearchParams()
  // Los consumidores tienen 3 pestañas: Perfil · Favoritos · Calificaciones
  const requestedTab = params.get('tab')
  const tab = !isStore && ['favoritos', 'calificaciones'].includes(requestedTab) ? requestedTab : 'perfil'
  const goTab = (next) => setParams(next === 'perfil' ? {} : { tab: next })
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(() => toForm(user))
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)

  const publishedCount = useMemo(
    () => products.filter((p) => p.ownerEmail === user.email).length,
    [products, user.email]
  )

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const startEdit = () => {
    setForm(toForm(user))
    setErrors({})
    setSaved(false)
    setEditing(true)
  }

  const cancelEdit = () => {
    setEditing(false)
    setErrors({})
  }

  const useCurrentLocation = () => {
    if (userLocation) {
      setForm((f) => ({
        ...f,
        lat: userLocation.lat.toFixed(5),
        lng: userLocation.lng.toFixed(5)
      }))
    } else {
      requestLocation()
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const found = validate(user.role, form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const patch = isStore
      ? {
          storeName: form.storeName.trim(),
          avatar: form.avatar,
          description: form.description.trim(),
          phone: form.phone.trim(),
          website: form.website.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          hours: form.hours.trim(),
          lat: form.lat.trim() === '' ? null : Number(form.lat),
          lng: form.lng.trim() === '' ? null : Number(form.lng)
        }
      : {
          name: form.name.trim(),
          avatar: form.avatar,
          phone: form.phone.trim(),
          city: form.city.trim(),
          radiusKm: Number(form.radiusKm)
        }

    const previousStoreName = user.storeName
    const result = updateProfile(patch)
    if (!result.ok) {
      setErrors({ form: result.error })
      return
    }
    if (isStore && patch.storeName !== previousStoreName) {
      renameStoreForOwner(user.email, patch.storeName)
    }
    setEditing(false)
    setSaved(true)
  }

  const displayName = isStore ? user.storeName : user.name
  const location = isStore && user.lat != null && user.lng != null ? `${user.lat}, ${user.lng}` : ''

  return (
    <section>
      <header className="page-header profile-page-header">
        <div>
          <h1 className="page-title">Mi perfil</h1>
          <p className="page-subtitle">
            {isStore
              ? 'Datos públicos de tu tienda'
              : 'Tus datos, favoritos y calificaciones'}
          </p>
        </div>
        {!editing && tab === 'perfil' && (
          <button type="button" className="btn btn-primary btn-sm" onClick={startEdit}>
            ✏️ Editar perfil
          </button>
        )}
      </header>

      {saved && !editing && (
        <div className="feedback success" role="status">
          Perfil actualizado correctamente.
        </div>
      )}

      {/* Cabecera del perfil */}
      <div className="profile-card profile-hero">
        <span className="profile-avatar" aria-hidden="true">
          {user.avatar || (isStore ? '🏪' : '👤')}
        </span>
        <div className="profile-hero-info">
          <h2 className="profile-name">{displayName}</h2>
          <p className="profile-email">{user.email}</p>
          <span className={`badge profile-role profile-role-${user.role}`}>{ROLE_LABEL[user.role]}</span>
        </div>
      </div>

      {!isStore && (
        <nav className="profile-tabs" role="tablist" aria-label="Secciones del perfil">
          {[
            { id: 'perfil', label: 'Perfil' },
            { id: 'favoritos', label: 'Favoritos', count: counts.favorites },
            { id: 'calificaciones', label: 'Calificaciones', count: counts.ratings }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`profile-tab${tab === t.id ? ' active' : ''}`}
              onClick={() => goTab(t.id)}
            >
              {t.label}
              {t.count > 0 && <span className="profile-tab-count">{t.count}</span>}
            </button>
          ))}
        </nav>
      )}

      {isStore && !editing && (
        <div className="profile-stats">
          <div className="profile-stat">
            <span className="profile-stat-value">{publishedCount}</span>
            <span className="profile-stat-label">
              publicacion{publishedCount !== 1 ? 'es' : ''} activa{publishedCount !== 1 ? 's' : ''}
            </span>
          </div>
          <Link to="/mis-publicaciones" className="btn btn-ghost btn-sm">
            Ver mis publicaciones
          </Link>
        </div>
      )}

      {tab === 'favoritos' ? (
        <FavoritesTab />
      ) : tab === 'calificaciones' ? (
        <RatingsTab />
      ) : !editing ? (
        <>
          {isStore ? (
            <>
              <div className="profile-card">
                <h3 className="profile-section-title">Sobre la tienda</h3>
                <dl className="profile-list">
                  <Row label="Nombre" value={user.storeName} />
                  <Row label="Descripción" value={user.description} />
                </dl>
              </div>
              <div className="profile-card">
                <h3 className="profile-section-title">Contacto</h3>
                <dl className="profile-list">
                  <Row label="Teléfono" value={user.phone} />
                  <Row label="Web / Instagram" value={user.website} />
                </dl>
              </div>
              <div className="profile-card">
                <h3 className="profile-section-title">Ubicación y horarios</h3>
                <dl className="profile-list">
                  <Row label="Dirección" value={user.address} />
                  <Row label="Ciudad / zona" value={user.city} />
                  <Row label="Horarios" value={user.hours} />
                  <Row label="Coordenadas" value={location} />
                </dl>
              </div>
            </>
          ) : (
            <>
              <div className="profile-card">
                <h3 className="profile-section-title">Datos personales</h3>
                <dl className="profile-list">
                  <Row label="Nombre" value={user.name} />
                  <Row label="Teléfono" value={user.phone} />
                  <Row label="Ciudad / barrio" value={user.city} />
                </dl>
              </div>
              <div className="profile-card">
                <h3 className="profile-section-title">Preferencias de búsqueda</h3>
                <dl className="profile-list">
                  <Row label="Radio de búsqueda" value={`${user.radiusKm ?? 5} km`} />
                </dl>
                <p className="hint">Se usa como distancia inicial en Inicio.</p>
              </div>
            </>
          )}
        </>
      ) : (
        <form className="profile-form" onSubmit={handleSubmit} noValidate>
          <div className="profile-card">
            <h3 className="profile-section-title">Avatar</h3>
            <div className="avatar-picker" role="radiogroup" aria-label="Elegir avatar">
              {AVATARS[user.role].map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  role="radio"
                  aria-checked={form.avatar === emoji}
                  className={`avatar-option${form.avatar === emoji ? ' selected' : ''}`}
                  onClick={() => setForm((f) => ({ ...f, avatar: emoji }))}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {isStore ? (
            <>
              <div className="profile-card">
                <h3 className="profile-section-title">Sobre la tienda</h3>
                <Field id="pf-storeName" label="Nombre de la tienda" error={errors.storeName}>
                  <input id="pf-storeName" type="text" value={form.storeName} onChange={set('storeName')} />
                </Field>
                <Field
                  id="pf-description"
                  label="Descripción"
                  hint="Contale a tus clientes qué vendés y qué te distingue."
                >
                  <textarea
                    id="pf-description"
                    rows={3}
                    maxLength={240}
                    value={form.description}
                    onChange={set('description')}
                  />
                </Field>
              </div>

              <div className="profile-card">
                <h3 className="profile-section-title">Contacto</h3>
                <div className="field-row">
                  <Field id="pf-phone" label="Teléfono" error={errors.phone}>
                    <input
                      id="pf-phone"
                      type="tel"
                      value={form.phone}
                      onChange={set('phone')}
                      placeholder="11 5555-5555"
                    />
                  </Field>
                  <Field id="pf-website" label="Web / Instagram">
                    <input
                      id="pf-website"
                      type="text"
                      value={form.website}
                      onChange={set('website')}
                      placeholder="@mitienda"
                    />
                  </Field>
                </div>
              </div>

              <div className="profile-card">
                <h3 className="profile-section-title">Ubicación y horarios</h3>
                <Field id="pf-address" label="Dirección">
                  <input
                    id="pf-address"
                    type="text"
                    value={form.address}
                    onChange={set('address')}
                    placeholder="Calle y número"
                  />
                </Field>
                <Field id="pf-city" label="Ciudad / zona">
                  <input id="pf-city" type="text" value={form.city} onChange={set('city')} />
                </Field>
                <Field id="pf-hours" label="Horarios de atención">
                  <input
                    id="pf-hours"
                    type="text"
                    value={form.hours}
                    onChange={set('hours')}
                    placeholder="Lun a Sáb 8:00 – 21:00"
                  />
                </Field>
                <div className="field-row">
                  <Field id="pf-lat" label="Latitud (opcional)" error={errors.lat}>
                    <input id="pf-lat" type="number" step="any" value={form.lat} onChange={set('lat')} />
                  </Field>
                  <Field id="pf-lng" label="Longitud (opcional)" error={errors.lng}>
                    <input id="pf-lng" type="number" step="any" value={form.lng} onChange={set('lng')} />
                  </Field>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={useCurrentLocation}>
                  📍 Usar mi ubicación actual
                </button>
                <p className="hint">
                  Si cargás las coordenadas, se usan por defecto al publicar ofertas.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="profile-card">
                <h3 className="profile-section-title">Datos personales</h3>
                <Field id="pf-name" label="Nombre" error={errors.name}>
                  <input id="pf-name" type="text" value={form.name} onChange={set('name')} />
                </Field>
                <div className="field-row">
                  <Field id="pf-phone" label="Teléfono (opcional)" error={errors.phone}>
                    <input
                      id="pf-phone"
                      type="tel"
                      value={form.phone}
                      onChange={set('phone')}
                      placeholder="11 5555-5555"
                    />
                  </Field>
                  <Field id="pf-city" label="Ciudad / barrio">
                    <input id="pf-city" type="text" value={form.city} onChange={set('city')} />
                  </Field>
                </div>
              </div>

              <div className="profile-card">
                <h3 className="profile-section-title">Preferencias de búsqueda</h3>
                <Field
                  id="pf-radius"
                  label="Radio de búsqueda"
                  hint="Distancia máxima inicial para ver ofertas en Inicio."
                >
                  <select id="pf-radius" value={form.radiusKm} onChange={set('radiusKm')}>
                    {RADIUS_OPTIONS.map((km) => (
                      <option key={km} value={km}>
                        {km} km
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </>
          )}

          {errors.form && (
            <p className="error-msg" role="alert">
              {errors.form}
            </p>
          )}

          <div className="profile-actions">
            <button type="button" className="btn btn-ghost" onClick={cancelEdit}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              Guardar cambios
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
