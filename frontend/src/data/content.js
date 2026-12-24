// Static page content (products now come from the database via the API).
export const categories = [
  { icon: "bi-handbag", title: "Fashion", text: "Modern clothing and accessories." },
  { icon: "bi-house-heart", title: "Home", text: "Beautiful items for your home." },
  { icon: "bi-stars", title: "Beauty", text: "Products for your everyday routine." },
];

export const reviews = [
  { name: "Ayesha Khan", rating: 5, text: "The quality was excellent and the products looked exactly like the pictures." },
  { name: "Hamza Ali", rating: 5, text: "Very clean shopping experience. I really liked the sneakers and watch." },
  { name: "Sara Ahmed", rating: 4, text: "Beautiful products and reasonable prices. I would shop here again." },
];

// Display only. The server calculates the real shipping and total when an order is placed.
export const SHIPPING = 10;
