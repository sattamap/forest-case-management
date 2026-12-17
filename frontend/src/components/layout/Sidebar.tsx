
import { NavLink } from "react-router-dom";
import type { UserRole } from "../../types/auth.types";

interface SidebarProps {
  role: UserRole;
  isMobileOpen: boolean;
  onClose: () => void;
}

interface MenuItem {
  label: string;
  path?: string;
  icon: string;
}

const roleMenus: Record<UserRole, MenuItem[]> = {
  super_admin: [
    { label: "Dashboard", path: "/dashboard", icon: "⌂" },
    { label: "User Management", path: "/users", icon: "♙" },
    { label: "All Cases", path: "/cases", icon: "▣" },
    { label: "Audit Logs", icon: "◷" },
    { label: "System Settings", icon: "⚙" },
  ],

  admin: [
    { label: "Dashboard", path: "/dashboard", icon: "⌂" },
    { label: "All Cases", path: "/cases", icon: "▣" },
    { label: "Reports", icon: "▥" },
    { label: "My Signature", path: "/signature", icon: "✍" },
  ],

  moderator: [
    { label: "Dashboard", path: "/dashboard", icon: "⌂" },
    { label: "Assigned Cases", path: "/cases", icon: "▤" },
    { label: "Data Entry Officers", icon: "♙" },
    { label: "My Signature", path: "/signature", icon: "✍" },
  ],

  data_entry: [
    { label: "Dashboard", path: "/dashboard", icon: "⌂" },
    { label: "My Cases", path: "/cases", icon: "▤" },
    { label: "Create New Case", path: "/cases/new", icon: "+" },
  ],
};

const roleLabels: Record<UserRole, string> = {
  super_admin: "Super Administrator",
  admin: "Administrator",
  moderator: "Moderator",
  data_entry: "Data Entry Officer",
};

function Sidebar({
  role,
  isMobileOpen,
  onClose,
}: SidebarProps) {
  const menuItems = roleMenus[role];

  return (
    <>
      {/* Mobile and tablet overlay */}
      {isMobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-64 flex-col
          bg-[#173d30] text-white
          transition-transform duration-300 ease-in-out
          lg:static lg:z-auto lg:min-h-screen lg:translate-x-0
          ${
            isMobileOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }
        `}
      >
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🌳</span>

            <div>
              <h1 className="text-xl font-bold tracking-wide">FCMS</h1>
              <p className="mt-1 text-[10px] tracking-wider text-green-200">
                FOREST CASE MANAGEMENT
              </p>
            </div>
          </div>

          {/* Close button: mobile and tablet only */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-2 text-xl text-white hover:bg-white/10 lg:hidden"
          >
            ×
          </button>
        </div>

        {/* Role */}
        <div className="border-b border-white/10 px-6 py-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-green-300">
            Logged in as
          </p>
          <p className="mt-1 text-sm font-semibold">
            {roleLabels[role]}
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-wider text-green-300">
            Main Menu
          </p>

          {menuItems.map((item) =>
            item.path ? (
              <NavLink
                key={item.label}
                to={item.path}
                end
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                    isActive
                      ? "bg-white/15 font-semibold text-white"
                      : "text-green-100 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <span className="w-5 text-center text-lg">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            ) : (
              <div
                key={item.label}
                title="This module will be implemented in a future lesson."
                className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-3 text-sm text-green-100/60"
              >
                <span className="w-5 text-center text-lg">
                  {item.icon}
                </span>
                <span>{item.label}</span>
                <span className="ml-auto text-[9px] text-green-300/70">
                  SOON
                </span>
              </div>
            ),
          )}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/10 px-6 py-4">
          <p className="text-[10px] leading-5 text-green-200/70">
            Department of Forest
            <br />
            Government of Bangladesh
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
