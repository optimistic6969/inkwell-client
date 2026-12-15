import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Filter,
  ChevronLeft,
  ChevronRight,
  X,
  Clock,
  Flame,
  ArrowUpDown,
  BookOpen,
} from 'lucide-react';
import api from '../api/axios';
import PostCard from '../components/PostCard';
import { formatDate, calculateReadingTime } from '../utils/readingTime';
import { useDebounce, useDocumentTitle } from '../hooks';

export default function HomePage() {
  useDocumentTitle('Stories & Dispatches');
  const [searchParams, setSearchParams] = useSearchParams();
  const currentCategory = searchParams.get('category') || '';
  const currentTag = searchParams.get('tag') || '';
  const currentSearch = searchParams.get('search') || '';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  const [posts, setPosts] = useState([]);
  const [featuredPosts, setFeaturedPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(currentSearch);
  const [sortBy, setSortBy] = useState('latest'); // 'latest' | 'trending' | 'popular'

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== currentSearch) {
        const nextParams = new URLSearchParams(searchParams);
        if (searchInput.trim()) {
          nextParams.set('search', searchInput.trim());
        } else {
          nextParams.delete('search');
        }
        nextParams.set('page', '1');
        setSearchParams(nextParams);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch articles
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          page: currentPage.toString(),
          limit: '6',
        });
        if (currentCategory) params.set('category', currentCategory);
        if (currentTag) params.set('tag', currentTag);
        if (currentSearch) params.set('search', currentSearch);

        const res = await api.get(`/posts?${params.toString()}`);
        let fetchedPosts = res.data.posts || [];

        // Client-side sort refinement
        if (sortBy === 'trending') {
          fetchedPosts = [...fetchedPosts].sort((a, b) => (b.views || 0) - (a.views || 0));
        } else if (sortBy === 'popular') {
          fetchedPosts = [...fetchedPosts].sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
        }

        setPosts(fetchedPosts);
        setTotalPages(res.data.totalPages || 1);
        setTotalPosts(res.data.total || 0);
        if (res.data.categories) setCategories(res.data.categories);
        if (res.data.tags) setTags(res.data.tags);
      } catch (err) {
        console.error('Failed to load posts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, [currentCategory, currentTag, currentSearch, currentPage, sortBy]);

  // Fetch featured posts for hero section once
  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/posts?featured=true&limit=2');
        setFeaturedPosts(res.data.posts || []);
      } catch (err) {
        console.error('Failed to load featured posts:', err);
      }
    };
    fetchFeatured();
  }, []);

  const handleCategorySelect = (category) => {
    const nextParams = new URLSearchParams(searchParams);
    if (category === currentCategory || !category) {
      nextParams.delete('category');
    } else {
      nextParams.set('category', category);
    }
    nextParams.set('page', '1');
    setSearchParams(nextParams);
  };

  const handleTagSelect = (tag) => {
    const nextParams = new URLSearchParams(searchParams);
    if (tag === currentTag || !tag) {
      nextParams.delete('tag');
    } else {
      nextParams.set('tag', tag);
    }
    nextParams.set('page', '1');
    setSearchParams(nextParams);
  };

  const clearAllFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const mainFeatured = featuredPosts[0];

  return (
    <div className="min-h-screen">
      {/* Editorial Hero Section with Featured Article */}
      {!currentCategory && !currentTag && !currentSearch && currentPage === 1 && mainFeatured && (
        <section className="relative border-b border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-b from-[#fbfbfa] via-indigo-50/20 to-[#fbfbfa] dark:from-[#070a13] dark:via-indigo-950/20 dark:to-[#070a13] py-14 md:py-20 transition-colors">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 mb-6 border border-indigo-200 dark:border-indigo-800 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              Featured Cover Story
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
              {/* Featured Left Content */}
              <div className="lg:col-span-7 space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  {mainFeatured.categories?.map((cat) => (
                    <span
                      key={cat}
                      className="px-3 py-0.5 text-xs font-semibold rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/50"
                    >
                      {cat}
                    </span>
                  ))}
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {calculateReadingTime(mainFeatured.content)}m read
                  </span>
                </div>

                <h1 className="font-serif font-extrabold text-3xl sm:text-4xl lg:text-5xl text-slate-900 dark:text-white leading-[1.15] tracking-tight">
                  <Link
                    to={`/post/${mainFeatured.slug}`}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    {mainFeatured.title}
                  </Link>
                </h1>

                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl font-serif">
                  {mainFeatured.excerpt}
                </p>

                {/* Author Info */}
                <div className="pt-2 flex items-center gap-3.5">
                  <img
                    src={mainFeatured.authorId?.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${mainFeatured.authorId?.name}`}
                    alt={mainFeatured.authorId?.name}
                    className="w-11 h-11 rounded-full object-cover ring-2 ring-indigo-500/30"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {mainFeatured.authorId?.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatDate(mainFeatured.publishedAt || mainFeatured.createdAt)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Featured Cover Image */}
              <div className="lg:col-span-5">
                <Link
                  to={`/post/${mainFeatured.slug}`}
                  className="group relative block rounded-3xl overflow-hidden shadow-2xl aspect-[4/3] bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800"
                >
                  <img
                    src={mainFeatured.coverUrl || 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80'}
                    alt={mainFeatured.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                    <span className="text-sm font-semibold text-white underline underline-offset-4">
                      Read full article →
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Feed Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Thematic Desks Quick Hub */}
        <div className="mb-10 p-6 rounded-3xl bg-white dark:bg-[#0c101c] border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-base">🧭</span>
              <h2 className="font-serif font-bold text-lg text-slate-900 dark:text-white">
                Thematic Desks
              </h2>
            </div>
            <Link
              to="/topics"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Explore all topics hub →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-2.5">
            {[
              { name: 'Science', icon: '🔬', color: 'hover:border-emerald-500 hover:text-emerald-600' },
              { name: 'Sports', icon: '⚽', color: 'hover:border-amber-500 hover:text-amber-600' },
              { name: 'News', icon: '📰', color: 'hover:border-blue-500 hover:text-blue-600' },
              { name: 'Politics', icon: '🏛️', color: 'hover:border-purple-500 hover:text-purple-600' },
              { name: 'Technology', icon: '💻', color: 'hover:border-indigo-500 hover:text-indigo-600' },
              { name: 'Engineering', icon: '🛠️', color: 'hover:border-slate-500 hover:text-slate-600' },
              { name: 'Design', icon: '🎨', color: 'hover:border-rose-500 hover:text-rose-600' },
            ].map((desk) => {
              const isSelected = currentCategory.toLowerCase() === desk.name.toLowerCase();
              return (
                <button
                  key={desk.name}
                  onClick={() => handleCategorySelect(desk.name)}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    isSelected
                      ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 font-bold text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-500/20'
                      : `border-slate-200/70 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 ${desk.color}`
                  }`}
                >
                  <span className="text-xl block mb-1">{desk.icon}</span>
                  <span className="text-xs font-medium block truncate">{desk.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search, Filter & Sort Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200/80 dark:border-slate-800/80">
          {/* Debounced Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by title, topic, or keyword..."
              className="w-full pl-10 pr-9 py-2 rounded-2xl text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c101c] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Interactive Sorting Pills */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-[#0c101c] border border-slate-200 dark:border-slate-800 shadow-xs text-xs">
            <button
              onClick={() => setSortBy('latest')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all ${
                sortBy === 'latest'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Latest
            </button>
            <button
              onClick={() => setSortBy('trending')}
              className={`px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1 transition-all ${
                sortBy === 'trending'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              Trending
            </button>
            <button
              onClick={() => setSortBy('popular')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all ${
                sortBy === 'popular'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Most Loved
            </button>
          </div>
        </div>

        {/* Active Filters Display */}
        {(currentCategory || currentTag || currentSearch) && (
          <div className="flex items-center gap-2 flex-wrap mb-6">
            <span className="text-xs text-slate-400 font-medium">Filtering by:</span>
            {currentCategory && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300">
                Category: {currentCategory}
                <button onClick={() => handleCategorySelect('')}><X className="w-3 h-3" /></button>
              </span>
            )}
            {currentTag && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-300">
                Tag: #{currentTag}
                <button onClick={() => handleTagSelect('')}><X className="w-3 h-3" /></button>
              </span>
            )}
            {currentSearch && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                "{currentSearch}"
                <button onClick={() => setSearchInput('')}><X className="w-3 h-3" /></button>
              </span>
            )}
            <button
              onClick={clearAllFilters}
              className="text-xs font-semibold text-rose-500 hover:underline ml-1"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Topic Pills Carousel */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 text-sm">
          <button
            onClick={() => handleCategorySelect('')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              !currentCategory
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-md'
                : 'bg-white dark:bg-[#0c101c] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            All Topics
          </button>
          {[
            { name: 'Science', icon: '🔬' },
            { name: 'Sports', icon: '⚽' },
            { name: 'News', icon: '📰' },
            { name: 'Politics', icon: '🏛️' },
            { name: 'Technology', icon: '💻' },
            { name: 'Engineering', icon: '🛠️' },
            { name: 'Design', icon: '🎨' },
          ].map((cat) => (
            <button
              key={cat.name}
              onClick={() => handleCategorySelect(cat.name)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                currentCategory.toLowerCase() === cat.name.toLowerCase()
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-white dark:bg-[#0c101c] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Article Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 animate-pulse bg-white dark:bg-[#0c101c]"
              >
                <div className="aspect-[16/9] bg-slate-200 dark:bg-slate-800 rounded-2xl" />
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-4/5" />
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="py-24 text-center rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0c101c]">
            <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="font-serif font-bold text-xl text-slate-900 dark:text-white mb-2">
              No matching stories found
            </h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6 font-serif">
              Try adjusting your query or explore other categories to discover new essays and research.
            </p>
            <button
              onClick={clearAllFilters}
              className="px-5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-md"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-14 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Page <span className="font-semibold text-slate-900 dark:text-white">{currentPage}</span> of{' '}
              <span className="font-semibold text-slate-900 dark:text-white">{totalPages}</span> ({totalPosts} total stories)
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage <= 1}
                onClick={() => {
                  const nextParams = new URLSearchParams(searchParams);
                  nextParams.set('page', (currentPage - 1).toString());
                  setSearchParams(nextParams);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              <button
                disabled={currentPage >= totalPages}
                onClick={() => {
                  const nextParams = new URLSearchParams(searchParams);
                  nextParams.set('page', (currentPage + 1).toString());
                  setSearchParams(nextParams);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
