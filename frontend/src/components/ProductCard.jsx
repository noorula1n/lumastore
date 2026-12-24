import { useState } from "react";
import { useCart } from "../context/CartContext.jsx";
import Stars from "./Stars.jsx";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="product-card">
      <div className="product-img">
        {product.badge && (
          <span className={`badge ${product.badgeClass}`}>{product.badge}</span>
        )}
        <img src={product.imageUrl} alt={product.name} />
      </div>

      <div className="p-3">
        <small className="text-muted">{product.category}</small>
        <h5 className="mt-1">{product.name}</h5>
        <Stars rating={product.rating} />

        <div className="d-flex justify-content-between align-items-center mt-3">
          <strong>${product.price}</strong>
          <button className="btn btn-sm btn-dark" onClick={handleAdd}>
            {added ? "Added ✓" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
