import { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';

const products = [
  {
    id: 1,
    name: 'Rose Garden Party Dress',
    category: 'Dresses',
    price: 1699,
    color: 'Lilac',
    badge: 'BESTSELLER',
    image: '/images/yellow-studio-dress.jpg',
    tone: 'sand',
  },
  {
    id: 2,
    name: 'The Bow Edit Top',
    category: 'Tops & sets',
    price: 999,
    color: 'Sunshine yellow',
    badge: 'JUST IN',
    image: '/images/garden-outfit.jpg',
    tone: 'pink',
  },
  {
    id: 3,
    name: 'Mint Garden Party Dress',
    category: 'Occasionwear',
    price: 1499,
    color: 'Mint green',
    badge: '',
    image: '/images/mint-dress.jpg',
    tone: 'blue',
  },
  {
    id: 4,
    name: 'Little Gentleman Set',
    category: 'Occasionwear',
    price: 1899,
    color: 'White & navy',
    badge: 'JUST IN',
    image: '/images/school-boy.jpg',
    tone: 'blue',
  },
  {
    id: 5,
    name: 'City Explorer Jacket',
    category: 'Tops & sets',
    price: 1099,
    color: 'Denim blue',
    badge: 'JUST IN',
    image: '/images/city-boy.jpg',
    tone: 'blue',
  },
  {
    id: 6,
    name: 'Pumpkin Patch Costume',
    category: 'Occasionwear',
    price: 2199,
    color: 'Pumpkin orange',
    badge: 'JUST IN',
    image: '/images/pumpkin-costume.jpg',
    tone: 'orange',
  },
  {
    id: 7,
    name: 'The After-Party Set',
    category: 'Occasionwear',
    price: 1799,
    color: 'Wine purple',
    badge: '',
    image: 'photo-1516627145497-ae6968895b74',
    tone: 'orange',
  },
  {
    id: 8,
    name: 'Tulle & Twirl Dress',
    category: 'Dresses',
    price: 2499,
    color: 'Petal pink',
    badge: '',
    image: 'photo-1503919005314-30d93d07d823',
    tone: 'pink',
  },
];

const categories = ['All the good stuff', 'Dresses', 'Tops & sets', 'Occasionwear'];
const lookbookStories = [
  {
    title: 'Ready, set, explore.',
    theme: 'OUT THE DOOR',
    category: 'Tops & sets',
    image: '/images/city-boy.jpg',
    alt: 'Child in a denim jacket ready for a city adventure',
  },
  {
    title: 'A little twirl-worthy.',
    theme: 'GARDEN PARTY',
    category: 'Dresses',
    image: '/images/yellow-studio-dress.jpg',
    alt: 'Child wearing a lilac party dress',
  },
  {
    title: 'Made for memory-making.',
    theme: 'SPECIAL LITTLE MOMENTS',
    category: 'Occasionwear',
    image: '/images/mint-dress.jpg',
    alt: 'Child wearing a mint green occasion dress',
  },
];
const sampleReviews = [
  'Soft enough for an all-day adventure and sweet enough for the family photos.',
  'The colors feel full of sunshine, and the twirl got an instant little grin.',
  'A lovely pick for playdates, celebrations, and everything in between.',
];
const announcementCopies = Array.from({ length: 8 }, (_, index) => index);
const favoriteStorageKey = 'taffy-kids:favorites';
const cartStorageKey = 'taffy-kids:cart';
const productIds = new Set(products.map((product) => product.id));
const publicUrl = (path) => `${process.env.PUBLIC_URL}${path}`;
const imageUrl = (image, width = 720) =>
  image.startsWith('/images/')
    ? publicUrl(image)
    : `https://images.unsplash.com/${image}?auto=format&fit=crop&w=${width}&q=85`;
const formatPrice = (price) => `₹${price.toLocaleString('en-IN')}`;

function readStoredState(key, isValid, fallback) {
  try {
    const stored = window.localStorage.getItem(key);
    if (stored === null) return fallback;

    const parsed = JSON.parse(stored);
    if (isValid(parsed)) return parsed;

    console.warn(`Ignoring invalid saved store data for "${key}".`);
  } catch (error) {
    console.error(`Unable to read saved store data for "${key}".`, error);
  }
  return fallback;
}

function isValidFavorites(value) {
  return (
    Array.isArray(value) &&
    value.every((id) => Number.isInteger(id) && productIds.has(id)) &&
    new Set(value).size === value.length
  );
}

function isValidCart(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.entries(value).every(
      ([id, quantity]) =>
        productIds.has(Number(id)) && Number.isInteger(quantity) && quantity > 0
    )
  );
}

