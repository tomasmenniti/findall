// Coordenadas aproximadas alrededor de San Martín / zona norte GBA
//
// Imágenes de productos reales de Argentina (fotos de Open Food Facts, licencia CC BY-SA).
// - `image`: URL directa de la foto del envase (verificada).
// - `barcode`: código EAN; si no hay `image`, la app busca la foto en Open Food Facts por código.
// - `promo`: promoción paga de ejemplo (descuento + vigencia); aparece en el panel de Inicio.
// - Si no hay ninguna de las dos (o falla la carga), se muestra una ilustración local según el título.

const IMAGE_RULES = [
  [/leche/, 'leche'],
  [/pan\b|lactal/, 'pan-lactal'],
  [/arroz/, 'arroz'],
  [/aceite/, 'aceite'],
  [/huevo/, 'huevos'],
  [/yerba|mate/, 'yerba'],
  [/agua/, 'agua'],
  [/detergente/, 'detergente'],
  [/queso/, 'queso'],
  [/fideo|spaghetti|tallarin|pasta/, 'fideos']
]

export const normalizeText = (text) =>
  String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

// Ilustración local (fallback) que corresponde al título del producto
export function getProductImage(name) {
  const n = normalizeText(name)
  const match = IMAGE_RULES.find(([re]) => re.test(n))
  return `/images/products/${match ? match[1] : 'generico'}.svg`
}

