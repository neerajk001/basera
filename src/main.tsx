import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;
  tag?: string;
  color: string;
  description: string;
};
type CartItem = { id: number; size: string; quantity: number };
type Page = 'home' | 'shop' | 'product' | 'cart' | 'checkout' | 'success' | 'about';

const products: Product[] = [
  {
    id: 1,
    name: 'OFF DUTY OVERSIZED TEE',
    category: 'T-Shirts',
    price: 1699,
    image:
      'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=85',
    tag: 'BESTSELLER',
    color: 'Washed black',
    description:
      'The everyday uniform, reimagined. A heavyweight, oversized tee with a lived-in feel.',
  },
  {
    id: 2,
    name: 'AFTER HOURS HOODIE',
    category: 'Hoodies',
    price: 2999,
    image:
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85',
    tag: 'NEW DROP',
    color: 'Stone',
    description: 'A heavyweight layer made for the long way home. Relaxed fit, all-day comfort.',
  },
  {
    id: 3,
    name: 'CONCRETE CARGO',
    category: 'Bottoms',
    price: 2799,
    image:
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=85',
    color: 'Black',
    description: 'Utility-inspired cargos with a relaxed silhouette and room to move.',
  },
  {
    id: 4,
    name: 'NO SIGNAL TEE',
    category: 'T-Shirts',
    price: 1599,
    image:
      'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=85',
    tag: 'LIMITED',
    color: 'Off white',
    description: 'An oversized staple for switching off and showing up your own way.',
  },
  {
    id: 5,
    name: 'CITY LIMITS HOODIE',
    category: 'Hoodies',
    price: 2899,
    image:
      'https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=900&q=85',
    color: 'Charcoal',
    description: 'A soft, relaxed hoodie with a little extra attitude.',
  },
  {
    id: 6,
    name: 'EVERYDAY OVERSHIRT',
    category: 'Outerwear',
    price: 2499,
    image:
      'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=900&q=85',
    tag: 'NEW DROP',
    color: 'Olive',
    description: 'Your go-to layer for wherever the day takes you.',
  },
];
const sizes = ['XS', 'S', 'M', 'L', 'XL'];
const money = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const initialCart = (): CartItem[] => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem('basera-cart') || '[]');
    return Array.isArray(v)
      ? v.filter(
          (x): x is CartItem =>
            typeof x === 'object' &&
            x !== null &&
            products.some((p) => p.id === x.id) &&
            sizes.includes(x.size) &&
            Number.isInteger(x.quantity) &&
            x.quantity > 0,
        )
      : [];
  } catch {
    return [];
  }
};

