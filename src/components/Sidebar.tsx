import { LogOut, LucideIcon, MessageSquare, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/format';

interface SidebarNavItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  navItems: SidebarNavItem[];
  unreadCount: number;
  onLogout: () => void;
}

export function Sidebar({
  open,
  onClose,
  navItems,
  unreadCount,
  onLogout,
}: SidebarProps) {
  const { user } = useAuth();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden flex">
      <div
        className="fixed inset-0 bg-[#2E2118]/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-[#FAF5EA] border-r border-[#E3D3BC] shadow-2xl flex flex-col p-5">
        <div className="flex items-center justify-between pb-4 border-b border-[#EDE0CE]">
          <span className="text-lg font-extrabold tracking-wide text-[#4A3426]">
            HAWA<span className="text-[#C0703A]">LEIN</span>A
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#4A3426] hover:bg-[#EFE2CC] cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {user ? (
          <div className="flex items-center gap-3 py-4 border-b border-[#EDE0CE]">
            <span className="w-11 h-11 rounded-full bg-[#EFE2CC] border border-[#E3D3BC] text-[#4A3426] text-sm font-extrabold inline-flex items-center justify-center">
              {getInitials(user.fullName || user.username)}
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#4A3426] truncate">
                {user.fullName}
              </div>
              <div className="text-xs text-[#6B5B4B] truncate">
                @{user.username}
              </div>
            </div>
          </div>
        ) : null}

        <nav className="flex-1 py-4 flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#8B5E3C] text-white'
                      : 'text-[#4A3426] hover:bg-[#EFE2CC]'
                  }`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <NavLink
            to="/inbox"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-[#8B5E3C] text-white'
                  : 'text-[#4A3426] hover:bg-[#EFE2CC]'
              }`
            }
          >
            <span className="flex items-center gap-3">
              <MessageSquare size={18} />
              <span>Messages</span>
            </span>
            {unreadCount > 0 ? (
              <span className="px-2 py-0.5 rounded-full bg-[#C0703A] text-white text-xs font-extrabold">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            ) : null}
          </NavLink>
        </nav>

        <button
          type="button"
          onClick={onLogout}
          className="mt-auto w-full min-h-[44px] rounded-full bg-[#EFE2CC] hover:bg-[#E7D4B5] text-[#4A3426] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut size={16} />
          <span>Log out</span>
        </button>
      </aside>
    </div>
  );
}
