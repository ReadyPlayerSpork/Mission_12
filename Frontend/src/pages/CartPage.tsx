import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function formatPrice(price: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

export function CartPage() {
  const { lines, setLineQuantity, removeLine, cartTotal, itemCount } =
    useCart();
  const navigate = useNavigate();

  const continueShopping = () => {
    navigate('/');
  };

  return (
    <div className="container py-4">
      <div className="row mb-3">
        <div className="col">
          <h1 className="h3 mb-0">Shopping cart</h1>
        </div>
        <div className="col-auto">
          <Link to="/" className="btn btn-outline-secondary btn-sm focus-ring">
            Back to books
          </Link>
        </div>
      </div>

      {lines.length === 0 ? (
        <p className="text-body-secondary">Your cart is empty.</p>
      ) : (
        <>
          <div className="table-responsive shadow-sm rounded mb-3">
            <table className="table table-bordered align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th scope="col">Title</th>
                  <th scope="col">Author</th>
                  <th scope="col" className="text-end">
                    Unit price
                  </th>
                  <th
                    scope="col"
                    className="text-end"
                    style={{ width: '7rem' }}
                  >
                    Qty
                  </th>
                  <th scope="col" className="text-end">
                    Subtotal
                  </th>
                  <th scope="col" className="text-end">
                    Remove
                  </th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line) => {
                  const subtotal = line.quantity * line.unitPrice;
                  return (
                    <tr key={line.bookID}>
                      <td>{line.title}</td>
                      <td>{line.author}</td>
                      <td className="text-end">
                        {formatPrice(line.unitPrice)}
                      </td>
                      <td className="text-end">
                        <input
                          type="number"
                          min={1}
                          className="form-control form-control-sm text-end"
                          aria-label={`Quantity for ${line.title}`}
                          value={String(line.quantity)}
                          onChange={(e) => {
                            const n = Number.parseInt(e.target.value, 10);
                            if (Number.isFinite(n) && n >= 1) {
                              setLineQuantity(line.bookID, n);
                            }
                          }}
                        />
                      </td>
                      <td className="text-end">{formatPrice(subtotal)}</td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger focus-ring"
                          onClick={() => removeLine(line.bookID)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan={4} className="text-end">
                    Total ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                  </th>
                  <th className="text-end">{formatPrice(cartTotal)}</th>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}

      <div className="d-flex flex-wrap gap-2">
        {/* Bootstrap focus-ring: strong focus outline on primary return action (keyboard users). */}
        <button
          type="button"
          className="btn btn-primary focus-ring"
          onClick={continueShopping}
        >
          Continue shopping
        </button>
      </div>
    </div>
  );
}
