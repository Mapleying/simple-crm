import api, { setAccessToken } from './client.js';

export async function login(email, password) {
  const res = await api.post('/auth/login', { email, password });
  setAccessToken(res.data.accessToken);
  return res.data.user;
}

export async function register(name, email, password) {
  const res = await api.post('/auth/register', { name, email, password });
  setAccessToken(res.data.accessToken);
  return res.data.user;
}

export async function logout() {
  await api.post('/auth/logout');
  setAccessToken(null);
}

export async function getMe() {
  const res = await api.get('/auth/me');
  return res.data;
}
