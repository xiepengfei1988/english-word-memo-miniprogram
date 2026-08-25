﻿﻿﻿﻿import { get, post } from "../utils/request";

export function login(payload) {
  return post("/users/login", payload);
}

export function fetchProfile() {
  return get("/users/profile");
}
