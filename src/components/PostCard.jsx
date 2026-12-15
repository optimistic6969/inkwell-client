import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, Bookmark, Clock, Sparkles } from 'lucide-react';
import { calculateReadingTime, formatDate } from '../utils/readingTime';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/axios';

export default function PostCard({ post }) {
  const { user, toggleBookmark } = useAuth();
  const toast = useToast();

  const [isBookmarked, setIsBookmarked] = useState(() => {
    if (!user || !user.bookmarks) return false;
    return user.bookmarks.some((b) => (typeof b === 'object' ? b._id === post._id : b === post._id));
  });
  const [likesCount, setLikesCount] = useState(post.likes?.length || 0);
  const [isLiked, setIsLiked] = useState(() => {
    if (!user || !post.likes) return false;
    return post.likes.includes(user._id);
  });

  const handleBookmarkToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info('Sign in to save articles to your reading list.');
      return;
    }

    try {
      toggleBookmark(post._id);
      const nextBookmarked = !isBookmarked;
      setIsBookmarked(nextBookmarked);
      toast.success(nextBookmarked ? 'Saved to Reading List' : 'Removed from Reading List');
      await api.post(`/posts/${post._id}/bookmark`);
    } catch (err) {
      console.error('Bookmark toggle failed:', err);
    }
  };

  const handleLikeToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info('Sign in to like stories.');
      return;
    }

    try {
      const nextLiked = !isLiked;
      setIsLiked(nextLiked);
      setLikesCount((prev) => (nextLiked ? prev + 1 : Math.max(0, prev - 1)));
      if (nextLiked) toast.success('Liked story!');
      await api.post(`/posts/${post._id}/like`);
    } catch (err) {
      console.error('Like toggle failed:', err);
    }
  };

  const readingTime = calculateReadingTime(post.content);
  const author = post.authorId || { name: 'Inkwell Writer', avatarUrl: '' };

  return (
    <article className="group relative flex flex-col bg-white dark:bg-[#0c101c] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-500/50 dark:hover:border-indigo-500/50 overflow-hidden shadow-xs hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
      {/* Cover Image Container */}
      <Link to={`/post/${post.slug}`} className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={post.coverUrl || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80'}
          alt={post.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        {/* Subtle vignette gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        {post.isFeatured && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-600/95 text-white backdrop-blur-md shadow-lg">
            <Sparkles className="w-3 h-3 text-amber-300" /> Featured
          </span>
        )}
      </Link>

      {/* Content Body */}
      <div className="flex-1 p-6 flex flex-col justify-between">
        <div>
          {/* Categories */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {post.categories?.slice(0, 2).map((cat) => (
              <span
                key={cat}
                className="px-2.5 py-0.5 text-[11px] font-semibold rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/40 dark:border-indigo-800/40"
              >
                {cat}
              </span>
            ))}
          </div>

          {/* Title */}
          <h3 className="font-serif font-bold text-xl text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug mb-2.5">
            <Link to={`/post/${post.slug}`}>{post.title}</Link>
          </h3>

          {/* Excerpt */}
          <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed mb-5 font-sans">
            {post.excerpt || post.content?.slice(0, 140)}
          </p>
        </div>

        {/* Card Footer: Author + Metrics */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          {/* Author avatar & date */}
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={author.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${author.name}`}
              alt={author.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500/20 shrink-0"
            />
            <div className="min-w-0 text-xs">
              <p className="font-semibold text-slate-900 dark:text-slate-200 truncate">{author.name}</p>
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                <span>•</span>
                <span className="flex items-center gap-0.5 text-indigo-600 dark:text-indigo-400 font-medium">
                  <Clock className="w-3 h-3" />
                  {readingTime}m
                </span>
              </div>
            </div>
          </div>

          {/* Actions: Likes & Bookmark */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <button
              onClick={handleLikeToggle}
              className={`flex items-center gap-1 px-2 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                isLiked ? 'text-rose-500 font-bold' : ''
              }`}
              title="Like story"
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-500 text-rose-500 scale-110' : ''} transition-transform`} />
              <span>{likesCount}</span>
            </button>

            <button
              onClick={handleBookmarkToggle}
              className={`p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                isBookmarked ? 'text-indigo-600 dark:text-indigo-400' : ''
              }`}
              title={isBookmarked ? 'Remove from reading list' : 'Save to reading list'}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-indigo-600 dark:fill-indigo-400' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
