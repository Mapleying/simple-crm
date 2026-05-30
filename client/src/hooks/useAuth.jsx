import { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, register as apiRegister, logout as apiLogout, getMe } from '../api/auth.js';
import { setAccessToken } from '../api/client.js';
import axios from 'axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = loading

  useEffect(() => {
    axios.post('/api/auth/refresh', {}, { withCredentials: true })
      .then(r => {
        setAccessToken(r.data.accessToken);
        return getMe();
      })
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  async function login(email, password) {
    const u = await apiLogin(email, password);
    setUser(u);
  }

  async function register(name, email, password) {
    const u = await apiRegister(name, email, password);
    setUser(u);
  }

  async function logout() {
    await apiLogout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
