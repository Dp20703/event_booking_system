import { Menu, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../common/ThemeToggle";

interface Props { onMenuClick: () => void }

export default function AdminHeader({ onMenuClick }: Props) {
  const { user, logout } = useAuth() as {
    user: { name?: string; email?: string; role?: string } | null;
    logout?: () => void;
  };
  const navigate = useNavigate();

  const handleLogout = () => {
    if (logout) logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-slate-950/90">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden" aria-label="Open menu"><Menu size={20} /></button>
        <div>
          <p className="text-sm font-bold">Administration</p>
          <p className="text-xs text-slate-500">Manage your platform</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold">{user?.name || "Administrator"}</p>
          <p className="text-xs capitalize text-slate-500">{user?.role || "admin"}</p>
        </div>
        <ThemeToggle />
        <button onClick={() => navigate("/events")} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
          <ExternalLink size={14} /> View site
        </button>
        <button onClick={handleLogout} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-white dark:text-slate-900">Logout</button>
      </div>
    </header>
  );
}
