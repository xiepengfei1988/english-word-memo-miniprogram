﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿import http from "../api/http";

export function get(url, params) {
  return http.get(url, { params });
}

export function post(url, data) {
  return http.post(url, data);
}

export function postFile(url, formData) {
  return http.post(url, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
}

export function del(url) {
  return http.delete(url);
}
