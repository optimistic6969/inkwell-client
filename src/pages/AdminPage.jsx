import React, { useState, useEffect } from 'react';
import {
  Users,
  FileText,
  MessageSquare,
  Sparkles,
  Shield,
  Eye,
  CheckCircle,
  XCircle,
  Trash2,
  Search,
  ExternalLink,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/readingTime';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'posts' | 'comments'
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const toast = useToast();

  // Fetch overview stats
  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data.stats);
    } catch (err) {
      console.error('Failed to load admin stats:', err);
    }
  };

  // Fetch users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/admin/users?search=${encodeURIComponent(searchQuery)}`);
      setUsers(res.data.users || []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch posts
  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/admin/posts?search=${encodeURIComponent(searchQuery)}`);
      setPosts(res.data.posts || []);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch comments
  const fetchComments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/comments');
      setComments(res.data.comments || []);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'posts') fetchPosts();
    if (activeTab === 'comments') fetchComments();
  }, [activeTab, searchQuery]);

  // Handle user role change
  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
      );
      toast.success(`User role changed to ${newRole}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user role');
    }
  };

  // Handle post featured toggle
  const handleFeatureToggle = async (postId) => {
    try {
      const res = await api.patch(`/admin/posts/${postId}/feature`);
      setPosts((prev) =>
        prev.map((p) => (p._id === postId ? { ...p, isFeatured: res.data.isFeatured } : p))
      );
      toast.success(res.data.isFeatured ? 'Story marked as Featured' : 'Featured flag removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to toggle featured status');
    }
  };

  // Handle comment approval toggle
  const handleCommentApproval = async (commentId) => {
    try {
      const res = await api.patch(`/admin/comments/${commentId}/approve`);
      setComments((prev) =>
        prev.map((c) => (c._id === commentId ? { ...c, isApproved: res.data.isApproved } : c))
      );
      toast.success(res.data.isApproved ? 'Comment approved' : 'Comment suppressed from public view');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to toggle comment approval');
    }
  };

  // Delete post
  const handleDeletePost = async (postId) => {
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await api.delete(`/admin/posts/${postId}`);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      fetchStats();
      toast.success('Post deleted by admin.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete post');
    }
  };

  // Delete comment
  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment permanently?')) return;
    try {
      await api.delete(`/admin/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      fetchStats();
      toast.success('Comment deleted.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete comment');
    }
  };

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <h1 className="font-serif font-bold text-3xl sm:text-4xl text-slate-900 dark:text-white">
              Inkwell Governance
            </h1>
          </div>
          <p className="text-sm text-slate-500 font-serif mt-1">
            Global publication administration, role management, cover story curation, and moderation.
          </p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 my-6 border-b border-slate-200 dark:border-slate-800 text-sm overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-xs uppercase tracking-wider transition-all ${
            activeTab === 'overview'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" /> Overview
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-xs uppercase tracking-wider transition-all ${
            activeTab === 'users'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" /> User Directory
        </button>

        <button
          onClick={() => setActiveTab('posts')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-xs uppercase tracking-wider transition-all ${
            activeTab === 'posts'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" /> Content & Featuring
        </button>

        <button
          onClick={() => setActiveTab('comments')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-xs uppercase tracking-wider transition-all ${
            activeTab === 'comments'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <MessageSquare className="w-4 h-4" /> Moderation
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-3xl bg-white dark:bg-[#0c101c] border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Users</p>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                {stats?.totalUsers || 0}
              </p>
            </div>
            <div className="p-6 rounded-3xl bg-white dark:bg-[#0c101c] border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Published Stories</p>
              <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {stats?.publishedPosts || 0}
              </p>
            </div>
            <div className="p-6 rounded-3xl bg-white dark:bg-[#0c101c] border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Platform Reads</p>
              <p className="text-3xl font-extrabold text-cyan-600 dark:text-cyan-400 mt-1">
                {stats?.totalViews || 0}
              </p>
            </div>
            <div className="p-6 rounded-3xl bg-white dark:bg-[#0c101c] border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Discussions</p>
              <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {stats?.totalComments || 0}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: USERS DIRECTORY */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search user by name or email..."
                className="w-full pl-10 pr-4 py-2 rounded-2xl text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0c101c] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-[#0c101c] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase font-bold text-slate-400">
                <tr>
                  <th className="py-4 px-6">User</th>
                  <th className="py-4 px-4">Email</th>
                  <th className="py-4 px-4">Current Role</th>
                  <th className="py-4 px-4">Joined</th>
                  <th className="py-4 px-6 text-right">Promote / Demote</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                    <td className="py-4 px-6 flex items-center gap-3">
                      <img
                        src={u.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${u.name}`}
                        alt={u.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <span className="font-semibold text-slate-900 dark:text-white">{u.name}</span>
                    </td>
                    <td className="py-4 px-4 text-slate-500 text-xs">{u.email}</td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-block px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                          u.role === 'admin'
                            ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                            : u.role === 'author'
                            ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-400">{formatDate(u.createdAt)}</td>
                    <td className="py-4 px-6 text-right">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="text-xs p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="reader">Reader</option>
                        <option value="author">Author</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CONTENT & FEATURING */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#0c101c] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase font-bold text-slate-400">
                <tr>
                  <th className="py-4 px-6">Story</th>
                  <th className="py-4 px-4">Author</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4 text-center">Featured State</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {posts.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                    <td className="py-4 px-6 max-w-sm">
                      <p className="font-semibold text-slate-900 dark:text-white truncate">{p.title}</p>
                      <span className="text-xs text-slate-400">/{p.slug}</span>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600 dark:text-slate-300">
                      {p.authorId?.name || 'Unknown'}
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-xs capitalize font-semibold">{p.status}</span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => handleFeatureToggle(p._id)}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                          p.isFeatured
                            ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 shadow-xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {p.isFeatured ? 'Cover Featured' : 'Standard'}
                      </button>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleDeletePost(p._id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="Delete post"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: COMMENT MODERATION */}
      {activeTab === 'comments' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#0c101c] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase font-bold text-slate-400">
                <tr>
                  <th className="py-4 px-6">Comment</th>
                  <th className="py-4 px-4">User</th>
                  <th className="py-4 px-4">Story</th>
                  <th className="py-4 px-4 text-center">Approval</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {comments.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                    <td className="py-4 px-6 max-w-md">
                      <p className="text-xs text-slate-800 dark:text-slate-200 line-clamp-2 leading-relaxed font-sans">
                        {c.body}
                      </p>
                      <span className="text-[10px] text-slate-400">{formatDate(c.createdAt)}</span>
                    </td>
                    <td className="py-4 px-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {c.userId?.name || 'User'}
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-500 truncate max-w-[140px]">
                      {c.postId?.title || 'Story'}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => handleCommentApproval(c._id)}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                          c.isApproved
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {c.isApproved ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        {c.isApproved ? 'Approved' : 'Hidden'}
                      </button>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleDeleteComment(c._id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Delete comment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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
