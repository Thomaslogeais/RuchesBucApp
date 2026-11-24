import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Newspaper,
  Calendar,
  Images,
  FileText,
  Users,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { ADMIN_NAV_ITEMS } from '@/data/navigation';
import { ASSOCIATION_INFO } from '@/data/association';
import { useAdminAuth } from '@/hooks/useAdminAuth';

const ICON_MAP: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard size={18} />,
  Newspaper: <Newspaper size={18} />,
  Calendar: <Calendar size={18} />,
  Images: <Images size={18} />,
  FileText: <FileText size={18} />,
  Users: <Users size={18} />,
};

export function AdminLayout() {
  const { logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin');
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-amber-950 text-amber-100 flex flex-col">
        {/* En-tête sidebar */}
        <div className="p-4 border-b border-amber-800">
          <div className="flex items-center gap-2">
            <span className="text-xl" role="img" aria-hidden="true">🐝</span>
            <div>
              <p className="font-bold text-white text-sm">{ASSOCIATION_INFO.name}</p>
              <p className="text-xs text-amber-400">Administration</p>
            </div>
          </div>
        </div>

        {/* Navigation admin */}
        <nav aria-label="Navigation administration" className="flex-1 p-3 space-y-1">
          {ADMIN_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-amber-800 text-white'
                    : 'text-amber-200 hover:bg-amber-900 hover:text-white'
                }`
              }
            >
              <span aria-hidden="true">{ICON_MAP[item.icon]}</span>
              {item.label}
              <ChevronRight size={14} className="ml-auto opacity-50" aria-hidden="true" />
            </NavLink>
          ))}
        </nav>

        {/* Pied de sidebar — Déconnexion */}
        <div className="p-3 border-t border-amber-800">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-amber-200
                       hover:bg-amber-900 hover:text-white transition-colors"
          >
            <LogOut size={18} aria-hidden="true" />
            Se déconnecter
          </button>
        </div>
      </aside>

      {/* Contenu principal */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-sm">
          <h1 className="text-lg font-semibold text-gray-800">Interface d'administration</h1>
          <span className="text-xs text-gray-400 bg-amber-50 border border-amber-200 rounded px-2 py-1">
            ⚠️ Auth temporaire – Phase 1
          </span>
        </header>

        {/* Zone de contenu */}
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
