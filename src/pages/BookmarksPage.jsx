import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ChevronLeft } from 'lucide-react';
import api from '../api/axios';
import PostCard from '../components/PostCard';

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookmarks = async () => {
      try {
        setLoading(true);
        const res = await api.get('/posts/bookmarks/all');
        setBookmarks(res.data.bookmarks || []);
      } catch (err) {
        console.error('Failed to load bookmarks:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookmarks();
  }, []);

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between pb-6 mb-8 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <h1 className="font-serif font-bold text-3xl text-slate-900 dark:text-white">
              Saved Reading List
            </h1>
          </div>
          <p className="text-sm text-slate-500 font-serif mt-1">
            Articles and essays you have marked for quiet offline contemplation.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Journal
        </Link>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="py-24 text-center rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0c101c]">
          <Bookmark className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <h3 className="font-serif font-bold text-xl text-slate-900 dark:text-white mb-1">
            Your reading list is empty
          </h3>
          <p className="text-sm text-slate-500 mb-6 max-w-sm mx-auto font-serif">
            Click the bookmark icon on any essay to curate your personal offline reading queue.
          </p>
          <Link
            to="/"
            className="px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-md"
          >
            Explore Stories
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {bookmarks.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
