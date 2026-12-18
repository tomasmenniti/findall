import { useEffect, useState } from 'react'
import { getProductImage } from '../data/mockProducts'
import { fetchOffImage, getCachedOffImage } from '../lib/offImage'

// Orden de prioridad:
// 1) foto real indicada en `product.image`
// 2) foto real buscada por `product.barcode` en Open Food Facts
// 3) ilustración local que corresponde al título del producto
export default function ProductImage({ product }) {
  const illustration = getProductImage(product.name)
  const [src, setSrc] = useState(
    product.image || (product.barcode && getCachedOffImage(product.barcode)) || illustration
  )

  useEffect(() => {
    let active = true
    if (product.image) {
      setSrc(product.image)
    } else if (product.barcode) {
      const cached = getCachedOffImage(product.barcode)
      if (cached) {
        setSrc(cached)
      } else {
        setSrc(illustration)
        fetchOffImage(product.barcode).then((url) => {
          if (active && url) setSrc(url)
        })
      }
    } else {
      setSrc(illustration)
    }
    return () => {
      active = false
    }
  }, [product.image, product.barcode, illustration])

  return (
    <img
      src={src}
      alt={product.name}
      className={`product-img${src === illustration ? ' is-illustration' : ''}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        if (src !== illustration) setSrc(illustration)
      }}
    />
  )
}
