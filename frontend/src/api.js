// All communication with the NestJS backend goes through this file.
const BASE = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "luma-token";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => (onUnauthorized = fn);

// Backend replies { success, data, requestId }; this returns just `data`.
export async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Cannot reach the server. Is the backend running?", 0);
  }

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token && auth) onUnauthorized();
    const message = Array.isArray(json?.message)
      ? json.message.join(", ")
      : json?.message || "Something went wrong";
    throw new ApiError(message, res.status);
  }
  return json?.data;
}

export const api = {
  products: () => request("/products", { auth: false }),
  register: (body) => request("/auth/register", { method: "POST", body, auth: false }),
  login: (body) => request("/auth/login", { method: "POST", body, auth: false }),
  me: () => request("/auth/me"),
  placeOrder: (body) => request("/orders", { method: "POST", body }),
  myOrders: () => request("/orders"),
  cancelOrder: (id) => request(`/orders/${id}/cancel`, { method: "POST" }),
};

// Product images are stored once (600px); the cart uses a smaller version.
export const thumbUrl = (url) => (url ? url.replace("w=600", "w=300") : "");
