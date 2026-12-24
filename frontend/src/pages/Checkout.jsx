import { useState } from "react";
import { Link } from "react-router-dom";
import { SimpleNavbar } from "../components/Navbar.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api, thumbUrl } from "../api.js";

const PHONE = /^\+?[\d\s-]{7,20}$/;

export default function Checkout() {
  const { items, subtotal, shipping, total, clearCart } = useCart();
  const { user } = useAuth();
  const [form, setForm] = useState({
    firstName: user?.fullName.split(" ")[0] ?? "",
    lastName: user?.fullName.split(" ").slice(1).join(" ") ?? "",
    email: user?.email ?? "",
    phone: "", address: "", city: "", postalCode: "", payment: "COD",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(null);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    ["firstName", "lastName", "address", "city", "postalCode"].forEach((k) => {
      if (!form[k].trim()) e[k] = "Required";
    });
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email";
    if (!PHONE.test(form.phone.trim())) e.phone = "Enter a valid phone number";
    return e;
  };

  const placeOrder = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    setServerError("");
    if (Object.keys(e).length) return;

    setBusy(true);
    try {
      // only product ids and quantities are sent; the server prices the order
      const created = await api.placeOrder({
        firstName: form.firstName, lastName: form.lastName, email: form.email,
        phone: form.phone, address: form.address, city: form.city,
        postalCode: form.postalCode, paymentMethod: form.payment,
        items: items.map((i) => ({ productId: i.id, quantity: i.qty })),
      });
      clearCart();
      setOrder(created);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const field = (name, label, type = "text", placeholder = "", cols = "") => (
    <div className={`${cols} mb-3`}>
      <label className="form-label">{label}</label>
      <input
        type={type}
        name={name}
        value={form[name]}
        onChange={set}
        placeholder={placeholder}
        className={`form-control ${errors[name] ? "is-invalid" : ""}`}
      />
      {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
    </div>
  );

  if (order)
    return (
      <>
        <SimpleNavbar to="/" icon="bi-house" label="Home" />
        <section className="py-5 checkout-section">
          <div className="container text-center py-5">
            <i className="bi bi-check-circle text-success" style={{ fontSize: 64 }}></i>
            <h1 className="mt-3">Order Placed!</h1>
            <p className="text-muted">
              Thank you, {order.firstName}. Your order <strong>#{order.id}</strong> is confirmed.
              <br />
              Total: <strong>${order.total}</strong> ({order.paymentMethod === "COD" ? "Cash on Delivery" : "Card"})
            </p>
            <div className="d-flex gap-2 justify-content-center mt-3">
              <Link to="/orders" className="btn btn-dark">View My Orders</Link>
              <Link to="/" className="btn btn-outline-dark">Continue Shopping</Link>
            </div>
          </div>
        </section>
      </>
    );

  if (items.length === 0)
    return (
      <>
        <SimpleNavbar to="/cart" icon="bi-cart" label="Back to Cart" />
        <section className="py-5 checkout-section">
          <div className="container text-center py-5">
            <h4>Your cart is empty</h4>
            <Link to="/#products" className="btn btn-dark mt-3">Browse Products</Link>
          </div>
        </section>
      </>
    );

  if (!user)
    return (
      <>
        <SimpleNavbar to="/cart" icon="bi-cart" label="Back to Cart" />
        <section className="py-5 checkout-section">
          <div className="container text-center py-5">
            <i className="bi bi-person-lock fs-1 text-muted"></i>
            <h4 className="mt-3">Please log in to place your order</h4>
            <p className="text-muted">Your cart will be saved.</p>
            <div className="d-flex gap-2 justify-content-center">
              <Link to="/login" state={{ from: "/checkout" }} className="btn btn-dark">Login</Link>
              <Link to="/signup" state={{ from: "/checkout" }} className="btn btn-outline-dark">Create Account</Link>
            </div>
          </div>
        </section>
      </>
    );

  return (
    <>
      <SimpleNavbar to="/cart" icon="bi-cart" label="Back to Cart" />

      <section className="py-5 checkout-section">
        <div className="container">
          <div className="text-center mb-5">
            <p className="section-label">FINAL STEP</p>
            <h1>Checkout</h1>
            <p className="text-muted">Complete your information to place your order.</p>
          </div>

          <form className="row g-4" onSubmit={placeOrder} noValidate>
            <div className="col-lg-7">
              <div className="checkout-card">
                {serverError && <div className="alert alert-danger">{serverError}</div>}

                <h4 className="mb-4"><i className="bi bi-person"></i> Customer Information</h4>
                <div className="row">
                  {field("firstName", "First Name", "text", "First name", "col-md-6")}
                  {field("lastName", "Last Name", "text", "Last name", "col-md-6")}
                </div>
                {field("email", "Email Address", "email", "example@email.com")}
                {field("phone", "Phone Number", "tel", "+92 300 1234567")}

                <h4 className="mt-5 mb-4"><i className="bi bi-geo-alt"></i> Delivery Address</h4>
                {field("address", "Address", "text", "Street address")}
                <div className="row">
                  {field("city", "City", "text", "City", "col-md-6")}
                  {field("postalCode", "Postal Code", "text", "Postal code", "col-md-6")}
                </div>

                <h4 className="mt-5 mb-4"><i className="bi bi-credit-card"></i> Payment Method</h4>
                <label className="payment-option d-block">
                  <input type="radio" name="payment" value="COD"
                    checked={form.payment === "COD"} onChange={set} />
                  <strong>Cash on Delivery</strong>
                  <small className="d-block text-muted">Pay when your order arrives.</small>
                </label>
                <label className="payment-option d-block">
                  <input type="radio" name="payment" value="CARD"
                    checked={form.payment === "CARD"} onChange={set} />
                  <strong>Credit / Debit Card</strong>
                  <small className="d-block text-muted">Secure online payment.</small>
                </label>

                <button type="submit" className="btn btn-dark w-100 py-3 mt-4" disabled={busy}>
                  {busy ? "Placing order..." : <>Place Order <i className="bi bi-check-circle"></i></>}
                </button>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="checkout-card">
                <h4>Order Summary</h4>
                {items.map((i) => (
                  <div className="checkout-product" key={i.id}>
                    <img src={thumbUrl(i.imageUrl)} alt={i.name} />
                    <div>
                      <strong>{i.name}</strong>
                      <p>Quantity: {i.qty}</p>
                    </div>
                    <strong>${i.price * i.qty}</strong>
                  </div>
                ))}
                <hr />
                <div className="d-flex justify-content-between mb-3">
                  <span>Subtotal</span><strong>${subtotal}</strong>
                </div>
                <div className="d-flex justify-content-between mb-3">
                  <span>Shipping</span><strong>${shipping}</strong>
                </div>
                <div className="d-flex justify-content-between fs-5">
                  <strong>Total</strong><strong>${total}</strong>
                </div>
              </div>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
