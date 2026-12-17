import {
  Compass,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Shield,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useUnreadCount } from '../hooks/useUnreadCount';
import { logoutUser } from '../services/auth';
import { getInitials } from '../utils/format';
import { Sidebar } from './Sidebar';

export function Navbar() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const unreadCount = useUnreadCount();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    if (!window.confirm('Are you sure you want to log out of HAWALEINA?')) {
      return;
    }
    await logoutUser();
    setUser(null);
    setDrawerOpen(false);
    navigate('/login', { replace: true });
  };

  const navItems = [
    { label: 'Home', to: '/home', icon: Home },
    { label: 'FEIN', to: '/fein', icon: Compass },
    { label: 'Lost & Found', to: '/lost-found', icon: Search },
    { label: 'Maintenance', to: '/maintenance', icon: Wrench },
    ...(user?.role === 'staff'
      ? [{ label: 'Staff Panel', to: '/staff/maintenance', icon: Shield }]
      : []),
  ];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-[#8B5E3C] text-white'
        : 'text-[#4A3426] hover:bg-[#EFE2CC]'
    }`;

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#FAF5EA]/95 backdrop-blur border-b border-[#E3D3BC]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Mobile menu button + Logo */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden w-10 h-10 rounded-full inline-flex items-center justify-center text-[#4A3426] hover:bg-[#EFE2CC] cursor-pointer"
            >
              <Menu size={22} />
            </button>

            <Link
              to="/home"
              className="inline-flex items-center gap-2 no-underline"
            >
              <span className="w-9 h-9 rounded-xl bg-[#8B5E3C] text-[#FAF5EA] font-extrabold text-sm inline-flex items-center justify-center shadow-sm">
                H
              </span>
              <span className="text-lg font-extrabold tracking-wide text-[#4A3426]">
                HAWA<span className="text-[#C0703A]">LEIN</span>A
              </span>
            </Link>
          </div>

          {/* Center: Desktop nav links */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} className={linkClass}>
                  <Icon size={16} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right: Messages badge + User profile + Logout */}
          <div className="flex items-center gap-2">
            <Link
              to="/inbox"
              aria-label={`Messages${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
              className="relative w-10 h-10 rounded-full bg-[#EFE2CC] text-[#4A3426] hover:bg-[#E7D4B5] inline-flex items-center justify-center transition-colors"
            >
              <MessageSquare size={18} />
              {unreadCount > 0 ? (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#C0703A] text-white text-[11px] font-extrabold inline-flex items-center justify-center shadow-sm">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              ) : null}
            </Link>

            {user ? (
              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#E3D3BC]">
                <span className="w-9 h-9 rounded-full bg-[#EFE2CC] border border-[#E3D3BC] text-[#4A3426] text-xs font-extrabold inline-flex items-center justify-center">
                  {getInitials(user.fullName || user.username)}
                </span>
                <div className="hidden lg:block leading-tight">
                  <div className="text-xs font-bold text-[#4A3426]">
                    @{user.username}
                  </div>
                  <div className="text-[11px] text-[#6B5B4B]">
                    {user.role === 'staff' ? 'Maintenance Staff' : 'Campus Member'}
                  </div>
                </div>
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#EFE2CC] hover:bg-[#E7D4B5] text-[#4A3426] text-xs font-bold transition-colors cursor-pointer"
            >
              <LogOut size={15} />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </header>

      <Sidebar
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        navItems={navItems}
        unreadCount={unreadCount}
        onLogout={handleLogout}
      />
    </>
  );
}
