// Busca la foto frontal de un producto en Open Food Facts a partir de su código de barras.
// Cachea el resultado en localStorage para no repetir pedidos.

const CACHE_KEY = 'cercaprecio_off_images'
const inflight = new Map()

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
  } catch {
    return {}
  }
}

export function getCachedOffImage(barcode) {
  return readCache()[barcode] || null
}

export function fetchOffImage(barcode) {
  if (!barcode) return Promise.resolve(null)

  const cached = getCachedOffImage(barcode)
  if (cached) return Promise.resolve(cached)
  if (inflight.has(barcode)) return inflight.get(barcode)

  const request = fetch(
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(
      barcode
    )}.json?fields=image_front_url,image_front_small_url`
  )
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      const url = data?.product?.image_front_url || data?.product?.image_front_small_url || null
      if (url) {
        try {
          const cache = readCache()
          cache[barcode] = url
          localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
        } catch {
          /* sin caché, no pasa nada */
        }
      }
      return url
    })
    .catch(() => null)
    .finally(() => inflight.delete(barcode))

  inflight.set(barcode, request)
  return request
}
