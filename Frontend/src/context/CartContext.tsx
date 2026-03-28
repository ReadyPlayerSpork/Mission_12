import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Book } from '../types/book';
import type { CartLine } from '../types/cart';

const CART_STORAGE_KEY = 'bookstore_cart';

type CartContextValue = {
  lines: CartLine[];
  addBook: (book: Book, quantity: number) => void;
  setLineQuantity: (bookID: number, quantity: number) => void;
  removeLine: (bookID: number) => void;
  itemCount: number;
  cartTotal: number;
};

/** React Context keeps the cart accessible from any component without prop drilling. */
const CartContext = createContext<CartContextValue | null>(null);

/** Hydrate cart lines from sessionStorage so the cart survives page navigation. */
function loadLinesFromSession(): CartLine[] {
  try {
    const raw = sessionStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed as CartLine[];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => loadLinesFromSession());

  useEffect(() => {
    sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  // Use find() to check if book already exists; merge quantity if so.
  const addBook = useCallback((book: Book, quantity: number) => {
    if (quantity < 1) {
      return;
    }
    setLines((prev) => {
      const existing = prev.find((l) => l.bookID === book.bookID);
      if (existing) {
        return prev.map((l) =>
          l.bookID === book.bookID
            ? { ...l, quantity: l.quantity + quantity }
            : l
        );
      }
      return [
        ...prev,
        {
          bookID: book.bookID,
          title: book.title,
          author: book.author,
          unitPrice: book.price,
          quantity,
        },
      ];
    });
  }, []);

  const setLineQuantity = useCallback((bookID: number, quantity: number) => {
    if (quantity < 1) {
      setLines((prev) => prev.filter((l) => l.bookID !== bookID));
      return;
    }
    setLines((prev) =>
      prev.map((l) => (l.bookID === bookID ? { ...l, quantity } : l))
    );
  }, []);

  // filter() keeps every line except the one being removed.
  const removeLine = useCallback((bookID: number) => {
    setLines((prev) => prev.filter((l) => l.bookID !== bookID));
  }, []);

  // reduce() aggregates all lines into a single count / dollar total.
  const itemCount = useMemo(
    () => lines.reduce((sum, l) => sum + l.quantity, 0),
    [lines]
  );

  const cartTotal = useMemo(
    () => lines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0),
    [lines]
  );

  const value = useMemo(
    () => ({
      lines,
      addBook,
      setLineQuantity,
      removeLine,
      itemCount,
      cartTotal,
    }),
    [lines, addBook, setLineQuantity, removeLine, itemCount, cartTotal]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components -- hook paired with CartProvider for this assignment
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
