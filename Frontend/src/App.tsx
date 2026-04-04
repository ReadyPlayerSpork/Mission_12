import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { BookListPage } from './pages/BookListPage';
import { CartPage } from './pages/CartPage';
import { AdminBooksPage } from './pages/AdminBooksPage';

/** Root component: CartProvider gives every route access to the shared cart context. */
function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <nav className="navbar navbar-expand navbar-light bg-white border-bottom shadow-sm">
          <div className="container">
            <Link className="navbar-brand focus-ring" to="/">
              Online Bookstore
            </Link>
            <div className="navbar-nav ms-auto gap-2 flex-row">
              <Link className="nav-link focus-ring" to="/">
                Books
              </Link>
              <Link className="nav-link focus-ring" to="/cart">
                Cart
              </Link>
              <Link className="nav-link focus-ring" to="/adminbooks">
                Admin
              </Link>
            </div>
          </div>
        </nav>
        {/* Each Route swaps the displayed page; the cart state persists via Context. */}
        <main className="min-vh-100 bg-light">
          <Routes>
            <Route path="/" element={<BookListPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/adminbooks" element={<AdminBooksPage />} />
          </Routes>
        </main>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
