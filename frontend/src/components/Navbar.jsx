import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function Brand() {
  return (
    <Link className="navbar-brand fw-bold fs-3" to="/">
      <span className="logo-box">L</span> LumaStore
    </Link>
  );
}

// Full navbar on the home page
export function MainNavbar() {
  const { count } = useCart();
  const { user, logout } = useAuth();

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top">
      <div className="container">
        <Brand />
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navMenu"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navMenu">
          <ul className="navbar-nav mx-auto">
            <li className="nav-item"><Link className="nav-link active" to="/">Home</Link></li>
            <li className="nav-item"><a className="nav-link" href="#products">Products</a></li>
            <li className="nav-item"><a className="nav-link" href="#reviews">Reviews</a></li>
            <li className="nav-item"><a className="nav-link" href="#about">About</a></li>
          </ul>

          <div className="d-flex gap-2 align-items-center">
            {user ? (
              <>
                <Link to="/orders" className="btn btn-outline-dark">
                  <i className="bi bi-receipt"></i> My Orders
                </Link>
                <span className="small text-muted d-none d-lg-inline">
                  Hi, {user.fullName.split(" ")[0]}
                </span>
                <button className="btn btn-outline-dark" onClick={logout}>Logout</button>
              </>
            ) : (
              <Link to="/login" className="btn btn-outline-dark">
                <i className="bi bi-person"></i> Login
              </Link>
            )}
            <Link to="/cart" className="btn btn-dark">
              <i className="bi bi-cart3"></i> Cart
              {count > 0 && <span className="badge bg-light text-dark ms-2">{count}</span>}
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

// Simple navbar for cart / checkout / auth pages
export function SimpleNavbar({ to, icon, label }) {
  return (
    <nav className="navbar navbar-light bg-white shadow-sm">
      <div className="container">
        <Brand />
        <Link to={to} className="btn btn-outline-dark">
          <i className={`bi ${icon}`}></i> {label}
        </Link>
      </div>
    </nav>
  );
}
