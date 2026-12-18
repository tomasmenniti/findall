// Formato de precio pensado para leerse rápido:
// símbolo chico + importe grande con separador de miles (es-AR); centavos solo si existen.
const intFormatter = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })

export function formatPrice(n) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  }).format(n)
}

export default function Price({ value, size = 'md' }) {
  const whole = Math.floor(value)
  const cents = Math.round((value - whole) * 100)
  return (
    <span className={`price price-${size}`} aria-label={formatPrice(value)}>
      <span className="price-currency" aria-hidden="true">
        $
      </span>
      <span className="price-int" aria-hidden="true">
        {intFormatter.format(whole)}
      </span>
      {cents > 0 && (
        <span className="price-cents" aria-hidden="true">
          {String(cents).padStart(2, '0')}
        </span>
      )}
    </span>
  )
}
