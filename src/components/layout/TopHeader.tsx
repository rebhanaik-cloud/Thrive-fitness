import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Settings,
  Menu,
  LogIn,
  LogOut,
  CheckCheck,
  ArrowRight,
} from 'lucide-react';
import { NavModuleId, NotificationItem, UserProfile } from '../../types/thrive';
import { NAV_MODULES } from '../../data/seedData';

interface TopHeaderProps {
  profile: UserProfile;
  isSignedIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenMobileMenu: () => void;
  onNavigate: (id: NavModuleId) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  profile,
  isSignedIn,
  onSignIn,
  onSignOut,
  onOpenMobileMenu,
  onNavigate,
  notifications,
  onMarkAllRead,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const searchResults = searchQuery.trim()
    ? NAV_MODULES.filter((m) =>
        m.label.toLowerCase().includes(searchQuery.trim().toLowerCase()),
      )
    : [];

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 px-4 sm:px-7 py-3.5 bg-[#F7F4FF]/80 backdrop-blur-md border-b border-[#EAE4FA]/65">
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl bg-white border border-[#EAE4FA] text-[#24194A] cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Soft search bar */}
        <div ref={searchRef} className="relative flex-1">
          <Search className="w-4 h-4 text-[#8B81A8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search workouts, pages, meals..."
            className="w-full pl-10 pr-4 py-2 rounded-full bg-white/85 border border-[#E7E0F8] text-sm text-[#1E1638] placeholder:text-[#968DB3] focus:outline-none focus:ring-2 focus:ring-[#6B4EFF]/25 focus:border-[#B4A0FA] transition-all"
          />
          {searchFocused && searchQuery.trim() && (
            <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white border border-[#EAE4FA] shadow-xl p-1.5 z-40">
              {searchResults.length > 0 ? (
                searchResults.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onNavigate(m.id);
                      setSearchQuery('');
                      setSearchFocused(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm text-[#24194A] hover:bg-[#F3EEFF] transition-colors cursor-pointer"
                  >
                    <span>{m.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#6B4EFF]" />
                  </button>
                ))
              ) : (
                <div className="px-3 py-2.5 text-xs text-[#6E648C]">
                  No matching pages. Try "Run", "Exercise", or "Nutrition".
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {!isSignedIn && (
          <button
            type="button"
            onClick={onSignIn}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#6B4EFF] text-white text-xs font-medium hover:bg-[#5A3EE8] transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In
          </button>
        )}

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            className="relative w-9 h-9 rounded-full bg-white border border-[#EAE4FA] flex items-center justify-center text-[#4E436E] hover:bg-[#F4EFFF] transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-[17px] h-[17px]" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#D9469F] text-white text-[10px] font-semibold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl bg-white border border-[#EAE4FA] shadow-xl p-3 z-40">
              <div className="flex items-center justify-between px-1 pb-2 border-b border-[#F2EDFC]">
                <span className="text-sm font-semibold text-[#1E1638]">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#6B4EFF] hover:underline cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark read
                  </button>
                )}
              </div>
              <div className="divide-y divide-[#F5F1FD] mt-1 max-h-64 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className={`py-2.5 px-1 ${n.read ? 'opacity-70' : ''}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#24194A]">{n.title}</span>
                      <span className="text-[11px] text-[#968DB3] shrink-0">{n.timeAgo}</span>
                    </div>
                    <p className="text-xs text-[#6E648C] mt-0.5 leading-relaxed">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Settings shortcut */}
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="w-9 h-9 rounded-full bg-white border border-[#EAE4FA] flex items-center justify-center text-[#4E436E] hover:bg-[#F4EFFF] transition-colors cursor-pointer"
          aria-label="Profile and settings"
        >
          <Settings className="w-[17px] h-[17px]" />
        </button>

        {/* User Avatar menu */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="w-9 h-9 rounded-full overflow-hidden border-2 border-white ring-1 ring-[#D9CEF5] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6B4EFF]"
            aria-label="Account menu"
          >
            <img
              src={profile.photoUrl}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-[#EAE4FA] shadow-xl p-2 z-40">
              <div className="px-3 py-2 border-b border-[#F2EDFC]">
                <p className="text-sm font-semibold text-[#1E1638] truncate">
                  {profile.displayName}
                </p>
                <p className="text-xs text-[#6E648C] truncate">
                  {isSignedIn ? profile.email : 'Demo Mode · Local preview'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onNavigate('profile');
                  setMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-[#24194A] hover:bg-[#F4EFFF] mt-1 cursor-pointer"
              >
                Profile & Goals
              </button>
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#B42318] hover:bg-[#FEF3F2] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onSignIn();
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#4E31E0] hover:bg-[#F4EFFF] cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Sign in with Google to save
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
