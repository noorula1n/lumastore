import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { SimpleNavbar } from "../components/Navbar.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from || "/";
  const [form, setForm] = useState({
    fullName: "", email: "", password: "", confirm: "", terms: false,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (e) =>
    setForm({
      ...form,
      [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    // same rules as the backend, so the user gets a clear message before the request
    if (form.fullName.trim().length < 3) return setError("Name must be at least 3 characters.");
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password))
      return setError("Password must be at least 8 characters with a letter and a number.");
    if (form.password !== form.confirm) return setError("Passwords do not match.");
    if (!form.terms) return setError("Please accept the terms and conditions.");

    setBusy(true);
    try {
      await signup({ fullName: form.fullName, email: form.email, password: form.password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SimpleNavbar to="/" icon="bi-arrow-left" label="Home" />

      <section className="auth-section">
        <div className="container">
          <div className="auth-card">
            <div className="text-center mb-4">
              <div className="auth-icon"><i className="bi bi-person-plus"></i></div>
              <h2>Create Account</h2>
              <p className="text-muted">Join LumaStore today</p>
            </div>

            <form onSubmit={submit}>
              {error && <div className="alert alert-danger py-2">{error}</div>}

              <div className="mb-3">
                <label className="form-label">Full Name</label>
                <input type="text" name="fullName" className="form-control" required
                  placeholder="Enter your full name" value={form.fullName} onChange={set} />
              </div>
              <div className="mb-3">
                <label className="form-label">Email Address</label>
                <input type="email" name="email" className="form-control" required
                  placeholder="Enter your email" value={form.email} onChange={set} />
              </div>
              <div className="mb-3">
                <label className="form-label">Password</label>
                <input type="password" name="password" className="form-control" required
                  placeholder="At least 8 characters, letter + number"
                  value={form.password} onChange={set} />
              </div>
              <div className="mb-4">
                <label className="form-label">Confirm Password</label>
                <input type="password" name="confirm" className="form-control" required
                  placeholder="Confirm your password" value={form.confirm} onChange={set} />
              </div>

              <div className="form-check mb-4">
                <input className="form-check-input" type="checkbox" id="terms" name="terms"
                  checked={form.terms} onChange={set} />
                <label className="form-check-label" htmlFor="terms">
                  I agree to the terms and conditions
                </label>
              </div>

              <button type="submit" className="btn btn-dark w-100 py-2" disabled={busy}>
                {busy ? "Creating account..." : "Create Account"}
              </button>
            </form>

            <p className="text-center mt-4">
              Already have an account? <Link to="/login" state={{ from }}>Login</Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
