import { get, post } from "../utils/request";

export function fetchBookList() {
  return get("/books/admin/list");
}

export function fetchBookUnits(params) {
  return get("/books/units", params);
}

export function createBook(data) {
  return post("/books/admin/create", data);
}

export function updateBook(bookId, data) {
  return post(`/books/admin/update/${bookId}`, data);
}

export function deleteBook(bookId) {
  return post(`/books/admin/delete/${bookId}`);
}

export function sortBooks(ids) {
  return post("/books/admin/sort", { ids });
}
