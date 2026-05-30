import axios from 'axios';

let accessToken = null;
let refreshPromise = null;

export function setAccessToken(token) { accessToken = token; }
export function getAccessToken() { return accessToken; }

const api = axios.create({ baseURL: '/api', withCredentials: true });

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      if (!refreshPromise) {
        refreshPromise = axios
          .post('/api/auth/refresh', {}, { withCredentials: true })
          .then((r) => { accessToken = r.data.accessToken; })
          .catch(() => { accessToken = null; })
          .finally(() => { refreshPromise = null; });
      }
      await refreshPromise;
      if (accessToken) {
        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
