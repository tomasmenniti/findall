// Promociones pagas: una tienda elige un descuento y una duración, y el producto
// aparece en el panel derecho de Inicio con el precio promocional.

export const PROMO_DISCOUNTS = [5, 10, 15, 20, 30, 40, 50]

// Tarifas de ejemplo (el pago es simulado)
export const PROMO_PLANS = [
  { days: 3, cost: 2500 },
  { days: 7, cost: 5000 },
  { days: 15, cost: 9000 }
]

export function isPromoActive(p, now = Date.now()) {
  const promo = p?.promo
  if (!promo || !(promo.discountPct > 0)) return false
  return !promo.until || new Date(promo.until).getTime() > now
}

// Devuelve el producto con el precio promocional aplicado (y el precio de lista original)
export function withPromo(p) {
  if (!isPromoActive(p)) return { ...p, promoActive: false, listPrice: null }
  const pct = p.promo.discountPct
  return {
    ...p,
    promoActive: true,
    promoPct: pct,
    listPrice: p.price,
    price: Math.round(p.price * (1 - pct / 100))
  }
}
