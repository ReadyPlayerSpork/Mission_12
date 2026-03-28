/** One line in the shopping cart (price snapshot from when the book was added). */
export interface CartLine {
  bookID: number;
  title: string;
  author: string;
  unitPrice: number;
  quantity: number;
}
