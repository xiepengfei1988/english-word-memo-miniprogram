import { get, postFile, del } from "../utils/request";

export function fetchResourceList(params) {
  return get("/resources/list", params);
}

export function uploadResources(files) {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));
  return postFile("/resources/upload", formData);
}

export function deleteResource(id) {
  return del(`/resources/${id}`);
}
