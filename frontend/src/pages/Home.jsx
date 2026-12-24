import { MainNavbar } from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import ProductCard from "../components/ProductCard.jsx";
import Stars from "../components/Stars.jsx";
import { useEffect, useState } from "react";
import { api } from "../api.js";
import { categories, reviews } from "../data/content.js";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [error, setError] = useState("");

  const loadProducts = () => {
    setStatus("loading");
    api.products()
      .then((data) => {
        setProducts(data);
        setStatus("ready");
      })
      .catch((err) => {
        setError(err.message);
        setStatus("error");
      });
  };

  useEffect(loadProducts, []);

  return (
    <>
      <MainNavbar />

      <section className="hero">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <span className="hero-label">NEW COLLECTION 2026</span>
              <h1>Simple style.<br /><span>Beautiful living.</span></h1>
              <p>
                Discover beautiful products carefully selected to make your
                everyday life better and more stylish.
              </p>
              <div className="d-flex gap-3">
                <a href="#products" className="btn btn-dark btn-lg">
                  Shop Now <i className="bi bi-arrow-right"></i>
                </a>
                <a href="#reviews" className="btn btn-outline-dark btn-lg">Reviews</a>
              </div>
            </div>
            <div className="col-lg-6 mt-5 mt-lg-0">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80"
                className="img-fluid hero-img"
                alt="LumaStore Collection"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="text-center mb-5">
            <p className="section-label">EXPLORE</p>
            <h2>Shop By Category</h2>
          </div>
          <div className="row g-4">
            {categories.map((c) => (
              <div className="col-md-4" key={c.title}>
                <div className="category-card text-center">
                  <i className={`bi ${c.icon}`}></i>
                  <h4>{c.title}</h4>
                  <p>{c.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="products" className="products-section py-5">
        <div className="container">
          <div className="text-center mb-5">
            <p className="section-label">OUR COLLECTION</p>
            <h2>Featured Products</h2>
            <p className="text-muted">Find something you will love.</p>
          </div>
          {status === "loading" && (
            <div className="text-center py-5">
              <div className="spinner-border"></div>
              <p className="text-muted mt-3">Loading products...</p>
            </div>
          )}

          {status === "error" && (
            <div className="text-center py-5">
              <p className="text-danger">{error}</p>
              <button className="btn btn-dark" onClick={loadProducts}>Try again</button>
            </div>
          )}

          {status === "ready" && (
            <div className="row g-4">
              {products.map((p) => (
                <div className="col-sm-6 col-lg-3" key={p.id}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="reviews" className="py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <p className="section-label">CUSTOMER LOVE</p>
            <h2>What Our Customers Say</h2>
          </div>
          <div className="row g-4">
            {reviews.map((r) => (
              <div className="col-md-4" key={r.name}>
                <div className="review-card">
                  <Stars rating={r.rating} />
                  <p>"{r.text}"</p>
                  <strong>{r.name}</strong>
                  <small className="d-block text-muted">Verified Customer</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6">
              <p className="section-label">ABOUT US</p>
              <h2>Shopping made simple.</h2>
              <p className="text-muted">
                LumaStore is a modern online store created to provide quality
                lifestyle products in one simple place.
              </p>
              <p className="text-muted">
                We focus on simple design, useful products and a comfortable
                shopping experience.
              </p>
            </div>
            <div className="col-md-6">
              <div className="feature-box">
                <div>
                  <i className="bi bi-truck"></i>
                  <h5>Fast Delivery</h5>
                  <p>Quick and reliable shipping.</p>
                </div>
                <div>
                  <i className="bi bi-shield-check"></i>
                  <h5>Secure Shopping</h5>
                  <p>Safe and simple checkout.</p>
                </div>
                <div>
                  <i className="bi bi-headset"></i>
                  <h5>Customer Support</h5>
                  <p>We are always here to help.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
