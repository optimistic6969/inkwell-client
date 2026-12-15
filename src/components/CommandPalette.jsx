import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FileText, ArrowRight, X, Sparkles, Bookmark, LayoutDashboard, PenTool } from 'lucide-react';
import api from '../api/axios';

export default function CommandPalette({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Handle global keyboard shortcut Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose(false); // toggle trigger via parent
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Query articles with debounce
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await api.get(`/posts?search=${encodeURIComponent(query.trim())}&limit=5`);
        setResults(res.data.posts || []);
        setSelectedIndex(0);
      } catch (err) {
        console.error('Command palette search failed:', err);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelectPost = (slug) => {
    navigate(`/post/${slug}`);
    onClose();
  };

  const handleQuickNav = (path) => {
    navigate(path);
    onClose();
  };

  const handleKeyNavigation = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        handleSelectPost(results[selectedIndex].slug);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Palette Modal */}
      <div className="relative w-full max-w-xl rounded-3xl bg-white dark:bg-[#0c101c] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-slide-up z-10">
        {/* Search Input Bar */}
        <div className="relative flex items-center px-4 py-3.5 border-b border-slate-100 dark:border-slate-800/80">
          <Search className="w-5 h-5 text-indigo-500 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyNavigation}
            placeholder="Type to search stories, topics, or quick actions..."
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700">
            ESC
          </kbd>
        </div>

        {/* Results / Navigation Body */}
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {loading && (
            <div className="py-6 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              Searching Inkwell journal...
            </div>
          )}

          {!loading && query && results.length === 0 && (
            <div className="py-8 text-center text-xs text-slate-400">
              No matching stories found for "{query}".
            </div>
          )}

          {/* Search Result Items */}
          {results.length > 0 && (
            <div className="space-y-1 mb-2">
              <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Stories ({results.length})
              </p>
              {results.map((post, idx) => (
                <button
                  key={post._id}
                  onClick={() => handleSelectPost(post.slug)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-colors ${
                    idx === selectedIndex
                      ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className={`w-4 h-4 shrink-0 ${idx === selectedIndex ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{post.title}</p>
                      <p className="text-[11px] text-slate-400 truncate">{post.excerpt || post.content?.slice(0, 60)}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />
                </button>
              ))}
            </div>
          )}

          {/* Quick Actions Shortcuts */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-1">
            <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Navigation Shortcuts
            </p>
            <div className="grid grid-cols-2 gap-1 px-1">
              <button
                onClick={() => handleQuickNav('/topics')}
                className="flex items-center gap-2 p-2 rounded-xl text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-left font-semibold text-indigo-600 dark:text-indigo-400"
              >
                <span>🧭</span>
                <span>Topics Hub (Science, Sports...)</span>
              </button>
              <button
                onClick={() => handleQuickNav('/')}
                className="flex items-center gap-2 p-2 rounded-xl text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-left"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Featured Feed</span>
              </button>
              <button
                onClick={() => handleQuickNav('/bookmarks')}
                className="flex items-center gap-2 p-2 rounded-xl text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-left"
              >
                <Bookmark className="w-3.5 h-3.5 text-indigo-500" />
                <span>Reading List</span>
              </button>
              <button
                onClick={() => handleQuickNav('/editor')}
                className="flex items-center gap-2 p-2 rounded-xl text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-left"
              >
                <PenTool className="w-3.5 h-3.5 text-emerald-500" />
                <span>Write Story</span>
              </button>
              <button
                onClick={() => handleQuickNav('/dashboard')}
                className="flex items-center gap-2 p-2 rounded-xl text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-left"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-purple-500" />
                <span>Author Studio</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-3">
            <span>Use <kbd className="px-1 py-0.2 bg-slate-200 dark:bg-slate-800 rounded">↑</kbd> <kbd className="px-1 py-0.2 bg-slate-200 dark:bg-slate-800 rounded">↓</kbd> to navigate</span>
            <span><kbd className="px-1 py-0.2 bg-slate-200 dark:bg-slate-800 rounded">↵</kbd> to select</span>
          </div>
          <span className="font-serif italic">Inkwell Command</span>
        </div>
      </div>
    </div>
  );
}
