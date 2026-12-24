import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, setToken, setUnauthorizedHandler } from "../api.js";

const AuthContext = createContext(null);
const USER_KEY = "luma-user";

const readUser = () => {
  try {
    return getToken() ? JSON.parse(localStorage.getItem(USER_KEY)) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  const store = (u) => {
    if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
    else localStorage.removeItem(USER_KEY);
    setUser(u);
  };

  const logout = () => {
    setToken(null);
    store(null);
  };

  // An expired or invalid token logs the user out
  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (getToken()) api.me().then(store).catch(() => {});
  }, []);

  const login = async ({ email, password }) => {
    const data = await api.login({ email, password });
    setToken(data.accessToken);
    store(data.user);
  };

  const signup = async ({ fullName, email, password }) => {
    await api.register({ fullName, email, password });
    await login({ email, password });
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
