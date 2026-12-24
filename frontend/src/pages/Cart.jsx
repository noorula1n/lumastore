import { Link } from "react-router-dom";
import { SimpleNavbar } from "../components/Navbar.jsx";
import { useCart } from "../context/CartContext.jsx";
import { thumbUrl } from "../api.js";

export default function Cart() {
  const { items, subtotal, shipping, total, setQty, removeItem } = useCart();

  return (
    <>
      <SimpleNavbar to="/" icon="bi-arrow-left" label="Continue Shopping" />

      <section className="py-5 cart-section">
        <div className="container">
          <div className="mb-5">
            <p className="section-label">SHOPPING BAG</p>
            <h1>Your Cart</h1>
            <p className="text-muted">Review and edit your selected products.</p>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-bag fs-1 text-muted"></i>
              <h4 className="mt-3">Your cart is empty</h4>
              <Link to="/#products" className="btn btn-dark mt-3">Browse Products</Link>
            </div>
          ) : (
            <div className="row g-4">
              <div className="col-lg-8">
                {items.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <img src={thumbUrl(item.imageUrl)} alt={item.name} />

                    <div className="cart-details">
                      <small className="text-muted">{item.category}</small>
                      <h5>{item.name}</h5>
                      <p>${item.price}</p>

                      <div className="quantity">
                        <button
                          className="btn btn-outline-dark btn-sm"
                          disabled={item.qty <= 1}
                          onClick={() => setQty(item.id, item.qty - 1)}
                        >−</button>
                        <input type="text" value={item.qty} readOnly />
                        <button
                          className="btn btn-outline-dark btn-sm"
                          onClick={() => setQty(item.id, item.qty + 1)}
                        >+</button>
                      </div>
                    </div>

                    <div className="cart-price">
                      <strong>${item.price * item.qty}</strong>
                      <button
                        className="btn btn-sm text-danger mt-3"
                        onClick={() => removeItem(item.id)}
                      >
                        <i className="bi bi-trash"></i> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="col-lg-4">
                <div className="summary-card">
                  <h4>Order Summary</h4>
                  <div className="d-flex justify-content-between mt-4">
                    <span>Subtotal</span><strong>${subtotal}</strong>
                  </div>
                  <div className="d-flex justify-content-between mt-3">
                    <span>Shipping</span><strong>${shipping}</strong>
                  </div>
                  <hr />
                  <div className="d-flex justify-content-between">
                    <strong>Total</strong><strong>${total}</strong>
                  </div>

                  <Link to="/checkout" className="btn btn-dark w-100 mt-4 py-3">
                    Proceed to Checkout <i className="bi bi-arrow-right"></i>
                  </Link>

                  <div className="text-center mt-3">
                    <small className="text-muted">
                      <i className="bi bi-shield-check"></i> Secure Checkout
                    </small>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