function App() {
  const [page, setPage] = useState<Page>('home');
  const [selected, setSelected] = useState(products[0]!);
  const [size, setSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState<CartItem[]>(initialCart);
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('Featured');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sizeGuide, setSizeGuide] = useState(false);
  const [toast, setToast] = useState('');
  const [discountInput, setDiscountInput] = useState('');
  const [discount, setDiscount] = useState(false);
  const [discountMessage, setDiscountMessage] = useState('');
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [payment, setPayment] = useState('Cash on delivery');
  const [delivery, setDelivery] = useState('Standard');

  useEffect(() => {
    localStorage.setItem('basera-cart', JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(''), 3000);
    return () => window.clearTimeout(t);
  }, [toast]);
  const navigate = (next: Page) => {
    setPage(next);
    setMenuOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const shop = (nextCategory = 'All') => {
    setCategory(nextCategory);
    setQuery('');
    navigate('shop');
  };
  const openProduct = (product: Product) => {
    setSelected(product);
    setSize('');
    setQuantity(1);
    navigate('product');
  };
  const addToCart = () => {
    if (!size) {
      setToast('Choose your size first.');
      return;
    }
    setCart((current) => {
      const found = current.find((item) => item.id === selected.id && item.size === size);
      return found
        ? current.map((item) =>
            item === found ? { ...item, quantity: item.quantity + quantity } : item,
          )
        : [...current, { id: selected.id, size, quantity }];
    });
    setToast('Added to your bag.');
  };
  const changeQuantity = (id: number, itemSize: string, amount: number) =>
    setCart((items) =>
      items
        .map((item) =>
          item.id === id && item.size === itemSize
            ? { ...item, quantity: item.quantity + amount }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  const count = cart.reduce((n, item) => n + item.quantity, 0);
  const subtotal = cart.reduce(
    (n, item) => n + (products.find((p) => p.id === item.id)?.price || 0) * item.quantity,
    0,
  );
  const savings = discount ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal === 0 || subtotal - savings >= 2999 ? 0 : 99;
  const expressFee = delivery === 'Express' ? 150 : 0;
  const total = subtotal - savings + shipping + (page === 'checkout' ? expressFee : 0);
  const filtered = useMemo(() => {
    const result = products.filter(
      (p) =>
        (category === 'All' || p.category === category) &&
        `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase()),
    );
    if (sort === 'Price: low to high') result.sort((a, b) => a.price - b.price);
    if (sort === 'Price: high to low') result.sort((a, b) => b.price - a.price);
    return result;
  }, [category, query, sort]);
  const applyDiscount = () => {
    const valid = discountInput.trim().toUpperCase() === 'FIRST10';
    setDiscount(valid);
    setDiscountMessage(
      valid ? 'FIRST10 applied — 10% off your bag.' : 'Code not recognised. Try FIRST10.',
    );
  };
  const productCard = (product: Product) => (
    <button className="product-card" key={product.id} onClick={() => openProduct(product)}>
      <div className="product-image">
        <img src={product.image} alt={product.name} />
        {product.tag && <span className="product-tag">{product.tag}</span>}
        <span className="quick-view">VIEW PRODUCT ↗</span>
      </div>
      <div className="product-info">
        <div>
          <h3>{product.name}</h3>
          <p>{product.color}</p>
        </div>
        <strong>{money(product.price)}</strong>
      </div>
    </button>
  );
  const summary = (
    <div className="summary">
      <h3>
        ORDER SUMMARY <span>({count})</span>
      </h3>
      {cart.map((item) => {
        const p = products.find((product) => product.id === item.id)!;
        return (
          <div className="summary-item" key={`${item.id}-${item.size}`}>
            <img src={p.image} alt="" />
            <div>
              <strong>{p.name}</strong>
              <small>
                {item.size} / QTY {item.quantity}
              </small>
            </div>
            <b>{money(p.price * item.quantity)}</b>
          </div>
        );
      })}
      <div className="summary-line">
        <span>Subtotal</span>
        <span>{money(subtotal)}</span>
      </div>
      {discount && (
        <div className="summary-line">
          <span>FIRST10</span>
          <span>−{money(savings)}</span>
        </div>
      )}
      <div className="summary-line">
        <span>Shipping</span>
        <span>{shipping ? money(shipping) : 'FREE'}</span>
      </div>
      {page === 'checkout' && expressFee > 0 && (
        <div className="summary-line">
          <span>Express delivery</span>
          <span>{money(expressFee)}</span>
        </div>
      )}
      <div className="summary-total">
        <span>Total</span>
        <span>{money(total)}</span>
      </div>
      <p className="muted tiny">INCLUSIVE OF ALL TAXES</p>
    </div>
  );

  return (
    <>
      <div className="announcement">
        <span>INDEPENDENT BY DESIGN. MADE FOR EVERYDAY.</span>
        <span>FREE SHIPPING ABOVE ₹2,999 &nbsp; ↗</span>
      </div>
      <header className="header">
        <button
          className="mobile-menu icon-button"
          aria-label="Open menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>
        <button className="wordmark" onClick={() => navigate('home')}>
          BASERA<span>®</span>
        </button>
        <nav className={menuOpen ? 'nav open' : 'nav'}>
          <button onClick={() => shop()}>SHOP ALL</button>
          <button onClick={() => shop('T-Shirts')}>TEES</button>
          <button onClick={() => shop('Hoodies')}>HOODIES</button>
          <button onClick={() => navigate('about')}>OUR STORY</button>
        </nav>
        <div className="header-actions">
          <button
            className="icon-button search-icon"
            aria-label="Search"
            onClick={() => setSearchOpen(!searchOpen)}
          >
            ⌕
          </button>
          <button className="bag-button" onClick={() => navigate('cart')}>
            BAG <span>{count}</span>
          </button>
        </div>
      </header>
      {searchOpen && (
        <form
          className="search-bar"
          onSubmit={(e) => {
            e.preventDefault();
            setCategory('All');
            navigate('shop');
          }}
        >
          <label htmlFor="search">SEARCH THE STORE</label>
          <input
            id="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try ‘hoodie’ or ‘tee’"
            autoFocus
          />
          <button type="submit">SEARCH ↗</button>
        </form>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast} <button onClick={() => navigate('cart')}>VIEW BAG ↗</button>
        </div>
      )}
      {page === 'home' && (
        <>
          <section className="hero">
            <div className="hero-overlay">
              <div className="eyebrow light">INDEPENDENT STREETWEAR / EST. 2026</div>
              <h1>
                MADE FOR
                <br />
                <em>THE IN-BETWEEN.</em>
              </h1>
              <p>
                For the city, the chaos, and everything in between.
                <br />
                Your everyday uniform starts here.
              </p>
              <button className="button lime" onClick={() => shop()}>
                EXPLORE THE DROP <span>↗</span>
              </button>
            </div>
            <div className="hero-index">
              01 / 03 <span>SCROLL TO EXPLORE ↓</span>
            </div>
          </section>
          <div className="ticker">
            <span>
              MADE FOR THE EVERYDAY ✳ &nbsp; NO RULES, JUST YOU ✳ &nbsp; BUILT FOR THE IN-BETWEEN ✳
              &nbsp; MADE FOR THE EVERYDAY ✳ &nbsp; NO RULES, JUST YOU ✳
            </span>
          </div>
          <section className="section intro">
            <div>
              <div className="eyebrow">THE LATEST / 001</div>
              <h2>
                THE NEW
                <br />
                <em>UNIFORM.</em>
              </h2>
            </div>
            <div className="intro-right">
              <p>
                Good clothes. No overthinking. Meet the pieces you'll reach for again and again.
              </p>
              <button className="text-link" onClick={() => shop()}>
                SHOP THE COLLECTION ↗
              </button>
            </div>
          </section>
          <section className="section product-grid home-grid">
            {products.slice(0, 4).map(productCard)}
          </section>
          <section className="manifesto">
            <div>
              <div className="eyebrow">A NOTE FROM US / 002</div>
              <h2>
                NOT MADE TO
                <br />
                <em>FIT IN.</em>
              </h2>
            </div>
            <div>
              <p>
                We're here for the late nights, the long walks, and the moments that don't need a
                reason. Clothes that feel like you, wherever you end up.
              </p>
              <button className="text-link" onClick={() => navigate('about')}>
                A LITTLE ABOUT US ↗
              </button>
            </div>
          </section>
          <section className="section category-section">
            <div className="section-heading">
              <div>
                <div className="eyebrow">FIND YOUR FIT / 003</div>
                <h2>SHOP BY CATEGORY.</h2>
              </div>
              <button className="text-link" onClick={() => shop()}>
                VIEW ALL ↗
              </button>
            </div>
            <div className="category-grid">
              {['T-Shirts', 'Hoodies', 'Bottoms'].map((c, i) => (
                <button key={c} className="category-tile" onClick={() => shop(c)}>
                  <img src={products[[0, 1, 2][i]!]!.image} alt="" />
                  <span>
                    0{i + 1} / {c.toUpperCase()} <b>↗</b>
                  </span>
                </button>
              ))}
            </div>
          </section>
        </>
      )}
      {page === 'shop' && (
        <main className="section shop-page">
          <div className="breadcrumbs">
            <button onClick={() => navigate('home')}>HOME</button> / SHOP
          </div>
          <div className="shop-heading">
            <div>
              <div className="eyebrow">THE BASERA COLLECTION / 001</div>
              <h1>
                THE WHOLE <em>LINEUP.</em>
              </h1>
              <p>Everyday essentials. Made to be worn your way.</p>
            </div>
            <span>({filtered.length} PRODUCTS)</span>
          </div>
          <div className="filters">
            <div className="filter-tabs">
              {['All', 'T-Shirts', 'Hoodies', 'Bottoms', 'Outerwear'].map((c) => (
                <button
                  className={category === c ? 'active' : ''}
                  onClick={() => setCategory(c)}
                  key={c}
                >
                  {c.toUpperCase()}
                </button>
              ))}
            </div>
            <label>
              SORT BY{' '}
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option>Featured</option>
                <option>Price: low to high</option>
                <option>Price: high to low</option>
              </select>
            </label>
          </div>
          {query && (
            <div className="search-result">
              Results for “{query}” <button onClick={() => setQuery('')}>CLEAR ×</button>
            </div>
          )}
          <div className="product-grid shop-grid">{filtered.map(productCard)}</div>
          {!filtered.length && (
            <div className="empty">
              <h2>NOTHING HERE YET.</h2>
              <p>Try another search or category.</p>
              <button
                className="button dark"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                }}
              >
                VIEW ALL PRODUCTS ↗
              </button>
            </div>
          )}
        </main>
      )}
      {page === 'product' && (
        <main className="section detail-page">
          <div className="breadcrumbs">
            <button onClick={() => navigate('home')}>HOME</button> /{' '}
            <button onClick={() => shop()}>SHOP</button> / {selected.name}
          </div>
          <div className="detail-grid">
            <div className="detail-image">
              <img src={selected.image} alt={selected.name} />
              <span className="detail-stamp">
                BASERA®
                <br />
                EVERYDAY
                <br />
                ESSENTIALS
              </span>
            </div>
            <div className="detail-info">
              <div className="eyebrow">{selected.tag || 'THE EVERYDAY COLLECTION'} / 001</div>
              <h1>
                {selected.name}
                <span>.</span>
              </h1>
              <div className="detail-price">
                {money(selected.price)} <small>INCLUSIVE OF ALL TAXES</small>
              </div>
              <p className="description">{selected.description}</p>
              <div className="detail-option">
                <div className="option-heading">
                  COLOR <span>{selected.color.toUpperCase()}</span>
                </div>
                <div className="color-swatch" title={selected.color}></div>
              </div>
              <div className="detail-option">
                <div className="option-heading">
                  SELECT SIZE <button onClick={() => setSizeGuide(true)}>SIZE GUIDE ↗</button>
                </div>
                <div className="sizes">
                  {sizes.map((s) => (
                    <button
                      className={size === s ? 'selected' : ''}
                      onClick={() => setSize(s)}
                      key={s}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="add-row">
                <div className="quantity">
                  <button
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button aria-label="Increase quantity" onClick={() => setQuantity(quantity + 1)}>
                    +
                  </button>
                </div>
                <button className="button dark add-button" onClick={addToCart}>
                  ADD TO BAG — {money(selected.price * quantity)} <span>↗</span>
                </button>
              </div>
              <div className="perks">
                <span>↗ &nbsp; PAN-INDIA SHIPPING</span>
                <span>↺ &nbsp; EASY RETURNS</span>
                <span>◇ &nbsp; SECURE CHECKOUT</span>
              </div>
              <details>
                <summary>
                  DETAILS & CARE <span>+</span>
                </summary>
                <p>
                  Relaxed fit. Wash inside out in cold water and line dry. Product details are
                  illustrative for this demo.
                </p>
              </details>
              <details>
                <summary>
                  SHIPPING & RETURNS <span>+</span>
                </summary>
                <p>Shipping and returns are simulated for this concept store.</p>
              </details>
            </div>
          </div>
          <div className="section-heading more-heading">
            <div>
              <div className="eyebrow">KEEP LOOKING / 002</div>
              <h2>YOU MIGHT ALSO LIKE.</h2>
            </div>
            <button className="text-link" onClick={() => shop()}>
              SHOP ALL ↗
            </button>
          </div>
          <div className="product-grid home-grid">
            {products
              .filter((p) => p.id !== selected.id)
              .slice(0, 4)
              .map(productCard)}
          </div>
        </main>
      )}
      {page === 'cart' && (
        <main className="section cart-page">
          <div className="breadcrumbs">
            <button onClick={() => navigate('home')}>HOME</button> / YOUR BAG
          </div>
          <div className="page-title">
            <div>
              <div className="eyebrow">ALMOST YOURS / 001</div>
              <h1>
                YOUR BAG <em>({count}).</em>
              </h1>
            </div>
            <button className="text-link" onClick={() => shop()}>
              CONTINUE SHOPPING ↗
            </button>
          </div>
          {cart.length ? (
            <div className="cart-layout">
              <div>
                <div className="cart-table-head">
                  <span>PRODUCT</span>
                  <span>QUANTITY</span>
                  <span>TOTAL</span>
                </div>
                {cart.map((item) => {
                  const p = products.find((product) => product.id === item.id)!;
                  return (
                    <div className="cart-item" key={`${item.id}-${item.size}`}>
                      <button className="cart-image" onClick={() => openProduct(p)}>
                        <img src={p.image} alt={p.name} />
                      </button>
                      <div className="cart-product">
                        <button onClick={() => openProduct(p)}>{p.name}</button>
                        <p>
                          {p.color} / {item.size}
                        </p>
                        <strong>{money(p.price)}</strong>
                        <button
                          className="remove"
                          onClick={() => setCart((current) => current.filter((x) => x !== item))}
                        >
                          REMOVE
                        </button>
                      </div>
                      <div className="quantity">
                        <button
                          aria-label="Decrease quantity"
                          onClick={() => changeQuantity(item.id, item.size, -1)}
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          aria-label="Increase quantity"
                          onClick={() => changeQuantity(item.id, item.size, 1)}
                        >
                          +
                        </button>
                      </div>
                      <strong>{money(p.price * item.quantity)}</strong>
                    </div>
                  );
                })}
                <div className="discount">
                  <label htmlFor="discount">HAVE A DISCOUNT CODE?</label>
                  <div>
                    <input
                      id="discount"
                      placeholder="Enter code"
                      value={discountInput}
                      onChange={(e) => setDiscountInput(e.target.value)}
                    />
                    <button onClick={applyDiscount}>APPLY ↗</button>
                  </div>
                  <p>{discountMessage || 'Try FIRST10 for 10% off.'}</p>
                </div>
              </div>
              <div>
                {summary}
                <button className="button lime full" onClick={() => navigate('checkout')}>
                  CONTINUE TO CHECKOUT <span>↗</span>
                </button>
                <p className="checkout-note">
                  ◇ &nbsp; THIS IS A SIMULATED CHECKOUT. NO PAYMENT IS TAKEN.
                </p>
              </div>
            </div>
          ) : (
            <div className="empty">
              <div className="empty-icon">◇</div>
              <h2>YOUR BAG IS EMPTY.</h2>
              <p>Good things are waiting for you.</p>
              <button className="button dark" onClick={() => shop()}>
                EXPLORE THE COLLECTION ↗
              </button>
            </div>
          )}
        </main>
      )}
      {page === 'checkout' && (
        <main className="section checkout-page">
          <div className="breadcrumbs">
            <button onClick={() => navigate('cart')}>BAG</button> / CHECKOUT
          </div>
          <div className="page-title">
            <div>
              <div className="eyebrow">THE FINAL STEP / 002</div>
              <h1>
                CHECK<em>OUT.</em>
              </h1>
            </div>
          </div>
          <div className="demo-banner">
            THIS IS A DEMO. PLEASE USE FICTIONAL DETAILS — NO REAL ORDER OR PAYMENT WILL BE
            PROCESSED.
          </div>
          {cart.length ? (
            <div className="checkout-layout">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setOrderNumber(`BS${Math.floor(100000 + Math.random() * 900000)}`);
                  setCart([]);
                  setDiscount(false);
                  navigate('success');
                }}
              >
                <div className="form-section">
                  <h2>01 / CONTACT</h2>
                  <label>
                    Email address
                    <input type="email" required placeholder="you@example.com" />
                  </label>
                </div>
                <div className="form-section">
                  <h2>02 / DELIVERY ADDRESS</h2>
                  <div className="form-grid">
                    <label>
                      First name
                      <input required placeholder="First name" />
                    </label>
                    <label>
                      Last name
                      <input required placeholder="Last name" />
                    </label>
                    <label className="wide">
                      Address
                      <input required placeholder="Street address" />
                    </label>
                    <label className="wide">
                      Apartment, suite, etc. (optional)
                      <input placeholder="Apartment or suite" />
                    </label>
                    <label>
                      City
                      <input required placeholder="City" />
                    </label>
                    <label>
                      State
                      <input required placeholder="State" />
                    </label>
                    <label>
                      PIN code
                      <input
                        required
                        pattern="[0-9]{6}"
                        title="Enter a six-digit PIN code"
                        inputMode="numeric"
                        placeholder="6-digit PIN code"
                      />
                    </label>
                    <label>
                      Phone
                      <input required type="tel" placeholder="Phone number" />
                    </label>
                  </div>
                </div>
                <div className="form-section">
                  <h2>03 / SHIPPING METHOD</h2>
                  {['Standard', 'Express'].map((method) => (
                    <label className="radio" key={method}>
                      <input
                        type="radio"
                        name="delivery"
                        checked={delivery === method}
                        onChange={() => setDelivery(method)}
                      />
                      <span>
                        {method} delivery{' '}
                        <small>
                          {method === 'Standard' ? '5–7 business days' : '2–3 business days'}
                        </small>
                      </span>
                      <b>{method === 'Express' ? '+ ₹150' : shipping ? money(shipping) : 'FREE'}</b>
                    </label>
                  ))}
                </div>
                <div className="form-section">
                  <h2>04 / PAYMENT</h2>
                  <p>Simulated options. No payment details will be collected.</p>
                  {['Cash on delivery', 'UPI', 'Credit / debit card'].map((method) => (
                    <label className="radio" key={method}>
                      <input
                        type="radio"
                        name="payment"
                        checked={payment === method}
                        onChange={() => setPayment(method)}
                      />
                      <span>{method}</span>
                      <b>◇</b>
                    </label>
                  ))}
                </div>
                <button className="button dark full" type="submit">
                  PLACE DEMO ORDER <span>↗</span>
                </button>
                <p className="checkout-note">
                  NO MONEY WILL BE CHARGED. NO ORDER WILL BE FULFILLED.
                </p>
              </form>
              <aside>
                {summary}
                <button className="text-link back-bag" onClick={() => navigate('cart')}>
                  ← RETURN TO BAG
                </button>
              </aside>
            </div>
          ) : (
            <div className="empty">
              <h2>YOUR BAG IS EMPTY.</h2>
              <button className="button dark" onClick={() => shop()}>
                SHOP THE COLLECTION ↗
              </button>
            </div>
          )}
        </main>
      )}
      {page === 'success' && (
        <main className="success">
          <div className="success-icon">✓</div>
          <div className="eyebrow">DEMO ORDER COMPLETE</div>
          <h1>
            YOU'RE <em>ALL SET.</em>
          </h1>
          <p>
            Your simulated order <strong>#{orderNumber}</strong> has been placed.
          </p>
          <p>
            No payment was collected and nothing will be shipped. Thanks for exploring the BASERA
            concept.
          </p>
          <button className="button dark" onClick={() => shop()}>
            BACK TO THE COLLECTION ↗
          </button>
        </main>
      )}
      {page === 'about' && (
        <main className="about-page">
          <div className="about-hero">
            <div className="eyebrow light">THE STORY SO FAR / 001</div>
            <h1>
              FOR THE
              <br />
              <em>IN-BETWEEN.</em>
            </h1>
            <p>Not a uniform. Your uniform.</p>
          </div>
          <section className="section about-copy">
            <div className="eyebrow">WHO WE ARE</div>
            <div>
              <h2>MADE FOR REAL LIFE.</h2>
              <p>
                BASERA is a fictional independent streetwear label for people who make their own
                way. A little oversized, a little understated, and always ready for whatever comes
                next.
              </p>
              <p>This is a concept store created to showcase a shopping experience.</p>
              <button className="button dark" onClick={() => shop()}>
                SHOP THE COLLECTION ↗
              </button>
            </div>
          </section>
        </main>
      )}
      <footer className="footer">
        <div className="footer-top">
          <div>
            <div className="eyebrow light">GOOD EMAILS ONLY / NO SPAM</div>
            <h2>
              STAY IN
              <br />
              <em>THE LOOP.</em>
            </h2>
            <p>New drops, good stories, and a little inspiration.</p>
          </div>
          <form
            className="newsletter"
            onSubmit={(e) => {
              e.preventDefault();
              setSubscribed(true);
            }}
          >
            <label htmlFor="newsletter">YOUR EMAIL ADDRESS</label>
            <div>
              <input
                id="newsletter"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
              />
              <button aria-label="Subscribe">↗</button>
            </div>
            <p>
              {subscribed
                ? 'You’re on the list! (Demo only.)'
                : 'By subscribing, you agree to receive updates. Demo only.'}
            </p>
          </form>
        </div>
        <div className="footer-bottom">
          <button className="footer-logo" onClick={() => navigate('home')}>
            BASERA<span>®</span>
          </button>
          <p>© 2026 BASERA. A CONCEPT STORE.</p>
          <div>
            <button onClick={() => shop()}>SHOP</button>
            <button onClick={() => navigate('about')}>OUR STORY</button>
            <button
              onClick={() => {
                setToast('This is a demo store. No support request is sent.');
              }}
            >
              CONTACT
            </button>
          </div>
        </div>
      </footer>
      {sizeGuide && (
        <div className="modal-backdrop" onClick={() => setSizeGuide(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              aria-label="Close size guide"
              onClick={() => setSizeGuide(false)}
            >
              ×
            </button>
            <div className="eyebrow">FIND YOUR FIT</div>
            <h2 id="size-title">SIZE GUIDE.</h2>
            <p>Approximate garment measurements in inches. This is an illustrative guide.</p>
            <table>
              <thead>
                <tr>
                  <th>SIZE</th>
                  <th>CHEST</th>
                  <th>LENGTH</th>
                </tr>
              </thead>
              <tbody>
                {sizes.map((s, i) => (
                  <tr key={s}>
                    <td>{s}</td>
                    <td>{38 + i * 2}</td>
                    <td>{26 + i}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button className="button dark full" onClick={() => setSizeGuide(false)}>
              GOT IT ↗
            </button>
          </div>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
