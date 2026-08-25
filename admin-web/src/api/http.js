import axios from "axios";
import { envConfig } from "../config/env";
import { getToken } from "../utils/storage";

const http = axios.create({
  baseURL: envConfig.apiBaseUrl,
  timeout: 10000
});

http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error)
);

export default http;
