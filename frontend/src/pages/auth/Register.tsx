import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../utils/error";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      navigate("/events");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to create your account."));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20";

  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-950 p-3 text-white sm:p-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 shadow-2xl sm:rounded-3xl lg:min-h-[560px] lg:grid-cols-2">
        {/* Register form */}
        <div className="flex items-center justify-center px-5 py-6 sm:px-10 sm:py-8">
          <div className="w-full max-w-md">
            <Link to="/events" className="text-2xl font-black">
              Event<span className="text-violet-400">ly.</span>
            </Link>

            <div className="mb-5 mt-5">
              <p className="mb-3 text-sm font-semibold text-violet-400">
                JOIN THE EXPERIENCE
              </p>

              <h1 className="text-2xl font-bold sm:text-3xl">Create your account</h1>

              <p className="mt-2 text-slate-400">
                Sign up to discover and book amazing events.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              <div>
                <label
                  htmlFor="register-name"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Full name
                </label>

                <input
                  id="register-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  autoComplete="name"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Email address
                </label>

                <input
                  id="register-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="register-password"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Password
                </label>

                <input
                  id="register-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Confirm password
                </label>

                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Enter password again"
                  autoComplete="new-password"
                  className={inputClass}
                />
              </div>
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
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>

            <p className="mt-4 text-center text-sm text-slate-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-violet-400 hover:text-violet-300"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>

        {/* Visual section */}
        <div className="relative hidden overflow-hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1400"
            alt="Festival crowd enjoying a live event"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-purple-950/50 to-indigo-950/30" />

          <div className="relative flex h-full flex-col justify-end p-12">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-violet-300">
              Discover. Book. Experience.
            </p>

            <h2 className="text-4xl font-black leading-tight">
              Your next unforgettable moment is waiting.
            </h2>

            <p className="mt-4 leading-7 text-slate-200">
              From live music to conferences, find events that match your
              interests and book your place in just a few clicks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
