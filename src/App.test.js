import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  window.localStorage.clear();
});

test('renders the Taffy Kids storefront', () => {
  render(<App />);

  expect(screen.getByRole('link', { name: /taffy kids home/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /main character fits/i })).toBeInTheDocument();
  const offer = screen.getByRole('region', { name: 'Special offer' });
  expect(offer.querySelectorAll('.announcement-group:not([aria-hidden="true"])')).toHaveLength(1);
  expect(offer).toHaveTextContent('TAFFY TREATS');
  expect(offer.querySelector('.announcement-group:not([aria-hidden="true"])')).toHaveTextContent('buy 2, get 30% off');
  expect(offer).not.toHaveTextContent('buy 3');
});

test('shows the lookbook, sample reviews, and contact section', () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: /a look for every little moment/i })).toBeInTheDocument();
  expect(screen.getByText(/illustrative demo reviews — not verified customer feedback/i)).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /got a little question/i })).toBeInTheDocument();
  expect(
    within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', {
      name: 'Lookbook',
    })
  ).toHaveAttribute('href', '#lookbook');
});

test('filters products by category', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'Dresses', exact: true }));

  expect(screen.getByRole('heading', { name: 'Rose Garden Party Dress' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Mint Garden Party Dress' })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'The Bow Edit Top' })).not.toBeInTheDocument();
});

test('reveals product cards individually as they enter the shop viewport', () => {
  const originalObserver = window.IntersectionObserver;
  let onIntersect;
  const observe = jest.fn();
  const unobserve = jest.fn();
  const disconnect = jest.fn();
  window.IntersectionObserver = jest.fn((callback) => {
    onIntersect = callback;
    return { observe, unobserve, disconnect };
  });

  try {
    const { container } = render(<App />);
    const cards = container.querySelectorAll('.product-card');

    expect(observe).toHaveBeenCalledTimes(cards.length);
    expect(cards[0]).not.toHaveClass('is-visible');

    onIntersect([{ isIntersecting: true, target: cards[0] }]);

    expect(cards[0]).toHaveClass('is-visible');
    expect(cards[1]).not.toHaveClass('is-visible');
    expect(unobserve).toHaveBeenCalledWith(cards[0]);
  } finally {
    window.IntersectionObserver = originalObserver;
  }
});

test('adds a product to the shopping bag and updates its quantity', () => {
  render(<App />);

  const product = screen.getByRole('heading', { name: 'Rose Garden Party Dress' }).closest('article');
  fireEvent.click(within(product).getByRole('button', { name: /add to bag/i }));

  expect(screen.getByRole('dialog', { name: /your little bag/i })).toBeInTheDocument();
  expect(within(screen.getByRole('dialog')).getByRole('heading', { name: 'Rose Garden Party Dress' })).toBeInTheDocument();
  expect(within(screen.getByRole('dialog')).getByText('₹1,699', { selector: 'strong' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /add one rose garden party dress/i }));
  expect(within(screen.getByRole('dialog')).getByText('₹3,398', { selector: 'strong' })).toBeInTheDocument();
});

test('restores cart and favorites from browser storage', () => {
  window.localStorage.setItem('taffy-kids:cart', JSON.stringify({ 1: 2 }));
  window.localStorage.setItem('taffy-kids:favorites', JSON.stringify([1]));
  render(<App />);

  expect(screen.getByRole('button', { name: '1 saved favorites' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Shopping bag, 2 items' }));
  expect(
    within(screen.getByRole('dialog')).getByRole('heading', { name: 'Rose Garden Party Dress' })
  ).toBeInTheDocument();
  expect(window.localStorage.getItem('taffy-kids:cart')).toBe(JSON.stringify({ 1: 2 }));
});

test('shows only saved products when the favorites filter is selected', () => {
  render(<App />);
  const product = screen.getByRole('heading', { name: 'Rose Garden Party Dress' }).closest('article');
  fireEvent.click(within(product).getByRole('button', { name: /add .* to favorites/i }));
  document.getElementById('shop').scrollIntoView = jest.fn();
  fireEvent.click(screen.getByRole('button', { name: '1 saved favorites' }));

  expect(screen.getByRole('heading', { name: 'Rose Garden Party Dress' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'The Bow Edit Top' })).not.toBeInTheDocument();
});

test('explains that demo checkout does not place an order or collect payment', () => {
  render(<App />);
  const product = screen.getByRole('heading', { name: 'Rose Garden Party Dress' }).closest('article');
  fireEvent.click(within(product).getByRole('button', { name: /add to bag/i }));
  fireEvent.click(screen.getByRole('button', { name: /continue to demo checkout/i }));

  expect(screen.getByRole('status')).toHaveTextContent(/no order is submitted and no payment is collected/i);
});

test('clarifies that the newsletter signup is local to the demo', () => {
  render(<App />);
  fireEvent.change(screen.getByRole('textbox', { name: 'Your email address' }), {
    target: { value: 'shopper@example.com' },
  });
  fireEvent.click(screen.getByRole('button', { name: /try the demo/i }));

  expect(screen.getByRole('status')).toHaveTextContent(/no email was saved or sent/i);
  expect(window.localStorage.getItem('taffy-kids:newsletter')).toBeNull();
});

test('explains that the contact demo does not save or send messages', () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Taylor' } });
  fireEvent.change(screen.getByLabelText('Email address'), {
    target: { value: 'shopper@example.com' },
  });
  fireEvent.change(screen.getByLabelText('Your message'), {
    target: { value: 'Can you help me choose a size?' },
  });
  fireEvent.submit(screen.getByRole('form', { name: 'Contact form demo' }));

  expect(screen.getByRole('status')).toHaveTextContent(/nothing was saved or sent/i);
  expect(screen.getByLabelText('Your name')).toHaveValue('');
  expect(screen.getByLabelText('Email address')).toHaveValue('');
  expect(screen.getByLabelText('Your message')).toHaveValue('');
  expect(window.localStorage.getItem('taffy-kids:contact')).toBeNull();
});

test('answers a quick question in the Taffy Kids chat', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'Chat with Taffy Kids' }));
  expect(screen.getByRole('complementary', { name: 'Taffy Kids chat' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Shipping info' }));

  expect(screen.getByText(/orders over ₹2,500 qualify for free shipping/i)).toBeInTheDocument();
});

test('recommends products when a shopper asks for dresses', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'Chat with Taffy Kids' }));
  fireEvent.click(screen.getByRole('button', { name: 'Find a dress' }));

  expect(screen.getByText(/Rose Garden Party Dress \(₹1,699\)/)).toBeInTheDocument();
  expect(screen.getByText(/Mint Garden Party Dress \(₹1,499\)/)).toBeInTheDocument();
});

test('uses a unique image for each product card', () => {
  const { container } = render(<App />);
  const productImages = Array.from(container.querySelectorAll('.product-card img')).map(
    (image) => image.getAttribute('src')
  );

  expect(new Set(productImages).size).toBe(productImages.length);
});

test('keeps the hero photo static', () => {
  const { container } = render(<App />);
  const heroPhotos = container.querySelectorAll('.hero-image');

  expect(heroPhotos).toHaveLength(1);
  expect(heroPhotos[0]).toHaveAttribute('src', '/images/city-boy.jpg');
});
