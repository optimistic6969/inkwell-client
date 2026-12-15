import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  CornerDownRight,
  Trash2,
  Send,
  ShieldCheck,
  ThumbsUp,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { formatDate } from '../utils/readingTime';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/axios';

// Single comment node (recursive for nested replies)
function CommentItem({ comment, postAuthorId, onReply, onDelete, isChild = false }) {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [repliesExpanded, setRepliesExpanded] = useState(true);

  // Local upvote reaction state
  const [upvotes, setUpvotes] = useState(Math.floor(Math.random() * 3));
  const [hasUpvoted, setHasUpvoted] = useState(false);

  const isOwner = user && comment.userId && user._id === comment.userId._id;
  const canDelete = isOwner || isAdmin;
  const isPostAuthor = postAuthorId && comment.userId && postAuthorId === comment.userId._id;

  const handleUpvote = () => {
    if (!user) {
      toast.info('Sign in to upvote comments.');
      return;
    }
    setHasUpvoted(!hasUpvoted);
    setUpvotes((prev) => (hasUpvoted ? Math.max(0, prev - 1) : prev + 1));
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || submitting) return;

    setSubmitting(true);
    try {
      await onReply(comment._id, replyText);
      setReplyText('');
      setReplyOpen(false);
      setRepliesExpanded(true);
      toast.success('Reply submitted!');
    } finally {
      setSubmitting(false);
    }
  };

  const author = comment.userId || { name: 'Inkwell Reader', avatarUrl: '', role: 'reader' };
  const repliesCount = comment.replies?.length || 0;

  return (
    <div className={`group/comment relative ${isChild ? 'pl-5 sm:pl-7 border-l-2 border-indigo-100 dark:border-indigo-950/80 mt-3' : 'mt-4'}`}>
      <div className="p-4 rounded-2xl bg-white dark:bg-[#0c101c] border border-slate-200/80 dark:border-slate-800/80 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-900/60 transition-all">
        {/* Comment Header */}
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2.5">
            <img
              src={author.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${author.name}`}
              alt={author.name}
              className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
            />
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                {author.name}
              </span>
              {isPostAuthor && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  Author
                </span>
              )}
              {author.role === 'admin' && !isPostAuthor && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                  Admin
                </span>
              )}
              <span className="text-[11px] text-slate-400">
                {formatDate(comment.createdAt)}
              </span>
            </div>
          </div>

          {canDelete && (
            <button
              onClick={() => onDelete(comment._id)}
              className="text-slate-400 hover:text-rose-500 p-1 rounded-lg transition-colors"
              title="Delete comment"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Comment Body */}
        <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed font-sans">
          {comment.body}
        </p>

        {/* Comment Actions: Upvote & Reply */}
        <div className="mt-3.5 pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <button
              onClick={handleUpvote}
              className={`flex items-center gap-1.5 py-1 px-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                hasUpvoted ? 'text-indigo-600 dark:text-indigo-400 font-bold' : ''
              }`}
              title="Upvote discussion"
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${hasUpvoted ? 'fill-current' : ''}`} />
              <span>{upvotes}</span>
            </button>

            {user && (
              <button
                onClick={() => setReplyOpen(!replyOpen)}
                className="flex items-center gap-1 py-1 px-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-slate-600 dark:text-slate-300 transition-colors"
              >
                <CornerDownRight className="w-3.5 h-3.5 text-indigo-500" />
                Reply
              </button>
            )}
          </div>

          {/* Toggle Replies Accordion */}
          {repliesCount > 0 && (
            <button
              onClick={() => setRepliesExpanded(!repliesExpanded)}
              className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              {repliesExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{repliesCount} {repliesCount === 1 ? 'reply' : 'replies'}</span>
            </button>
          )}
        </div>

        {/* Reply Form */}
        {replyOpen && (
          <form onSubmit={handleSendReply} className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Replying to ${author.name}...`}
              rows={2}
              required
              className="w-full text-xs p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setReplyOpen(false)}
                className="px-3 py-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !replyText.trim()}
                className="flex items-center gap-1 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-sm"
              >
                <Send className="w-3 h-3" />
                {submitting ? 'Replying...' : 'Submit Reply'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Recursive replies list */}
      {repliesExpanded && repliesCount > 0 && (
        <div className="space-y-3">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply._id}
              comment={reply}
              postAuthorId={postAuthorId}
              onReply={onReply}
              onDelete={onDelete}
              isChild={true}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CommentSection({ postId, postAuthorId }) {
  const { user } = useAuth();
  const toast = useToast();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/comments/post/${postId}`);
      setComments(res.data.comments || []);
    } catch (err) {
      console.error('Failed to load comments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (postId) {
      fetchComments();
    }
  }, [postId]);

  const handleCreateComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;

    try {
      setSubmitting(true);
      await api.post('/comments', {
        postId,
        body: newComment,
      });
      setNewComment('');
      toast.success('Your comment has been posted!');
      await fetchComments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (parentId, body) => {
    try {
      await api.post('/comments', {
        postId,
        parentId,
        body,
      });
      await fetchComments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post reply');
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Delete this comment and its replies?')) return;
    try {
      await api.delete(`/comments/${commentId}`);
      toast.success('Comment deleted.');
      await fetchComments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete comment');
    }
  };

  const totalDiscussionCount = comments.reduce((acc, c) => acc + 1 + (c.replies?.length || 0), 0);

  return (
    <section className="mt-16 pt-10 border-t border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="font-serif font-bold text-2xl text-slate-900 dark:text-white">
            Discussions
          </h2>
          <span className="ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300">
            {totalDiscussionCount}
          </span>
        </div>
      </div>

      {/* Main comment input form */}
      {user ? (
        <form onSubmit={handleCreateComment} className="mb-8 p-4 rounded-3xl bg-white dark:bg-[#0c101c] border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-start gap-3">
            <img
              src={user.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
              alt={user.name}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-500/30 shrink-0"
            />
            <div className="flex-1">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Join the discussion... Share a perspective or constructive feedback."
                rows={3}
                maxLength={2000}
                required
                className="w-full p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none placeholder-slate-400 font-sans"
              />
              <div className="flex items-center justify-between mt-2.5">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Sanitized against scripts • {2000 - newComment.length} chars left
                </span>
                <button
                  type="submit"
                  disabled={submitting || !newComment.trim()}
                  className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02]"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? 'Posting...' : 'Publish Comment'}
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="p-6 rounded-3xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200/60 dark:border-indigo-800/40 text-center mb-8">
          <p className="text-sm text-slate-600 dark:text-slate-300 font-serif">
            Join the conversation.{' '}
            <a href="/login" className="text-indigo-600 dark:text-indigo-400 font-semibold underline underline-offset-4">
              Sign in to Inkwell
            </a>{' '}
            to share your thoughts with fellow readers.
          </p>
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <div className="py-8 text-center">
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : comments.length === 0 ? (
        <div className="py-12 text-center text-slate-400 text-sm font-serif italic">
          No comments yet. Be the first to spark the discussion!
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              postAuthorId={postAuthorId}
              onReply={handleReply}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}
