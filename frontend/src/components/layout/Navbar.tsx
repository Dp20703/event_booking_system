import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { CalendarDays, Menu, X, UserRound, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../common/ThemeToggle";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition ${
      isActive
        ? "text-violet-600"
        : "text-slate-600 hover:text-violet-600 dark:text-slate-300"
    }`;

  const handleLogout = () => {
    logout();
    navigate("/events");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Link
          to="/events"
          className="flex items-center gap-2 text-xl font-black"
        >
          <span className="rounded-xl bg-violet-600 p-2 text-white">
            <CalendarDays size={20} />
          </span>
          <span className="text-slate-900 dark:text-white">
            Event<span className="text-violet-600">ly.</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <NavLink to="/events" className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/events" className={linkClass}>
            Events
          </NavLink>
          {user && !isAdmin && (
            <NavLink to="/bookings" className={linkClass}>
              My Bookings
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              Dashboard
            </NavLink>
          )}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {!user ? (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-white dark:hover:bg-slate-800"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
              >
                Sign up
              </Link>
            </>
          ) : (
            <div className="group relative">
              <button
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700"
                aria-label="User menu"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                  <UserRound size={17} />
                </span>
                <span className="max-w-28 truncate text-sm font-semibold">
                  {user.name}
                </span>
              </button>

              <div className="invisible absolute right-0 top-full mt-2 w-48 rounded-xl border border-slate-200 bg-white p-2 opacity-0 shadow-xl transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-900">
                <Link
                  to={isAdmin ? "/admin" : "/bookings"}
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {isAdmin ? "Dashboard" : "My Bookings"}
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button
            className="rounded-lg p-2"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="space-y-3 border-t border-slate-200 px-5 py-4 dark:border-slate-800 md:hidden">
          <Link
            onClick={() => setMenuOpen(false)}
            to="/events"
            className="block py-2"
          >
            Home / Events
          </Link>
          {user ? (
            <>
              <Link
                onClick={() => setMenuOpen(false)}
                to={isAdmin ? "/admin" : "/bookings"}
                className="block py-2"
              >
                {isAdmin ? "Dashboard" : "My Bookings"}
              </Link>
              <button onClick={handleLogout} className="py-2 text-red-600">
                Logout
              </button>
            </>
          ) : (
            <div className="flex gap-3">
              <Link to="/login" className="rounded-lg border px-4 py-2">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-violet-600 px-4 py-2 text-white"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
