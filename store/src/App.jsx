
import { useEffect, useState } from 'react'

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        query: `{
          products(search: "") {
            items {
              sku
              name
              url_key
              price_range {
                minimum_price {
                  regular_price {
                    value
                    currency
                  }
                }
              }
            }
          }
        }`
      })
    })
      .then(response => response.json())
      .then(data => {
        if (data.errors) {
          throw new Error(data.errors[0].message)
        }
        setProducts(data.data.products.items)
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main>
      <header>
        <h1>My Magento Store</h1>
        <p>Discover our latest products</p>
      </header>

      <section className="products">
        {loading && <p>Loading products...</p>}

        {error && <p>Could not load products: {error}</p>}

        {!loading && !error && products.length === 0 && (
          <p>No products available yet.</p>
        )}

        {products.map(product => (
          <article className="product" key={product.sku}>
            <h2>{product.name}</h2>
            <p>SKU: {product.sku}</p>
            <strong>
              {product.price_range.minimum_price.regular_price.currency}
              {' '}
              {product.price_range.minimum_price.regular_price.value}
            </strong>
          </article>
        ))}
      </section>
    </main>
  )
}

export default App
