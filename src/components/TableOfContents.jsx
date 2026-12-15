import React, { useState, useEffect } from 'react';
import { List, ChevronRight } from 'lucide-react';
import { extractHeadings } from '../utils/readingTime';

export default function TableOfContents({ markdown }) {
  const headings = extractHeadings(markdown);
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-80px 0px -60% 0px' }
    );

    headings.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) {
    return null;
  }

  const scrollToHeading = (id) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -90;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <nav className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm sticky top-24">
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100 dark:border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
        <List className="w-4 h-4 text-emerald-600" />
        Table of Contents
      </div>

      <ul className="space-y-2 text-sm max-h-[70vh] overflow-y-auto pr-1">
        {headings.map(({ level, text, id }) => {
          const isActive = activeId === id;
          return (
            <li
              key={id}
              style={{ paddingLeft: `${(level - 2) * 12}px` }}
              className="transition-all"
            >
              <button
                onClick={() => scrollToHeading(id)}
                className={`group flex items-start gap-1.5 text-left w-full py-1 text-xs transition-colors ${
                  isActive
                    ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <ChevronRight
                  className={`w-3.5 h-3.5 mt-0.5 shrink-0 transition-transform ${
                    isActive ? 'text-emerald-500 translate-x-0.5' : 'text-slate-400 opacity-50'
                  }`}
                />
                <span className="line-clamp-2">{text}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