function saveStoredState(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Unable to save store data for "${key}".`, error);
  }
}

function getChatReply(message) {
  const query = message.toLowerCase();

  if (/shipping|delivery|deliver|ship/.test(query)) {
    return 'Orders over ₹2,500 qualify for free shipping. For orders below that, shipping is calculated at checkout. Delivery timelines aren’t available in this demo store.';
  }
  if (/offer|discount|sale|coupon|promo|deal/.test(query)) {
    return 'The current offer is buy 2 and get 30% off. Check the offer terms at checkout to confirm which items are included.';
  }
  if (/return|exchange|refund|cancel/.test(query)) {
    return 'I can’t confirm return or exchange eligibility from this demo store. Please check the official Taffy Kids store policy before placing an order.';
  }
  if (/track|order status|my order|where.*order/.test(query)) {
    return 'I can’t look up live orders here. Check the tracking link in your order confirmation, or contact the store team for help.';
  }
  if (/size|sizing|fit|age|measure/.test(query)) {
    return 'Sizing can vary by style, and I don’t have size-chart measurements in this demo. Check the product’s size guide before ordering; if you share the style you like, I can help find it.';
  }
  if (/dress|gown|party|occasion/.test(query)) {
    const dresses = products.filter(
      (product) => product.category === 'Dresses' || product.category === 'Occasionwear'
    );
    return `Here are a few occasion-ready favorites: ${dresses
      .slice(0, 3)
      .map((product) => `${product.name} (${formatPrice(product.price)})`)
      .join(', ')}. Browse them in the Dresses and Occasionwear collections.`;
  }
  if (/top|set|dungaree/.test(query)) {
    const outfits = products.filter((product) => product.category === 'Tops & sets');
    return `Take a look at ${outfits
      .map((product) => `${product.name} (${formatPrice(product.price)})`)
      .join(', ')}.`;
  }
  if (/hello|hi\b|hey\b|help/.test(query)) {
    return 'Hi there! I can help you find outfits, explain the current offer, or answer basic shipping questions. What are you looking for?';
  }
  return 'I’m the Taffy Kids store helper. Ask me about dresses, tops and sets, sizing, shipping, returns, or the current offer. I can’t access live order details.';
}

function Icon({ name, size = 20 }) {
  const paths = {
    search: <><circle cx="10" cy="10" r="7" /><path d="m20 20-4-4" /></>,
    bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    heart: <path d="M20.8 8.6c0 4.5-8.8 10-8.8 10s-8.8-5.5-8.8-10a4.5 4.5 0 0 1 8.8-1.2 4.5 4.5 0 0 1 8.8 1.2Z" />,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    minus: <path d="M5 12h14" />,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    chat: <><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 8 8 0 0 1-3.1-.6L4 20l1.6-4.4a7.5 7.5 0 1 1 14.4-4.1Z" /><path d="M8 11.5h.01M12.5 11.5h.01M17 11.5h.01" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function App() {
  const [category, setCategory] = useState(categories[0]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState(() =>
    readStoredState(favoriteStorageKey, isValidFavorites, [])
  );
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [cart, setCart] = useState(() =>
    readStoredState(cartStorageKey, isValidCart, {})
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutDemoOpen, setCheckoutDemoOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Hi there! Welcome to Taffy Kids. Ask me about our outfits, sizing, shipping, or the current offer.',
    },
  ]);
  const chatMessagesRef = useRef(null);
  const productGridRef = useRef(null);

  useEffect(() => {
    saveStoredState(favoriteStorageKey, favorites);
  }, [favorites]);

  useEffect(() => {
    saveStoredState(cartStorageKey, cart);
  }, [cart]);

  useEffect(() => {
    if (chatOpen && chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
    }
  }, [chatMessages, chatOpen]);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        category === categories[0] || product.category === category;
      const matchesFavorites = !favoritesOnly || favorites.includes(product.id);
      const matchesSearch =
        !query ||
        `${product.name} ${product.category} ${product.color}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesFavorites && matchesSearch;
    });
  }, [category, favorites, favoritesOnly, search]);

  useEffect(() => {
    const grid = productGridRef.current;
    if (!grid) return;

    const cards = grid.querySelectorAll('.product-card:not(.is-visible)');
    if (typeof window.IntersectionObserver !== 'function') {
      cards.forEach((card) => card.classList.add('is-visible'));
      return;
    }

    const observer = new window.IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [visibleProducts]);

  const cartItems = products.filter((product) => cart[product.id]);
  const cartCount = Object.values(cart).reduce((total, quantity) => total + quantity, 0);
  const subtotal = cartItems.reduce(
    (total, product) => total + product.price * cart[product.id],
    0
  );

  const addToCart = (id) => {
    setCart((current) => ({ ...current, [id]: (current[id] || 0) + 1 }));
    setCartOpen(true);
  };

  const updateQuantity = (id, amount) => {
    setCart((current) => {
      const quantity = (current[id] || 0) + amount;
      if (quantity <= 0) {
        const next = { ...current };
        delete next[id];
        return next;
      }
      return { ...current, [id]: quantity };
    });
  };

  const toggleFavorite = (id) => {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((favorite) => favorite !== id)
        : [...current, id]
    );
  };

  const scrollToShop = () =>
    document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });

  const closeCart = () => {
    setCartOpen(false);
    setCheckoutDemoOpen(false);
  };

  const sendChatMessage = (message) => {
    const text = message.trim();
    if (!text) return;

    setChatMessages((current) => [
      ...current,
      { id: `${Date.now()}-user`, sender: 'user', text },
      { id: `${Date.now()}-bot`, sender: 'bot', text: getChatReply(text) },
    ]);
    setChatInput('');
  };

  const handleChatSubmit = (event) => {
    event.preventDefault();
    sendChatMessage(chatInput);
  };

  const handleNewsletterSubmit = (event) => {
    event.preventDefault();
    if (!email.trim()) return;

    setEmail('');
    setSubscribed(true);
  };

  const handleContactSubmit = (event) => {
    event.preventDefault();
    event.currentTarget.reset();
    setContactSubmitted(true);
  };

  return (
    <div className="storefront">
      <div className="announcement" role="region" aria-label="Special offer">
        <div className="announcement-track">
          {announcementCopies.map((copy) => (
            <div className="announcement-group" aria-hidden={copy !== 0} key={copy}>
              <span className="announcement-label">TAFFY TREATS</span>
              <span>buy 2, get 30% off</span>
              <span className="announcement-sparkle" aria-hidden="true">✳</span>
            </div>
          ))}
        </div>
      </div>

      <header className="site-header">
        <button
          className="icon-button mobile-menu-button"
          aria-label="Toggle navigation"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <Icon name="menu" />
        </button>
        <a className="wordmark" href="#home" aria-label="Taffy Kids home">
          taffy<span>kids</span><i aria-hidden="true"></i>
        </a>
        <nav className={`main-nav ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          <a href="#shop" onClick={() => { setCategory(categories[0]); setMobileMenuOpen(false); }}>Shop all</a>
          <a href="#shop" onClick={() => { setCategory('Dresses'); setMobileMenuOpen(false); }}>Dresses</a>
          <a href="#shop" onClick={() => { setCategory('Tops & sets'); setMobileMenuOpen(false); }}>Tops &amp; sets</a>
          <a href="#lookbook" onClick={() => setMobileMenuOpen(false)}>Lookbook</a>
          <a href="#story" onClick={() => setMobileMenuOpen(false)}>Our little story</a>
          <a href="#contact" onClick={() => setMobileMenuOpen(false)}>Contact</a>
        </nav>
        <div className="header-actions">
          <button
            className={`icon-button ${searchOpen ? 'active' : ''}`}
            aria-label={searchOpen ? 'Close search' : 'Search'}
            onClick={() => { setSearchOpen(!searchOpen); setSearch(''); }}
          >
            {searchOpen ? <Icon name="close" /> : <Icon name="search" />}
          </button>
          <button
            className={`icon-button wishlist-button ${favoritesOnly ? 'active' : ''}`}
            aria-label={favoritesOnly ? 'Show all products' : `${favorites.length} saved favorites`}
            aria-pressed={favoritesOnly}
            onClick={() => { setFavoritesOnly((current) => !current); scrollToShop(); }}
          >
            <Icon name="heart" />
          </button>
          <button className="icon-button cart-button" aria-label={`Shopping bag, ${cartCount} items`} onClick={() => setCartOpen(true)}>
            <Icon name="bag" />
            <span className="cart-count">{cartCount}</span>
          </button>
        </div>
      </header>

      {searchOpen && (
        <form className="search-bar" role="search" onSubmit={(event) => { event.preventDefault(); scrollToShop(); }}>
          <Icon name="search" size={19} />
          <input
            autoFocus
            aria-label="Search products"
            placeholder="Search little favorites..."
            value={search}
            onChange={(event) => { setSearch(event.target.value); scrollToShop(); }}
          />
          {search && <button type="button" className="search-clear" onClick={() => setSearch('')}>Clear</button>}
        </form>
      )}

      <main>
        <section className="hero" id="home" aria-label="Taffy Kids new collection">
          <img
            className="hero-image"
            src={publicUrl('/images/city-boy.jpg')}
            alt="Child wearing a denim jacket while exploring the city"
          />
        </section>

        <div className="promise-strip" aria-label="Our promises">
          <span><i></i> Soft on little skin</span>
          <span><i></i> Made for play</span>
          <span><i></i> Hand-me-down happy</span>
          <span><i></i> A little more color</span>
        </div>

        <section className="shop-section section-wrap" id="shop">
          <div className="section-heading">
            <div>
              <span className="eyebrow">FRESH FROM THE TAFFY WORLD</span>
              <h2>Main character <em>fits.</em></h2>
            </div>
            <a className="text-link desktop-shop-link" href="#shop">Shop latest <Icon name="arrow" size={17} /></a>
          </div>
          <div className="shop-toolbar">
            <div className="category-tabs" role="group" aria-label="Filter products by category">
              {categories.map((item) => (
                <button
                  key={item}
                  className={`category-tab ${category === item ? 'selected' : ''}`}
                  onClick={() => setCategory(item)}
                  aria-pressed={category === item}
                >
                  {item}
                </button>
              ))}
            </div>
            <span className="result-count">
              {visibleProducts.length} {favoritesOnly ? 'saved favorites' : 'little favorites'}
            </span>
          </div>
          {visibleProducts.length ? (
            <div className="product-grid" ref={productGridRef}>
              {visibleProducts.map((product) => (
                <article className="product-card" key={product.id}>
                  <div className={`product-image-wrap tone-${product.tone}`}>
                    <img src={imageUrl(product.image)} alt={product.name} loading="lazy" />
                    {product.badge && <span className="product-badge">{product.badge}</span>}
                    <button
                      className={`favorite-button ${favorites.includes(product.id) ? 'is-favorite' : ''}`}
                      aria-label={favorites.includes(product.id) ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
                      aria-pressed={favorites.includes(product.id)}
                      onClick={() => toggleFavorite(product.id)}
                    >
                      <Icon name="heart" size={19} />
                    </button>
                    <button className="quick-add" onClick={() => addToCart(product.id)}>
                      <span>Add to bag</span><Icon name="plus" size={17} />
                    </button>
                  </div>
                  <div className="product-info">
                    <div><h3>{product.name}</h3><span className="product-color">{product.color}</span></div>
                    <span className="product-price">{formatPrice(product.price)}</span>
                  </div>
                  <div className="product-rating"><span aria-label="5 out of 5 stars">★★★★★</span> <small>5.0</small></div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-results">
              <span></span>
              <h3>{favoritesOnly ? 'No saved favorites just yet.' : 'No little favorites found just yet.'}</h3>
              <p>{favoritesOnly ? 'Save a product with the heart button, or browse everything.' : 'Try a different search or have a peek at everything.'}</p>
              <button className="text-link" onClick={() => { setSearch(''); setCategory(categories[0]); setFavoritesOnly(false); }}>See all the good stuff <Icon name="arrow" size={17} /></button>
            </div>
          )}
          <a className="text-link mobile-shop-link" href="#shop">Shop latest <Icon name="arrow" size={17} /></a>
        </section>

        <section className="story-section" id="story">
          <div className="story-image-wrap">
            <img src={imageUrl('photo-1471286174890-9c112ffca5b4', 1100)} alt="A little one out exploring the world" loading="lazy" />
            <span className="story-image-label">MORE MESS. MORE MAGIC.</span>
            <span className="story-sparkle" aria-hidden="true"></span>
          </div>
          <div className="story-copy">
            <span className="eyebrow">A LITTLE ABOUT US</span>
            <h2>Childhood isn't<br />meant to be <em>neat.</em></h2>
            <p>It's grass-stained knees, one-more-story nights, and wearing your favorite shirt three days in a row. We make the kind of clothes that are ready for all of it.</p>
            <a className="text-link" href="#newsletter">Get to know our little world <Icon name="arrow" size={17} /></a>
            <div className="story-signoff">With love &amp; a little bit of sunshine, <span>Team Taffy <i>♡</i></span></div>
          </div>
        </section>

        <section className="lookbook-section section-wrap" id="lookbook" aria-labelledby="lookbook-title">
          <div className="section-heading lookbook-heading">
            <div>
              <span className="eyebrow">LITTLE IDEAS, BIG PERSONALITIES</span>
              <h2 id="lookbook-title">A look for <em>every little moment.</em></h2>
            </div>
            <a className="text-link desktop-shop-link" href="#shop">Find their favorite <Icon name="arrow" size={17} /></a>
          </div>
          <div className="lookbook-grid">
            {lookbookStories.map((story) => (
              <a
                className="lookbook-card"
                href="#shop"
                key={story.title}
                onClick={() => setCategory(story.category)}
                aria-label={`Shop ${story.title}`}
              >
                <img className="lookbook-image" src={publicUrl(story.image)} alt={story.alt} loading="lazy" />
                <span className="lookbook-shade" aria-hidden="true" />
                <span className="lookbook-copy">
                  <span className="lookbook-theme">{story.theme}</span>
                  <span className="lookbook-title">{story.title}</span>
                </span>
                <span className="lookbook-arrow" aria-hidden="true"><Icon name="arrow" size={17} /></span>
              </a>
            ))}
          </div>
        </section>

        <section className="reviews-section section-wrap" aria-labelledby="reviews-title">
          <div className="reviews-heading">
            <span className="eyebrow">KIND WORDS FROM LITTLE-WORLD PEOPLE</span>
            <h2 id="reviews-title">Little things families <em>love.</em></h2>
            <p className="review-disclaimer">Illustrative demo reviews — not verified customer feedback.</p>
          </div>
          <div className="review-grid">
            {sampleReviews.map((review, index) => (
              <article className="review-card" key={review}>
                <span className="review-label">SAMPLE REVIEW</span>
                <span className="review-stars" aria-label="Sample 5 out of 5 stars">★★★★★</span>
                <blockquote>“{review}”</blockquote>
                <span className="review-author">Sample parent {index + 1}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="contact-section" id="contact" aria-labelledby="contact-title">
          <div className="contact-copy">
            <span className="eyebrow">WE'RE ALL EARS</span>
            <h2 id="contact-title">Got a little <em>question?</em></h2>
            <p>Need a hand finding the right look, or just want to say hello? Leave a note in our contact demo.</p>
            <span className="contact-sparkle" aria-hidden="true">✳</span>
          </div>
          <form className="contact-form" aria-label="Contact form demo" onSubmit={handleContactSubmit}>
            <div className="contact-field-row">
              <label htmlFor="contact-name">Your name
                <input id="contact-name" name="name" type="text" autoComplete="name" required />
              </label>
              <label htmlFor="contact-email">Email address
                <input id="contact-email" name="email" type="email" autoComplete="email" required />
              </label>
            </div>
            <label htmlFor="contact-message">Your message
              <textarea id="contact-message" name="message" rows="4" required />
            </label>
            <button type="submit"><span>Try the contact demo</span><Icon name="arrow" size={18} /></button>
            <p id="contact-demo-note">Demo only — your message won’t be saved or sent.</p>
            {contactSubmitted && <p className="contact-confirmation" role="status">Thanks for trying the form. Nothing was saved or sent.</p>}
          </form>
        </section>

        <section className="newsletter-section" id="newsletter">
          <div className="newsletter-mark" aria-hidden="true">✳</div>
          <div className="newsletter-copy">
            <span className="eyebrow">NOTES FROM OUR LITTLE WORLD</span>
            <h2>Good things,<br />coming to your <em>inbox.</em></h2>
            <p>New drops, color-filled ideas, and the occasional little surprise.</p>
          </div>
          {subscribed ? (
            <div className="subscribe-success" role="status"><span>✳</span><strong>Demo signup complete</strong><p>No email was saved or sent. Connect a newsletter service to collect subscribers.</p></div>
          ) : (
            <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
              <label className="visually-hidden" htmlFor="newsletter-email">Your email address</label>
              <input id="newsletter-email" name="email" type="email" autoComplete="email" placeholder="Your email address" aria-describedby="newsletter-demo-note" value={email} onChange={(event) => setEmail(event.target.value)} required />
              <button type="submit"><span>Try the demo</span><Icon name="arrow" size={18} /></button>
              <span id="newsletter-demo-note">Demo only — your email isn’t stored or sent.</span>
            </form>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="wordmark footer-wordmark" href="#home">taffy<span>kids</span><i aria-hidden="true">✳</i></a>
            <p>For the little people<br />who make our world big.</p>
            <span className="footer-spark">Made with a whole lot of love <i>♡</i></span>
          </div>
          <div className="footer-column"><span className="footer-heading">THE GOOD STUFF</span><a href="#shop" onClick={() => setCategory(categories[0])}>Shop all</a><a href="#shop" onClick={() => setCategory('Dresses')}>Dresses</a><a href="#shop" onClick={() => setCategory('Tops & sets')}>Tops &amp; sets</a><a href="#shop" onClick={() => setCategory('Occasionwear')}>Occasionwear</a><a href="#lookbook">Lookbook</a></div>
          <div className="footer-column"><span className="footer-heading">HERE TO HELP</span><a href="#newsletter">Shipping &amp; returns</a><a href="#newsletter">Size guide</a><a href="#contact">Say hello</a><a href="#story">Our little story</a></div>
          <div className="footer-note"><span></span><p>Little clothes for<br />a big, beautiful world.</p></div>
        </div>
        <div className="footer-bottom"><span>© 2025 Taffy Kids. Made for little moments.</span><span>GOOD THINGS GROW HERE <i>✳</i></span><a href="#home">Back to the top ↑</a></div>
      </footer>

      {cartOpen && (
        <div className="drawer-layer">
          <button className="drawer-backdrop" aria-label="Close shopping bag" onClick={closeCart} />
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
            <div className="drawer-header">
              <div><span className="eyebrow">THE GOOD STUFF</span><h2 id="cart-title">Your little bag <span>({cartCount})</span></h2></div>
              <button className="icon-button" aria-label="Close shopping bag" onClick={closeCart}><Icon name="close" /></button>
            </div>
            <div className="shipping-progress">
              <p>{subtotal >= 2500 ? 'You unlocked free shipping! ✳' : `You're ${formatPrice(2500 - subtotal)} away from free shipping`}</p>
              <div><span style={{ width: `${Math.min((subtotal / 2500) * 100, 100)}%` }} /></div>
            </div>
            {cartItems.length ? (
              <>
                <div className="cart-items">
                  {cartItems.map((product) => (
                    <div className="cart-item" key={product.id}>
                      <img src={imageUrl(product.image, 240)} alt={product.name} />
                      <div className="cart-item-details">
                        <div className="cart-item-title"><h3>{product.name}</h3><span>{formatPrice(product.price * cart[product.id])}</span></div>
                        <span className="product-color">{product.color}</span>
                        <div className="quantity-control">
                          <button aria-label={`Remove one ${product.name}`} onClick={() => updateQuantity(product.id, -1)}><Icon name="minus" size={14} /></button>
                          <span>{cart[product.id]}</span>
                          <button aria-label={`Add one ${product.name}`} onClick={() => updateQuantity(product.id, 1)}><Icon name="plus" size={14} /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-footer">
                  <div className="subtotal-row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
                  <p>Shipping and any applicable taxes are calculated at checkout.</p>
                  <button className="checkout-button" onClick={() => setCheckoutDemoOpen(true)}>Continue to demo checkout <Icon name="arrow" size={18} /></button>
                  {checkoutDemoOpen && (
                    <div className="checkout-demo-notice" role="status">
                      <strong>Demo checkout only</strong>
                      <p>No order is submitted and no payment is collected. This storefront isn’t connected to a payment service.</p>
                      <button className="continue-shopping" onClick={() => setCheckoutDemoOpen(false)}>Back to your bag</button>
                    </div>
                  )}
                  <button className="continue-shopping" onClick={closeCart}>Keep on looking around</button>
                </div>
              </>
            ) : (
              <div className="empty-cart">
                <span>♡</span><h3>Your bag's taking a little nap.</h3>
                <p>Let's find something lovely for your little one.</p>
                <button className="button button-dark" onClick={() => { closeCart(); scrollToShop(); }}>Find the good stuff <Icon name="arrow" size={17} /></button>
              </div>
            )}
          </aside>
        </div>
      )}

      {chatOpen && (
        <aside className="chat-panel" aria-label="Taffy Kids chat">
          <div className="chat-header">
            <div className="chat-avatar" aria-hidden="true"><Icon name="chat" size={19} /></div>
            <div className="chat-heading">
              <strong>Little Taffy helper</strong>
              <span><i /> Here to help</span>
            </div>
            <button className="icon-button chat-close" aria-label="Close chat" onClick={() => setChatOpen(false)}>
              <Icon name="close" size={19} />
            </button>
          </div>
          <div className="chat-messages" role="log" aria-live="polite" ref={chatMessagesRef}>
            <span className="chat-today">TAFFY KIDS STORE HELPER</span>
            {chatMessages.map((message) => (
              <div className={`chat-message ${message.sender}`} key={message.id}>
                <p>{message.text}</p>
              </div>
            ))}
            {chatMessages.length === 1 && (
              <div className="chat-suggestions" aria-label="Suggested questions">
                <span>QUICK QUESTIONS</span>
                <button onClick={() => sendChatMessage('Show me dresses')}>Find a dress</button>
                <button onClick={() => sendChatMessage('What are the shipping details?')}>Shipping info</button>
                <button onClick={() => sendChatMessage('What is the current offer?')}>Current offer</button>
                <button onClick={() => sendChatMessage('Help me with sizing')}>Sizing help</button>
              </div>
            )}
          </div>
          <form className="chat-form" onSubmit={handleChatSubmit}>
            <label className="visually-hidden" htmlFor="taffy-chat-input">Write a message</label>
            <input
              id="taffy-chat-input"
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              placeholder="Ask us anything..."
              autoComplete="off"
            />
            <button type="submit" aria-label="Send message" disabled={!chatInput.trim()}>
              <Icon name="send" size={17} />
            </button>
          </form>
          <span className="chat-disclaimer">Automated store helper · No live order access</span>
        </aside>
      )}
      <button
        className={`chat-launcher ${chatOpen ? 'is-open' : ''}`}
        aria-label={chatOpen ? 'Close Taffy Kids chat' : 'Chat with Taffy Kids'}
        aria-expanded={chatOpen}
        onClick={() => setChatOpen(!chatOpen)}
      >
        {chatOpen ? <Icon name="close" size={22} /> : <Icon name="chat" size={23} />}
        {!chatOpen && <span className="chat-launcher-label">Need a hand?</span>}
      </button>
    </div>
  );
}

export default App;
