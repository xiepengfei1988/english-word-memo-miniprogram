import http from "./http";

export function uploadWordExcel(formData) {
  return http.post("/imports/excel", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
}
