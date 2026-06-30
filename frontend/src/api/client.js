import axios from 'axios';

export const API_BASE =
  import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

/* =========================
   AXIOS CLIENT
========================= */

const client = axios.create({
  baseURL: API_BASE,
});

/* =========================
   TOKEN HELPERS
========================= */

export function setTokens(tokens) {
  if (tokens?.access) {
    localStorage.setItem('accessToken', tokens.access);
  } else {
    localStorage.removeItem('accessToken');
  }

  if (tokens?.refresh) {
    localStorage.setItem('refreshToken', tokens.refresh);
  }
}

export function clearTokens() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
}

export function getAccessToken() {
  return localStorage.getItem('accessToken');
}

export function getRefreshToken() {
  return localStorage.getItem('refreshToken');
}

/* =========================
   REQUEST INTERCEPTOR
========================= */

client.interceptors.request.use((config) => {
  const token = getAccessToken();

  config.headers = config.headers || {};

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

/* =========================
   RESPONSE INTERCEPTOR
========================= */

let refreshPromise = null;

client.interceptors.response.use(
  (res) => res,
  async (error) => {
    const { config, response } = error;

    const refreshToken = getRefreshToken();

    if (
      !response ||
      response.status !== 401 ||
      config._retry ||
      !refreshToken
    ) {
      return Promise.reject(error);
    }

    config._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = client
          .post('/users/token/refresh/', {
            refresh: refreshToken,
          })
          .then((res) => {
            setTokens({ access: res.data.access });
            return res.data.access;
          })
          .catch((err) => {
            clearTokens();
            throw err;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccess = await refreshPromise;

      config.headers.Authorization = `Bearer ${newAccess}`;

      return client(config);
    } catch (err) {
      return Promise.reject(err);
    }
  }
);

export default client;