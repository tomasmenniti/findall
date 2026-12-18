import { normalizeText } from './mockProducts'

// Calificaciones de EJEMPLO (datos ficticios para la demo). Se suman a las que cargan los consumidores.
// Productos: clave = nombre normalizado. Tiendas: id estable de la tienda.

const PRODUCTS = {
  'Leche entera La Serenísima 1L': [4.6, 312],
  'Leche entera SanCor 1L': [4.4, 198],
  'Pan lactal Bimbo 400g': [4.3, 254],
  'Arroz largo fino Máximo 1kg': [4.2, 141],
  'Aceite de girasol Natura 900ml': [4.7, 276],
  'Huevos docena': [4.1, 89],
  'Yerba mate Playadito 500g': [4.6, 433],
  'Agua mineral 2L': [4.0, 67],
  'Detergente 750ml': [4.2, 54],
  'Queso cremoso 300g': [4.3, 102],
  'Spaghetti integral Matarazzo 500g': [4.4, 118]
}

const STORES = {
  'carrefour-san-martin': [4.2, 540],
  'dia-libertador': [3.9, 310],
  'coto-villa-ballester': [4.1, 420],
  'jumbo-unicenter': [4.4, 690],
  'supermercado-norte': [4.5, 86]
}

const toSeed = ([avg, count]) => ({ avg, count })

export const SEED_RATINGS = {
  product: Object.fromEntries(Object.entries(PRODUCTS).map(([k, v]) => [normalizeText(k), toSeed(v)])),
  store: Object.fromEntries(Object.entries(STORES).map(([k, v]) => [k, toSeed(v)]))
}
