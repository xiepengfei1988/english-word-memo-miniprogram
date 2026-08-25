import { get, post } from "../utils/request";

export function fetchWordList(params) {
  return get("/words/admin/list", params);
}

export function createWord(data) {
  return post("/words/admin/create", data);
}

export function updateWord(wordId, data) {
  return post(`/words/admin/update/${wordId}`, data);
}

export function deleteWord(wordId) {
  return post(`/words/admin/delete/${wordId}`);
}

export function batchDeleteWords(ids) {
  return post("/words/admin/batch-delete", { ids });
}

export function sortWords(ids) {
  return post("/words/admin/sort", { ids });
}
