import { normalizeText } from '../data/mockProducts'

export const slugify = (text) =>
  normalizeText(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

// Un "producto" (para favoritos y calificaciones) es el artículo en sí, sin importar en qué tienda se vende.
export const productKey = (p) => normalizeText(p.name)

// Una "tienda" se identifica con un id estable (no cambia si la tienda renombra su perfil).
export const storeIdOf = (p) => p.storeId || slugify(p.store)
