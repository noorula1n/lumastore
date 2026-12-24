import { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { SHIPPING } from "../data/content.js";

const CartContext = createContext(null);
const KEY = "luma-cart-v2";

function reducer(items, action) {
  switch (action.type) {
    case "add": {
      const found = items.find((i) => i.id === action.product.id);
      if (found)
        return items.map((i) => (i.id === found.id ? { ...i, qty: Math.min(99, i.qty + 1) } : i));
      return [...items, { ...action.product, qty: 1 }];
    }
    case "setQty":
      return items.map((i) =>
        i.id === action.id ? { ...i, qty: Math.min(99, Math.max(1, action.qty)) } : i
      );
    case "remove":
      return items.filter((i) => i.id !== action.id);
    case "clear":
      return [];
    default:
      return items;
  }
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, [], load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo(() => {
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping = items.length ? SHIPPING : 0;
    return {
      items,
      count: items.reduce((s, i) => s + i.qty, 0),
      subtotal,
      shipping,
      total: subtotal + shipping,
      addToCart: (product) => dispatch({ type: "add", product }),
      setQty: (id, qty) => dispatch({ type: "setQty", id, qty }),
      removeItem: (id) => dispatch({ type: "remove", id }),
      clearCart: () => dispatch({ type: "clear" }),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
