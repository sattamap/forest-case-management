
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

interface DashboardHeaderProps {
  onMenuClick: () => void;
  isMenuOpen: boolean;
}

function DashboardHeader({
  onMenuClick,
  isMenuOpen,
}: DashboardHeaderProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      navigate("/login", { replace: true });
    }
  };

  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 py-3 sm:min-h-20 sm:px-5 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={isMenuOpen}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-xl text-slate-700 transition hover:bg-slate-100 lg:hidden"
        >
          ☰
        </button>

        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold text-slate-800 sm:text-lg">
            Forest Case Management System
          </h2>
          <p className="mt-1 hidden text-xs text-slate-500 sm:block">
            Department of Forest, Bangladesh
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <div className="hidden text-right md:block">
          <p className="text-sm font-semibold text-slate-800">
            {user?.name}
          </p>
          <p className="text-xs text-slate-500">
            {user?.email}
          </p>
        </div>

        <div
          className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-900 sm:h-10 sm:w-10"
          title={user?.name}
        >
          {user?.name?.charAt(0).toUpperCase() ?? "U"}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-red-200 px-2.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 sm:px-4 sm:text-sm"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default DashboardHeader;
