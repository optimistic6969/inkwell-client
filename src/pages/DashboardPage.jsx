import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Eye,
  Heart,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/readingTime';

export default function DashboardPage() {
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({ totalPosts: 0, totalViews: 0, totalLikes: 0 });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const toast = useToast();
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/posts/mine');
      setPosts(res.data.posts || []);
      setStats(res.data.stats || { totalPosts: 0, totalViews: 0, totalLikes: 0 });
    } catch (err) {
      console.error('Failed to load dashboard posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDelete = async (postId, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"? This cannot be undone.`)) return;

    try {
      await api.delete(`/posts/${postId}`);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      setStats((prev) => ({ ...prev, totalPosts: prev.totalPosts - 1 }));
      toast.success('Story deleted.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete post');
    }
  };

  const filteredPosts = posts.filter((post) => {
    if (filterStatus === 'all') return true;
    return post.status === filterStatus;
  });

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-slate-200/80 dark:border-slate-800/80">
        <div>
          <h1 className="font-serif font-bold text-3xl sm:text-4xl text-slate-900 dark:text-white">
            Author Studio
          </h1>
          <p className="text-sm text-slate-500 font-serif mt-1">
            Track reader metrics, revise published essays, and compose new work for Inkwell.
          </p>
        </div>
        <Link
          to="/editor"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-600/25 transition-all hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" />
          Write New Story
        </Link>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 my-8">
        <div className="p-6 rounded-3xl bg-white dark:bg-[#0c101c] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Stories</p>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              {stats.totalPosts}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#0c101c] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Reads</p>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              {stats.totalViews}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
            <Eye className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#0c101c] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Applauds & Likes</p>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              {stats.totalLikes}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <Heart className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 pb-4 mb-6 border-b border-slate-100 dark:border-slate-800/80 text-sm">
        {['all', 'published', 'draft', 'scheduled'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
              filterStatus === status
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {status} ({posts.filter((p) => (status === 'all' ? true : p.status === status)).length})
          </button>
        ))}
      </div>

      {/* Posts Table */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="py-20 text-center rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0c101c]">
          <p className="text-slate-500 text-sm mb-4 font-serif">No stories found under '{filterStatus}' status.</p>
          <Link
            to="/editor"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 shadow-md"
          >
            <Plus className="w-4 h-4" /> Start writing
          </Link>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#0c101c] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase font-bold text-slate-400">
                <tr>
                  <th className="py-4 px-6">Story</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4">Published Date</th>
                  <th className="py-4 px-4 text-center">Reads</th>
                  <th className="py-4 px-4 text-center">Likes</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredPosts.map((post) => (
                  <tr key={post._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="py-4 px-6 max-w-md">
                      <div className="flex items-center gap-3">
                        <img
                          src={post.coverUrl || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=300&q=80'}
                          alt={post.title}
                          className="w-12 h-12 rounded-xl object-cover bg-slate-100 dark:bg-slate-800 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white truncate">
                            {post.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            {post.isFeatured && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                                <Sparkles className="w-3 h-3" /> Featured
                              </span>
                            )}
                            <span className="text-xs text-slate-400 truncate">
                              /{post.slug}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      {post.status === 'published' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Published
                        </span>
                      )}
                      {post.status === 'draft' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300">
                          <AlertCircle className="w-3.5 h-3.5" /> Draft
                        </span>
                      )}
                      {post.status === 'scheduled' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300">
                          <Clock className="w-3.5 h-3.5" /> Scheduled
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-xs text-slate-400 whitespace-nowrap">
                      {post.publishedAt ? formatDate(post.publishedAt) : 'Not published'}
                    </td>

                    <td className="py-4 px-4 text-center font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {post.views || 0}
                    </td>

                    <td className="py-4 px-4 text-center font-mono text-xs font-semibold text-rose-600 dark:text-rose-400">
                      {post.likes?.length || 0}
                    </td>

                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {post.status === 'published' && (
                          <Link
                            to={`/post/${post.slug}`}
                            target="_blank"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="View live"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                        )}
                        <Link
                          to={`/editor/${post._id}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Edit post"
                        >
                          <Edit3 className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(post._id, post.title)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Delete post"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
