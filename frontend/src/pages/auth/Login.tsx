import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../utils/error";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);
      const loggedInUser = await login({ email, password });

      if (loggedInUser.role === "admin") {
        navigate("/admin", { replace: true });
        return;
      }

      // Return to the page (and pending booking) the user came from.
      const state = location.state as {
        from?: string;
        bookingEventId?: string;
      } | null;

      navigate(state?.from ?? "/events", {
        replace: true,
        state: state?.bookingEventId
          ? { bookingEventId: state.bookingEventId }
          : null,
      });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to sign in."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-950 p-3 text-white sm:p-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 shadow-2xl sm:rounded-3xl lg:min-h-[560px] lg:grid-cols-2">
        {/* Left visual section */}
        <div className="relative hidden overflow-hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1400"
            alt="Live concert with a crowd"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/90 via-purple-950/60 to-slate-950/90" />

          <div className="relative flex h-full flex-col justify-between p-12">
            <Link to="/events" className="text-2xl font-black tracking-tight">
              Event<span className="text-violet-400">ly.</span>
            </Link>

            <div className="max-w-lg">
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-violet-300">
                Every event. One destination.
              </p>

              <h1 className="text-5xl font-black leading-tight">
                Make memories.
                <br />
                <span className="text-violet-300">Book experiences.</span>
              </h1>

              <p className="mt-6 text-lg leading-8 text-slate-200">
                Discover exciting events, reserve your tickets, and make every
                moment unforgettable.
              </p>
            </div>

            <p className="text-sm text-slate-300">
              Your next great experience starts here.
            </p>
          </div>
        </div>

        {/* Login form */}
        <div className="flex items-center justify-center px-5 py-6 sm:px-10 sm:py-8">
          <div className="w-full max-w-md">
            <Link
              to="/events"
              className="text-xl font-black tracking-tight lg:hidden"
            >
              Event<span className="text-violet-400">ly.</span>
            </Link>

            <div className="mb-6 mt-6 lg:mt-0">
              <p className="mb-3 text-sm font-semibold text-violet-400">
                WELCOME BACK
              </p>

              <h2 className="text-3xl font-bold">Sign in to your account</h2>

              <p className="mt-2 text-slate-400">
                Enter your details to continue booking events.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Email address
                </label>

                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Password
                </label>

                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-violet-600 px-4 py-3 font-bold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-400">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-violet-400 hover:text-violet-300"
              >
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
