import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  Bookmark,
  LayoutDashboard,
  ShieldAlert,
  LogOut,
  Menu,
  X,
  FileEdit,
  Search,
  ChevronDown,
  Compass,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import CommandPalette from './CommandPalette';

export default function Navbar() {
  const { user, logout, isAuthor, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [topicsOpen, setTopicsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    navigate('/');
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-[#fcfbf9]/90 dark:bg-[#070a13]/90 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand Logo - Inkwell */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30 group-hover:scale-105 transition-transform">
                {/* Ink bottle & quill svg */}
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M19.07 4.93l-1.41-1.41a3.003 3.003 0 00-4.24 0L4 12.93V19h6.07l9.41-9.41a3.003 3.003 0 00-.41-4.66zM5.5 17.5v-3.07L12 7.93l3.07 3.07-6.5 6.5H5.5zM20 20H4a1 1 0 000 2h16a1 1 0 000-2z" />
                </svg>
                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#fcfbf9] dark:ring-[#070a13] animate-pulse-subtle" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif font-bold text-2xl tracking-tight text-slate-900 dark:text-white">
                  Inkwell
                </span>
                <span className="text-[9px] uppercase tracking-widest font-bold text-indigo-600 dark:text-indigo-400 -mt-1">
                  Journal
                </span>
              </div>
            </Link>

            {/* Quick Search Trigger Pill */}
            <button
              onClick={() => setPaletteOpen(true)}
              className="hidden md:flex items-center gap-3 px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-indigo-400 dark:hover:border-indigo-600 text-xs text-slate-400 transition-all shadow-xs"
            >
              <Search className="w-3.5 h-3.5 text-indigo-500" />
              <span>Search stories, topics, authors...</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono font-bold text-slate-500">
                ⌘K
              </kbd>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
              <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                Journal
              </Link>

              {/* Topics Interactive Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setTopicsOpen(!topicsOpen)}
                  className="flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors focus:outline-none"
                >
                  <span>Topics</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${topicsOpen ? 'rotate-180' : ''}`} />
                </button>

                {topicsOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setTopicsOpen(false)} />
                    <div className="absolute left-0 mt-2.5 w-60 rounded-2xl bg-white dark:bg-[#0c101c] border border-slate-200 dark:border-slate-800 shadow-2xl py-2 z-50 animate-slide-up text-xs">
                      <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800/80">
                        <p className="font-bold uppercase tracking-wider text-[10px] text-slate-400">
                          Thematic Desks
                        </p>
                      </div>
                      <div className="py-1">
                        {[
                          { name: 'Science', icon: '🔬', desc: 'Cosmology & Quantum Physics' },
                          { name: 'Sports', icon: '⚽', desc: 'Spatial Tactics & Analytics' },
                          { name: 'News', icon: '📰', desc: 'Clean Energy & Infrastructure' },
                          { name: 'Politics', icon: '🏛️', desc: 'Sovereignty & AI Policy' },
                          { name: 'Technology', icon: '💻', desc: 'Silicon & Spiking Neural Nets' },
                        ].map((t) => (
                          <Link
                            key={t.name}
                            to={`/?category=${encodeURIComponent(t.name)}`}
                            onClick={() => setTopicsOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors group"
                          >
                            <span className="text-base">{t.icon}</span>
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                                {t.name}
                              </p>
                              <p className="text-[10px] text-slate-400">{t.desc}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                      <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800/80">
                        <Link
                          to="/topics"
                          onClick={() => setTopicsOpen(false)}
                          className="flex items-center justify-between px-3 py-2 font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors rounded-b-xl"
                        >
                          <span className="flex items-center gap-1.5">
                            <Compass className="w-3.5 h-3.5" /> All Topics Hub
                          </span>
                          <span>→</span>
                        </Link>
                      </div>
                    </div>
                  </>
                )}
              </div>
              {isAuthor && (
                <Link to="/editor" className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-semibold transition-colors">
                  <FileEdit className="w-4 h-4" />
                  Write
                </Link>
              )}
              {isAuthor && (
                <Link to="/dashboard" className="flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  <LayoutDashboard className="w-4 h-4" />
                  Studio
                </Link>
              )}
              {isAdmin && (
                <Link to="/admin" className="flex items-center gap-1.5 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  <ShieldAlert className="w-4 h-4" />
                  Admin
                </Link>
              )}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-3">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              </button>

              {/* Mobile Search Button */}
              <button
                onClick={() => setPaletteOpen(true)}
                className="md:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Search className="w-5 h-5 text-indigo-500" />
              </button>

              {/* Authenticated user menu */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 p-1 pl-2 pr-3 rounded-full border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 bg-white dark:bg-slate-900/80 transition-all text-left shadow-xs"
                  >
                    <img
                      src={user.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover ring-2 ring-indigo-500/30"
                    />
                    <div className="hidden sm:block text-xs">
                      <p className="font-semibold text-slate-900 dark:text-white truncate max-w-[100px]">{user.name}</p>
                      <p className="text-[10px] text-indigo-600 dark:text-indigo-400 capitalize font-medium">{user.role}</p>
                    </div>
                  </button>

                  {profileOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                      <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#0c101c] border border-slate-200 dark:border-slate-800 shadow-2xl py-2 z-50 animate-slide-up">
                        <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                          <span className="inline-block mt-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300">
                            {user.role}
                          </span>
                        </div>

                        <div className="py-1 text-sm text-slate-700 dark:text-slate-300">
                          <Link
                            to="/bookmarks"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors"
                          >
                            <Bookmark className="w-4 h-4 text-slate-400" />
                            Reading List
                          </Link>
                          {isAuthor && (
                            <Link
                              to="/editor"
                              onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors text-indigo-600 dark:text-indigo-400 font-medium"
                            >
                              <FileEdit className="w-4 h-4" />
                              Write Story
                            </Link>
                          )}
                          {isAuthor && (
                            <Link
                              to="/dashboard"
                              onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors"
                            >
                              <LayoutDashboard className="w-4 h-4 text-slate-400" />
                              Author Studio
                            </Link>
                          )}
                          {isAdmin && (
                            <Link
                              to="/admin"
                              onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors text-purple-600 dark:text-purple-400 font-medium"
                            >
                              <ShieldAlert className="w-4 h-4" />
                              Admin Studio
                            </Link>
                          )}
                        </div>

                        <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                          <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            Sign Out
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-1.5 text-sm font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/30 transition-all hover:scale-[1.02]"
                  >
                    Get Started
                  </Link>
                </div>
              )}

              {/* Mobile Hamburger Button */}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c101c] px-4 pt-3 pb-6 space-y-3">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="block py-2 text-base font-medium text-slate-800 dark:text-slate-100 hover:text-indigo-600"
            >
              Journal Feed
            </Link>
            <Link
              to="/topics"
              onClick={() => setMenuOpen(false)}
              className="block py-2 text-base font-medium text-slate-800 dark:text-slate-100 hover:text-indigo-600"
            >
              Explore Topics (Science, Sports, News...)
            </Link>
            {isAuthor && (
              <Link
                to="/editor"
                onClick={() => setMenuOpen(false)}
                className="block py-2 text-base font-semibold text-indigo-600 dark:text-indigo-400"
              >
                Write a Story
              </Link>
            )}
            {isAuthor && (
              <Link
                to="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="block py-2 text-base font-medium text-slate-800 dark:text-slate-100"
              >
                Author Studio
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className="block py-2 text-base font-medium text-purple-600 dark:text-purple-400"
              >
                Admin Panel
              </Link>
            )}
            {user && (
              <Link
                to="/bookmarks"
                onClick={() => setMenuOpen(false)}
                className="block py-2 text-base font-medium text-slate-800 dark:text-slate-100"
              >
                Reading List
              </Link>
            )}
          </div>
        )}
      </header>

      {/* Interactive Command Palette Modal */}
      <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
