export interface Book {
  bookID: number;
  title: string;
  author: string;
  publisher: string;
  isbn: string;
  classification: string;
  category: string;
  pageCount: number;
  price: number;
}

export interface BooksPage {
  totalCount: number;
  page: number;
  pageSize: number;
  books: Book[];
}
