import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

test('renders the Taffy Kids storefront', () => {
  render(<App />);

  expect(screen.getByRole('link', { name: /taffy kids home/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /main character fits/i })).toBeInTheDocument();
  const offer = screen.getByRole('region', { name: 'Special offer' });
  expect(offer.querySelectorAll('.announcement-group:not([aria-hidden="true"])')).toHaveLength(1);
  expect(offer.querySelector('.announcement-group:not([aria-hidden="true"])')).toHaveTextContent('buy 2, get 30% off');
  expect(offer).not.toHaveTextContent('buy 3');
});

test('filters products by category', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'Dresses', exact: true }));

  expect(screen.getByRole('heading', { name: 'Rose Garden Party Dress' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Mint Garden Party Dress' })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'The Bow Edit Top' })).not.toBeInTheDocument();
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
  expect(heroPhotos[0]).toHaveAttribute('src', '/images/garden-outfit.jpg');
});
