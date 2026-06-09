import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Logo from "../components/Logo.jsx";

export default function Auth({ mode }) {
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError("");
    setBusy(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Brand panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-base-200 border-r border-base-300">
        <div className="flex items-center gap-2 text-primary">
          <Logo size={32} />
          <span className="text-xl font-semibold text-base-content">
            Docu<span className="text-primary">Lens</span>
          </span>
        </div>
        <div className="max-w-md">
          <h1 className="text-4xl font-bold leading-tight">
            Point. Frame. <span className="text-primary">Read.</span>
          </h1>
          <p className="mt-4 text-base-content/60">
            Snap a wide photo of any document. DocuLens finds the page, reads the
            text, and organizes it under the headings you choose.
          </p>
        </div>
        <p className="font-mono text-xs text-base-content/40">
          crop → ocr → categorize → edit → export
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-6">
          <div className="lg:hidden flex items-center gap-2 text-primary justify-center">
            <Logo size={28} />
            <span className="text-lg font-semibold text-base-content">
              Docu<span className="text-primary">Lens</span>
            </span>
          </div>
          <div>
            <h2 className="text-2xl font-bold">
              {isLogin ? "Welcome back" : "Create your account"}
            </h2>
            <p className="text-sm text-base-content/50 mt-1">
              {isLogin ? "Sign in to your library." : "Start scanning in seconds."}
            </p>
          </div>

          {error && (
            <div className="alert alert-error text-sm py-2">
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-3">
            {!isLogin && (
              <input
                className="input input-bordered w-full"
                placeholder="Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            )}
            <input
              className="input input-bordered w-full"
              placeholder="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              className="input input-bordered w-full"
              placeholder="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
          </div>

          <button className="btn btn-primary w-full" onClick={submit} disabled={busy}>
            {busy ? (
              <span className="loading loading-spinner loading-sm" />
            ) : isLogin ? (
              "Sign in"
            ) : (
              "Create account"
            )}
          </button>

          <p className="text-sm text-center text-base-content/50">
            {isLogin ? "No account yet? " : "Already have an account? "}
            <Link to={isLogin ? "/register" : "/login"} className="text-primary hover:underline">
              {isLogin ? "Sign up" : "Sign in"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