export const INITIAL_PRODUCTS = [
  {
    id: 'p-1',
    name: 'Leche entera La Serenísima 1L',
    group: 'leche',
    price: 1450,
    category: 'Lácteos',
    store: 'Carrefour San Martín',
    storeId: 'carrefour-san-martin',
    lat: -34.575,
    lng: -58.54,
    ownerEmail: null,
    barcode: '7790742357007',
    image: 'https://images.openfoodfacts.org/images/products/779/074/235/7007/front_en.4.400.jpg'
  },
  {
    id: 'p-2',
    promo: { discountPct: 10, days: 0, cost: 0, until: '2027-06-30T23:59:59Z', sponsored: true },
    name: 'Leche entera La Serenísima 1L',
    group: 'leche',
    price: 1320,
    category: 'Lácteos',
    store: 'Día % Libertador',
    storeId: 'dia-libertador',
    lat: -34.582,
    lng: -58.53,
    ownerEmail: null,
    barcode: '7790742357007',
    image: 'https://images.openfoodfacts.org/images/products/779/074/235/7007/front_en.4.400.jpg'
  },
  {
    id: 'p-3',
    name: 'Leche entera SanCor 1L',
    group: 'leche',
    price: 1580,
    category: 'Lácteos',
    store: 'Coto Villa Ballester',
    storeId: 'coto-villa-ballester',
    lat: -34.568,
    lng: -58.555,
    ownerEmail: null,
    barcode: '7790080038217',
    image: null
  },
  {
    id: 'p-4',
    name: 'Pan lactal Bimbo 400g',
    group: 'pan-lactal',
    price: 2100,
    category: 'Panadería',
    store: 'Carrefour San Martín',
    storeId: 'carrefour-san-martin',
    lat: -34.575,
    lng: -58.54,
    ownerEmail: null,
    barcode: '7796989007620',
    image: 'https://images.openfoodfacts.org/images/products/779/698/900/7620/front_es.19.400.jpg'
  },
  {
    id: 'p-5',
    name: 'Pan lactal Bimbo 400g',
    group: 'pan-lactal',
    price: 1890,
    category: 'Panadería',
    store: 'Jumbo Unicenter',
    storeId: 'jumbo-unicenter',
    lat: -34.512,
    lng: -58.525,
    ownerEmail: null,
    barcode: '7796989007620',
    image: 'https://images.openfoodfacts.org/images/products/779/698/900/7620/front_es.19.400.jpg'
  },
  {
    id: 'p-6',
    name: 'Arroz largo fino Máximo 1kg',
    group: 'arroz',
    price: 1750,
    category: 'Almacén',
    store: 'Día % Libertador',
    storeId: 'dia-libertador',
    lat: -34.582,
    lng: -58.53,
    ownerEmail: null,
    barcode: '7790070412126',
    image: 'https://images.openfoodfacts.org/images/products/779/007/041/2126/front_fr.3.400.jpg'
  },
  {
    id: 'p-7',
    name: 'Arroz largo fino Máximo 1kg',
    group: 'arroz',
    price: 1620,
    category: 'Almacén',
    store: 'Supermercado Norte',
    storeId: 'supermercado-norte',
    lat: -34.58,
    lng: -58.535,
    ownerEmail: 'tienda@cercaprecio.com',
    barcode: '7790070412126',
    image: 'https://images.openfoodfacts.org/images/products/779/007/041/2126/front_fr.3.400.jpg'
  },
  {
    id: 'p-8',
    name: 'Aceite de girasol Natura 900ml',
    group: 'aceite',
    price: 3200,
    category: 'Almacén',
    store: 'Coto Villa Ballester',
    storeId: 'coto-villa-ballester',
    lat: -34.568,
    lng: -58.555,
    ownerEmail: null,
    barcode: '7790272001005',
    image: null
  },
  {
    id: 'p-9',
    promo: { discountPct: 15, days: 0, cost: 0, until: '2027-06-30T23:59:59Z', sponsored: true },
    name: 'Aceite de girasol Natura 900ml',
    group: 'aceite',
    price: 2950,
    category: 'Almacén',
    store: 'Carrefour San Martín',
    storeId: 'carrefour-san-martin',
    lat: -34.575,
    lng: -58.54,
    ownerEmail: null,
    barcode: '7790272001005',
    image: null
  },
  {
    id: 'p-10',
    name: 'Huevos docena',
    group: 'huevos',
    price: 2800,
    category: 'Frescos',
    store: 'Supermercado Norte',
    storeId: 'supermercado-norte',
    lat: -34.58,
    lng: -58.535,
    ownerEmail: 'tienda@cercaprecio.com',
    barcode: null,
    image: null
  },
  {
    id: 'p-11',
    name: 'Huevos docena',
    group: 'huevos',
    price: 3100,
    category: 'Frescos',
    store: 'Jumbo Unicenter',
    storeId: 'jumbo-unicenter',
    lat: -34.512,
    lng: -58.525,
    ownerEmail: null,
    barcode: null,
    image: null
  },
  {
    id: 'p-12',
    name: 'Yerba mate Playadito 500g',
    group: 'yerba',
    price: 2300,
    category: 'Almacén',
    store: 'Día % Libertador',
    storeId: 'dia-libertador',
    lat: -34.582,
    lng: -58.53,
    ownerEmail: null,
    barcode: '7793704000911',
    image: null
  },
  {
    id: 'p-13',
    promo: { discountPct: 20, days: 0, cost: 0, until: '2027-06-30T23:59:59Z', sponsored: true },
    name: 'Yerba mate Playadito 500g',
    group: 'yerba',
    price: 2100,
    category: 'Almacén',
    store: 'Supermercado Norte',
    storeId: 'supermercado-norte',
    lat: -34.58,
    lng: -58.535,
    ownerEmail: 'tienda@cercaprecio.com',
    barcode: '7793704000911',
    image: null
  },
  {
    id: 'p-14',
    name: 'Agua mineral 2L',
    group: 'agua',
    price: 980,
    category: 'Bebidas',
    store: 'Carrefour San Martín',
    storeId: 'carrefour-san-martin',
    lat: -34.575,
    lng: -58.54,
    ownerEmail: null,
    barcode: null,
    image: null
  },
  {
    id: 'p-15',
    name: 'Agua mineral 2L',
    group: 'agua',
    price: 890,
    category: 'Bebidas',
    store: 'Día % Libertador',
    storeId: 'dia-libertador',
    lat: -34.582,
    lng: -58.53,
    ownerEmail: null,
    barcode: null,
    image: null
  },
  {
    id: 'p-16',
    promo: { discountPct: 25, days: 0, cost: 0, until: '2027-06-30T23:59:59Z', sponsored: true },
    name: 'Detergente 750ml',
    group: 'detergente',
    price: 1850,
    category: 'Limpieza',
    store: 'Coto Villa Ballester',
    storeId: 'coto-villa-ballester',
    lat: -34.568,
    lng: -58.555,
    ownerEmail: null,
    barcode: null,
    image: null
  },
  {
    id: 'p-17',
    promo: { discountPct: 10, days: 0, cost: 0, until: '2027-06-30T23:59:59Z', sponsored: true },
    name: 'Queso cremoso 300g',
    group: 'queso',
    price: 3800,
    category: 'Lácteos',
    store: 'Jumbo Unicenter',
    storeId: 'jumbo-unicenter',
    lat: -34.512,
    lng: -58.525,
    ownerEmail: null,
    barcode: null,
    image: null
  },
  {
    id: 'p-18',
    name: 'Spaghetti integral Matarazzo 500g',
    group: 'fideos',
    price: 1100,
    category: 'Almacén',
    store: 'Supermercado Norte',
    storeId: 'supermercado-norte',
    lat: -34.58,
    lng: -58.535,
    ownerEmail: 'tienda@cercaprecio.com',
    barcode: '7790070320858',
    image: null
  }
]
