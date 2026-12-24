import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SimpleNavbar } from "../components/Navbar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api.js";

const BADGE = {
  PENDING: "bg-warning text-dark",
  PROCESSING: "bg-info text-dark",
  SHIPPED: "bg-primary",
  DELIVERED: "bg-success",
  CANCELLED: "bg-secondary",
};

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    api.myOrders()
      .then((data) => {
        setOrders(data);
        setStatus("ready");
      })
      .catch((err) => {
        setError(err.message);
        setStatus("error");
      });
  }, [user]);

  const cancel = async (id) => {
    try {
      const updated = await api.cancelOrder(id);
      setOrders((list) => list.map((o) => (o.id === id ? updated : o)));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <>
      <SimpleNavbar to="/" icon="bi-arrow-left" label="Continue Shopping" />

      <section className="py-5 cart-section">
        <div className="container">
          <div className="mb-5">
            <p className="section-label">ACCOUNT</p>
            <h1>My Orders</h1>
          </div>

          {!user ? (
            <div className="text-center py-5">
              <h4>Please log in to see your orders</h4>
              <Link to="/login" state={{ from: "/orders" }} className="btn btn-dark mt-3">Login</Link>
            </div>
          ) : status === "loading" ? (
            <div className="text-center py-5"><div className="spinner-border"></div></div>
          ) : status === "error" ? (
            <p className="text-danger text-center py-5">{error}</p>
          ) : orders.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-receipt fs-1 text-muted"></i>
              <h4 className="mt-3">No orders yet</h4>
              <Link to="/#products" className="btn btn-dark mt-3">Start Shopping</Link>
            </div>
          ) : (
            orders.map((o) => (
              <div className="checkout-card mb-4" key={o.id}>
                <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
                  <div>
                    <h5 className="mb-1">Order #{o.id}</h5>
                    <small className="text-muted">
                      {new Date(o.createdAt).toLocaleString()} ·{" "}
                      {o.paymentMethod === "COD" ? "Cash on Delivery" : "Card"}
                    </small>
                  </div>
                  <span className={`badge align-self-start ${BADGE[o.status]}`}>{o.status}</span>
                </div>

                {o.items.map((i) => (
                  <div className="d-flex justify-content-between py-2 border-top" key={i.productId + i.productName}>
                    <span>{i.productName} × {i.quantity}</span>
                    <strong>${i.lineTotal}</strong>
                  </div>
                ))}

                <div className="d-flex justify-content-between border-top pt-3 mt-2">
                  <span className="text-muted">Shipping ${o.shipping}</span>
                  <strong>Total ${o.total}</strong>
                </div>

                {o.status === "PENDING" && (
                  <button className="btn btn-sm btn-outline-danger mt-3" onClick={() => cancel(o.id)}>
                    Cancel order
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
}
