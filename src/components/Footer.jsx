import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShieldCheck, Sparkles, Globe, Terminal } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#070a13] text-slate-600 dark:text-slate-400 mt-24 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19.07 4.93l-1.41-1.41a3.003 3.003 0 00-4.24 0L4 12.93V19h6.07l9.41-9.41a3.003 3.003 0 00-.41-4.66zM5.5 17.5v-3.07L12 7.93l3.07 3.07-6.5 6.5H5.5zM20 20H4a1 1 0 000 2h16a1 1 0 000-2z" />
                </svg>
              </div>
              <span className="font-serif font-bold text-2xl text-slate-900 dark:text-white">
                Inkwell
              </span>
            </Link>
            <p className="text-sm max-w-sm text-slate-500 dark:text-slate-400 leading-relaxed font-serif">
              "Words of substance, ideas in ink." An interactive editorial journal crafted for engineers, thinkers, and essayists.
            </p>
            <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" /> Zero-Trust Sanitized
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                <Sparkles className="w-3.5 h-3.5" /> Audio Reader Ready
              </span>
            </div>
          </div>

          {/* Platform Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Journal Articles
                </Link>
              </li>
              <li>
                <Link to="/editor" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Write on Inkwell
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Author Studio
                </Link>
              </li>
              <li>
                <Link to="/bookmarks" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Saved Reading List
                </Link>
              </li>
            </ul>
          </div>

          {/* Machine Feeds & SEO */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Feeds & Protocol
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" /> XML Sitemap
                </a>
              </li>
              <li>
                <a
                  href="/robots.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <Terminal className="w-3.5 h-3.5" /> robots.txt
                </a>
              </li>
              <li className="text-xs text-slate-400">
                Press <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">⌘K</kbd> to search anytime
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 mt-10 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Inkwell Editorial Platform. All rights reserved.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Crafted with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> on MERN Stack
          </p>
        </div>
      </div>
    </footer>
  );
}
