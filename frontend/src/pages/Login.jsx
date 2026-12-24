import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { SimpleNavbar } from "../components/Navbar.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from || "/";
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form);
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
              <div className="auth-icon"><i className="bi bi-person"></i></div>
              <h2>Welcome Back</h2>
              <p className="text-muted">Login to your LumaStore account</p>
            </div>

            <form onSubmit={submit}>
              {error && <div className="alert alert-danger py-2">{error}</div>}

              <div className="mb-3">
                <label className="form-label">Email Address</label>
                <input type="email" name="email" className="form-control" required
                  placeholder="Enter your email" value={form.email} onChange={set} />
              </div>

              <div className="mb-4">
                <label className="form-label">Password</label>
                <input type="password" name="password" className="form-control" required
                  placeholder="Enter your password" value={form.password} onChange={set} />
              </div>

              <button type="submit" className="btn btn-dark w-100 py-2" disabled={busy}>
                {busy ? "Logging in..." : "Login"}
              </button>
            </form>

            <p className="text-center mt-4">
              Don't have an account?{" "}
              <Link to="/signup" state={{ from }}>Create Account</Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
