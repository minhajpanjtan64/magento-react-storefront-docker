
import { useEffect, useMemo, useState } from 'react'
import './styles.css'

const categories = [
  { name: 'Electronics', icon: '⌁', description: 'Technology for everyday life' },
  { name: 'Fashion', icon: '◇', description: 'Find your everyday style' },
  { name: 'Home & Living', icon: '⌂', description: 'Make your space yours' },
  { name: 'Accessories', icon: '✧', description: 'The finishing touches' },
]

const benefits = [
  { icon: '↗', title: 'Quality products', text: 'Carefully selected for you' },
  { icon: '♧', title: 'Secure shopping', text: 'A safer shopping experience' },
  { icon: '♡', title: 'Customer first', text: 'Here whenever you need us' },
  { icon: '↺', title: 'Easy returns', text: 'Simple and convenient returns' },
]

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [cartCount, setCartCount] = useState(0)
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  useEffect(() => {
    fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `{
          products(search: "") {
            items {
              sku
              name
              url_key
              image {
                url
                label
              }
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
      .then(response => {
        if (!response.ok) throw new Error('Unable to contact the store.')
        return response.json()
      })
      .then(data => {
        if (data.errors) throw new Error(data.errors[0].message)
        setProducts(data.data.products.items)
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const filteredProducts = useMemo(() => {
    return products.filter(product =>
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.sku.toLowerCase().includes(search.toLowerCase())
    )
  }, [products, search])

  function addToBag() {
    setCartCount(count => count + 1)
  }

  function handleSubscribe(event) {
    event.preventDefault()
    if (email.trim()) setSubscribed(true)
  }

  function formatPrice(product) {
    const price = product.price_range?.minimum_price?.regular_price

    if (!price) return 'Price unavailable'

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: price.currency || 'USD',
    }).format(price.value)
  }

  return (
    <div className="site-wrapper">
      {/* Announcement bar */}
      <div className="announcement">
        <p>WELCOME TO OUR STORE — DISCOVER SOMETHING YOU LOVE</p>
      </div>

      {/* Navigation */}
      <nav className="navbar">
        <a className="logo" href="#home">
          MINIMAL<span>STORE.</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#categories">Categories</a>
          <a href="#products">Shop</a>
          <a href="#about">About</a>
          <a href="#footer">Contact</a>
        </div>

        <div className="nav-actions">
          <label className="nav-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={event => setSearch(event.target.value)}
              aria-label="Search products"
            />
          </label>

          <a className="cart-button" href="#products" aria-label={`Shopping bag, ${cartCount} items`}>
            ♡ <span>Bag</span>
            <b>{cartCount}</b>
          </a>
        </div>
      </nav>

      <main>
        {/* Hero */}
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">A BETTER WAY TO SHOP</span>
            <h1>Find your next<br />favorite <em>thing.</em></h1>
            <p>
              Discover thoughtfully selected products that bring
              style, comfort and convenience into your everyday life.
            </p>
            <div className="hero-actions">
              <a className="primary-button" href="#products">
                Explore collection <span>↗</span>
              </a>
              <a className="text-button" href="#categories">Browse categories</a>
            </div>
            <div className="hero-note">
              <span>✳</span> YOUR EVERYDAY SHOPPING DESTINATION
            </div>
          </div>

          <div className="hero-art">
            <div className="hero-circle"></div>
            <div className="hero-card hero-card-main">
              <span className="art-sparkle">✳</span>
              <div className="art-object">S</div>
              <span className="art-caption">THE NEW EVERYDAY</span>
            </div>
            <div className="floating-tag">Made for<br />your lifestyle.</div>
            <div className="hero-small-card">DISCOVER<br />MORE <span>↗</span></div>
          </div>
        </section>

        {/* Benefits */}
        <section className="benefit-strip" id="about">
          {benefits.map(item => (
            <div className="benefit" key={item.title}>
              <span className="benefit-icon">{item.icon}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Categories */}
        <section className="section categories-section" id="categories">
          <div className="section-heading">
            <div>
              <span className="eyebrow">EXPLORE OUR WORLD</span>
              <h2>Shop by <em>category.</em></h2>
            </div>
            <p>A little something for every part of your life.</p>
          </div>

          <div className="category-grid">
            {categories.map((category, index) => (
              <a
                href="#products"
                className={`category-card category-${index + 1}`}
                key={category.name}
              >
                <span className="category-icon">{category.icon}</span>
                <div>
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                </div>
                <span className="category-arrow">↗</span>
              </a>
            ))}
          </div>
        </section>

        {/* Products */}
        <section className="section products-section" id="products">
          <div className="section-heading">
            <div>
              <span className="eyebrow">HANDPICKED FOR YOU</span>
              <h2>Our <em>collection.</em></h2>
            </div>
            <p>Explore what's waiting for you.</p>
          </div>

          {search && (
            <p className="search-status">
              Showing results for "{search}"
            </p>
          )}

          {loading && (
            <div className="product-message">
              <div className="loader"></div>
              <p>Discovering products for you...</p>
            </div>
          )}

          {error && (
            <div className="product-message error-message">
              <p>We couldn't load the products: {error}</p>
              <button onClick={() => window.location.reload()}>
                Try again
              </button>
            </div>
          )}

          {!loading && !error && filteredProducts.length === 0 && (
            <div className="product-message">
              <span className="empty-icon">⌕</span>
              <h3>{products.length === 0 ? 'Your collection is growing.' : 'No matching products found.'}</h3>
              <p>
                {products.length === 0
                  ? 'New products will appear here once they are added to our store.'
                  : 'Try searching with another name or SKU.'}
              </p>
            </div>
          )}

          {!loading && !error && filteredProducts.length > 0 && (
            <div className="product-grid">
              {filteredProducts.map(product => (
                <article className="product-card" key={product.sku}>
                  <div className="product-image">
                    {product.image?.url ? (
                      <img
                        src={product.image.url}
                        alt={product.image.label || product.name}
                        loading="lazy"
                      />
                    ) : (
                      <div className="image-placeholder">
                        <span>✳</span>
                        <small>MINIMAL STORE</small>
                      </div>
                    )}
                    <span className="product-label">AVAILABLE NOW</span>
                    <button
                      className="quick-add"
                      onClick={addToBag}
                      aria-label={`Add ${product.name} to bag`}
                    >
                      +
                    </button>
                  </div>

                  <div className="product-details">
                    <div>
                      <h3>{product.name}</h3>
                      <p>SKU: {product.sku}</p>
                    </div>
                    <strong>{formatPrice(product)}</strong>
                  </div>

                  <button className="add-button" onClick={addToBag}>
                    Add to bag <span>↗</span>
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Promotional banner */}
        <section className="promo-banner">
          <div className="promo-content">
            <span className="eyebrow">A LITTLE INSPIRATION</span>
            <h2>Good finds.<br /><em>Great everyday.</em></h2>
            <p>Make room for the things that make life better.</p>
            <a href="#products" className="light-button">
              Find your favorites <span>↗</span>
            </a>
          </div>
          <div className="promo-decoration">
            <span>✳</span>
            <div>THE<br />GOOD<br />STUFF.</div>
          </div>
        </section>

        {/* Newsletter */}
        <section className="newsletter">
          <span className="eyebrow">STAY IN THE LOOP</span>
          <h2>Good things come<br />to your <em>inbox.</em></h2>
          <p>Get updates about new arrivals and what's happening at our store.</p>

          {subscribed ? (
            <p className="subscribe-success">Thanks for joining us!</p>
          ) : (
            <form className="newsletter-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={event => setEmail(event.target.value)}
                required
              />
              <button type="submit">Subscribe <span>↗</span></button>
            </form>
          )}
          <small>We respect your inbox. No spam, ever.</small>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer" id="footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="logo footer-logo" href="#home">
              MINIMAL<span>STORE.</span>
            </a>
            <p>
              A place to discover the things you love.
              Thoughtful finds for everyday living.
            </p>
            <div className="social-links">
              <a href="#footer" aria-label="Instagram">ig</a>
              <a href="#footer" aria-label="Facebook">f</a>
              <a href="#footer" aria-label="Pinterest">p</a>
            </div>
          </div>

          <div className="footer-column">
            <h3>Explore</h3>
            <a href="#home">Home</a>
            <a href="#categories">Categories</a>
            <a href="#products">Shop all</a>
            <a href="#about">About us</a>
          </div>

          <div className="footer-column">
            <h3>Help</h3>
            <a href="#footer">Contact us</a>
            <a href="#footer">Shipping information</a>
            <a href="#footer">Returns & exchanges</a>
            <a href="#footer">FAQs</a>
          </div>

          <div className="footer-column">
            <h3>Get in touch</h3>
            <p>Have a question? We'd love to hear from you.</p>
            <a href="mailto:hello@example.com">hello@example.com</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Minimal Store. All rights reserved.</p>
          <div>
            <a href="#footer">Privacy policy</a>
            <a href="#footer">Terms of service</a>
          </div>
          <a href="#home" className="back-top">Back to top ↑</a>
        </div>
      </footer>
    </div>
  )
}

export default App
