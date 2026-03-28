import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function formatPrice(price: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

/** Compact cart preview on the catalog page (grid column). */
export function CartSummary() {
  const { itemCount, cartTotal } = useCart();

  return (
    <div className="card border-primary h-100">
      <div className="card-body d-flex flex-column justify-content-center">
        <h2 className="h6 card-title text-primary mb-2">Cart summary</h2>
        <p className="mb-2 small">
          <strong>{itemCount}</strong> {itemCount === 1 ? 'item' : 'items'} ·{' '}
          <span className="text-body">{formatPrice(cartTotal)}</span>
        </p>
        {/* Bootstrap focus-ring: keyboard-visible focus on the cart call-to-action */}
        <Link
          to="/cart"
          className="btn btn-primary btn-sm align-self-start focus-ring"
        >
          View cart
        </Link>
      </div>
    </div>
  );
}
