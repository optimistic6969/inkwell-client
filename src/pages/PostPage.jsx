import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  Bookmark,
  Share2,
  Clock,
  Eye,
  Calendar,
  ChevronLeft,
  Check,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Sliders,
  Maximize2,
  Minimize2,
  Twitter,
  Linkedin,
  Copy,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate, calculateReadingTime } from '../utils/readingTime';
import MarkdownRenderer from '../components/MarkdownRenderer';
import TableOfContents from '../components/TableOfContents';
import CommentSection from '../components/CommentSection';
import PostCard from '../components/PostCard';

export default function PostPage() {
  const { slug } = useParams();
  const { user, toggleBookmark } = useAuth();
  const toast = useToast();

  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Reaction State
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [floatingParticles, setFloatingParticles] = useState([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  // Reading Experience State
  const [scrollProgress, setScrollProgress] = useState(0);
  const [fontSize, setFontSize] = useState('text-base'); // 'text-sm' | 'text-base' | 'text-lg' | 'text-xl'
  const [fontFamily, setFontFamily] = useState('font-serif'); // 'font-serif' | 'font-sans' | 'font-mono'
  const [focusMode, setFocusMode] = useState(false);
  const [readerCustomizerOpen, setReaderCustomizerOpen] = useState(false);

  // Audio Reader (Speech Synthesis) State
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioPaused, setAudioPaused] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const speechUtteranceRef = useRef(null);

  // Scroll Progress Listener
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const currentProgress = (window.pageYOffset / totalHeight) * 100;
        setScrollProgress(Math.min(100, Math.max(0, currentProgress)));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch Post by Slug
  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/posts/${slug}`);
        const currentPost = res.data.post;
        setPost(currentPost);
        setRelatedPosts(res.data.relatedPosts || []);
        setLikesCount(currentPost.likes?.length || 0);

        if (user) {
          setIsLiked(currentPost.likes?.some((id) => id === user._id || id?._id === user._id));
          setIsBookmarked(
            user.bookmarks?.some((b) => (typeof b === 'object' ? b._id === currentPost._id : b === currentPost._id))
          );
        }

        // Dynamic Document Head Update
        document.title = `${currentPost.title} — Inkwell`;

        let metaDesc = document.querySelector('meta[name="description"]');
        if (!metaDesc) {
          metaDesc = document.createElement('meta');
          metaDesc.setAttribute('name', 'description');
          document.head.appendChild(metaDesc);
        }
        metaDesc.setAttribute('content', currentPost.excerpt || currentPost.title);
      } catch (err) {
        console.error('Failed to load article:', err);
        setError(err.response?.data?.message || 'Article could not be loaded.');
      } finally {
        setLoading(false);
      }
    };

    // Stop audio if navigating to a new post
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      setAudioPaused(false);
    }

    fetchPost();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug, user]);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Audio Reader Controls (Speech Synthesis)
  const handleToggleAudio = () => {
    if (!window.speechSynthesis) {
      toast.error('Audio Reader is not supported by your browser.');
      return;
    }

    if (isPlayingAudio) {
      if (audioPaused) {
        window.speechSynthesis.resume();
        setAudioPaused(false);
        toast.info('Resumed audio narration.');
      } else {
        window.speechSynthesis.pause();
        setAudioPaused(true);
        toast.info('Audio narration paused.');
      }
    } else {
      window.speechSynthesis.cancel();
      // Strip markdown syntax for natural reading voice
      const cleanText = `${post.title}. Written by ${post.authorId?.name || 'an Inkwell contributor'}. ${post.content
        .replace(/[#*`_~\[\]()>-]/g, ' ')
        .replace(/https?:\/\/\S+/g, '')}`;

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = playbackRate;
      utterance.pitch = 1;

      // Select an English voice if available
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find((v) => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha')));
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onend = () => {
        setIsPlayingAudio(false);
        setAudioPaused(false);
      };

      utterance.onerror = () => {
        setIsPlayingAudio(false);
        setAudioPaused(false);
      };

      speechUtteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setIsPlayingAudio(true);
      setAudioPaused(false);
      toast.success('Started audio narration.');
    }
  };

  const handleStopAudio = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      setAudioPaused(false);
      toast.info('Audio narration stopped.');
    }
  };

  const handleChangePlaybackRate = () => {
    const rates = [1, 1.25, 1.5];
    const nextIndex = (rates.indexOf(playbackRate) + 1) % rates.length;
    const nextRate = rates[nextIndex];
    setPlaybackRate(nextRate);
    toast.info(`Playback speed set to ${nextRate}x`);

    if (isPlayingAudio && !audioPaused) {
      // Re-trigger with new rate from current text
      handleStopAudio();
    }
  };

  // Interactive Reaction Clapping / Like with Particle Burst
  const handleLike = async () => {
    if (!user) {
      toast.info('Sign in to like stories on Inkwell.');
      return;
    }
    try {
      const nextLiked = !isLiked;
      setIsLiked(nextLiked);
      setLikesCount((prev) => (nextLiked ? prev + 1 : Math.max(0, prev - 1)));

      if (nextLiked) {
        // Trigger particle animation
        const particleId = Date.now();
        setFloatingParticles((prev) => [...prev, particleId]);
        setTimeout(() => {
          setFloatingParticles((prev) => prev.filter((id) => id !== particleId));
        }, 1200);
        toast.success('Applauded story!');
      }

      await api.post(`/posts/${post._id}/like`);
    } catch (err) {
      console.error('Like toggle failed:', err);
    }
  };

  // Bookmark Toggle
  const handleBookmark = async () => {
    if (!user) {
      toast.info('Sign in to save stories to your reading list.');
      return;
    }
    try {
      toggleBookmark(post._id);
      setIsBookmarked(!isBookmarked);
      toast.success(!isBookmarked ? 'Saved to Reading List' : 'Removed from Reading List');
      await api.post(`/posts/${post._id}/bookmark`);
    } catch (err) {
      console.error('Bookmark toggle failed:', err);
    }
  };

  // Share Actions
  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Article link copied to clipboard!');
    setShareOpen(false);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-serif text-slate-400">Loading Inkwell story...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="max-w-xl mx-auto my-20 p-8 text-center bg-white dark:bg-[#0c101c] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl">
        <h2 className="text-2xl font-serif font-bold text-slate-900 dark:text-white mb-3">Story Not Found</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">{error || 'The requested article does not exist or has been removed.'}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-md"
        >
          <ChevronLeft className="w-4 h-4" /> Return to Feed
        </Link>
      </div>
    );
  }

  const readingTime = calculateReadingTime(post.content);
  const author = post.authorId || { name: 'Editorial Contributor', avatarUrl: '', bio: '' };

  return (
    <article className="min-h-screen pb-24 transition-colors">
      {/* Sticky Scroll Progress Bar */}
      <div className="reading-progress-bar" style={{ width: `${scrollProgress}%` }} />

      {/* Top Banner Navigation Bar */}
      <div className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-[#070a13]/70 backdrop-blur-md py-3 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Journal
          </Link>

          {/* Audio Reader & View Controls Toolbar */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Interactive Audio Reader Button */}
            <div className="flex items-center rounded-full bg-slate-100 dark:bg-slate-800/80 p-0.5 border border-slate-200 dark:border-slate-700/80 text-xs">
              <button
                onClick={handleToggleAudio}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-all ${
                  isPlayingAudio
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600'
                }`}
                title={isPlayingAudio ? (audioPaused ? 'Resume listening' : 'Pause listening') : 'Listen to story with AI Voice'}
              >
                {isPlayingAudio && !audioPaused ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Pause</span>
                    {/* Animated sound wave bars */}
                    <div className="flex items-end gap-0.5 h-3 ml-1">
                      <div className="w-0.5 bg-white animate-sound-bar-1" />
                      <div className="w-0.5 bg-white animate-sound-bar-2" />
                      <div className="w-0.5 bg-white animate-sound-bar-3" />
                    </div>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
                    <span className="hidden sm:inline">{audioPaused ? 'Resume' : 'Listen'}</span>
                  </>
                )}
              </button>

              {isPlayingAudio && (
                <>
                  <button
                    onClick={handleChangePlaybackRate}
                    className="px-2 py-1 text-[11px] font-mono font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    title="Change speed rate"
                  >
                    {playbackRate}x
                  </button>
                  <button
                    onClick={handleStopAudio}
                    className="p-1 pr-2 text-slate-400 hover:text-rose-500"
                    title="Stop audio"
                  >
                    <VolumeX className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>

            {/* Reader Customizer Toggle */}
            <div className="relative">
              <button
                onClick={() => setReaderCustomizerOpen(!readerCustomizerOpen)}
                className={`p-1.5 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors ${
                  readerCustomizerOpen ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600' : ''
                }`}
                title="Reading preferences (Fonts & Sizing)"
              >
                <Sliders className="w-4 h-4" />
              </button>

              {readerCustomizerOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setReaderCustomizerOpen(false)} />
                  <div className="absolute right-0 mt-2 w-64 p-4 rounded-2xl bg-white dark:bg-[#0c101c] border border-slate-200 dark:border-slate-800 shadow-2xl z-50 text-xs space-y-4 animate-slide-up">
                    <div>
                      <p className="font-bold uppercase tracking-wider text-slate-400 text-[10px] mb-2">
                        Typeface
                      </p>
                      <div className="grid grid-cols-3 gap-1">
                        <button
                          onClick={() => setFontFamily('font-serif')}
                          className={`py-1.5 px-2 rounded-lg font-serif border ${
                            fontFamily === 'font-serif'
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-600 dark:text-indigo-300 font-bold'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          Serif
                        </button>
                        <button
                          onClick={() => setFontFamily('font-sans')}
                          className={`py-1.5 px-2 rounded-lg font-sans border ${
                            fontFamily === 'font-sans'
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-600 dark:text-indigo-300 font-bold'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          Sans
                        </button>
                        <button
                          onClick={() => setFontFamily('font-mono')}
                          className={`py-1.5 px-2 rounded-lg font-mono border ${
                            fontFamily === 'font-mono'
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-600 dark:text-indigo-300 font-bold'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          Mono
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="font-bold uppercase tracking-wider text-slate-400 text-[10px] mb-2">
                        Font Size
                      </p>
                      <div className="grid grid-cols-4 gap-1 text-center">
                        {[
                          { label: 'S', val: 'text-sm' },
                          { label: 'M', val: 'text-base' },
                          { label: 'L', val: 'text-lg' },
                          { label: 'XL', val: 'text-xl' },
                        ].map((s) => (
                          <button
                            key={s.val}
                            onClick={() => setFontSize(s.val)}
                            className={`py-1 rounded-lg border font-semibold ${
                              fontSize === s.val
                                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-600 dark:text-indigo-300'
                                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-300 font-medium">Focus Zen Mode</span>
                      <button
                        onClick={() => setFocusMode(!focusMode)}
                        className={`w-9 h-5 rounded-full transition-colors relative ${
                          focusMode ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform ${
                            focusMode ? 'translate-x-4' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Total Views Badge */}
            <span className="text-xs text-slate-400 hidden sm:flex items-center gap-1 ml-1">
              <Eye className="w-3.5 h-3.5" />
              {post.views}
            </span>
          </div>
        </div>
      </div>

      {/* Article Header */}
      <header className="max-w-4xl mx-auto px-4 sm:px-6 pt-12 pb-8 text-center">
        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-2 mb-4">
          {post.categories?.map((cat) => (
            <span
              key={cat}
              className="px-3.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/40"
            >
              {cat}
            </span>
          ))}
        </div>

        {/* Title */}
        <h1 className="font-serif font-extrabold text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-slate-900 dark:text-white tracking-tight leading-[1.15] mb-6">
          {post.title}
        </h1>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto mb-8 font-serif italic">
            "{post.excerpt}"
          </p>
        )}

        {/* Author Metadata Bar */}
        <div className="flex items-center justify-center gap-4 py-4 border-y border-slate-200/60 dark:border-slate-800/80">
          <img
            src={author.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${author.name}`}
            alt={author.name}
            className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-500/30"
          />
          <div className="text-left">
            <p className="text-sm font-bold text-slate-900 dark:text-white">{author.name}</p>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {formatDate(post.publishedAt || post.createdAt)}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-medium">
                <Clock className="w-3.5 h-3.5" />
                {readingTime} min read
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Featured Cover Image */}
      {post.coverUrl && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-12">
          <div className="aspect-[21/9] sm:aspect-[16/8] rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
            <img
              src={post.coverUrl}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}

      {/* Main Content & Sidebar Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Sticky Interactive Reaction Rail (Desktop) */}
          {!focusMode && (
            <div className="hidden lg:block lg:col-span-1">
              <div className="sticky top-32 flex flex-col items-center gap-4 py-4 px-2 rounded-full bg-white dark:bg-[#0c101c] border border-slate-200 dark:border-slate-800 shadow-md">
                {/* Like Button with Floating Burst Animation */}
                <div className="relative">
                  <button
                    onClick={handleLike}
                    className={`relative p-2.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                      isLiked ? 'text-rose-500' : 'text-slate-500'
                    }`}
                    title="Applaud story"
                  >
                    <Heart className={`w-5 h-5 ${isLiked ? 'fill-rose-500 scale-110' : ''} transition-transform`} />
                    <span className="text-[10px] font-bold block text-center mt-0.5">{likesCount}</span>
                  </button>

                  {/* Particle Bursts */}
                  {floatingParticles.map((id) => (
                    <span
                      key={id}
                      className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs font-bold text-rose-500 pointer-events-none animate-float-up"
                    >
                      +1
                    </span>
                  ))}
                </div>

                {/* Bookmark Button */}
                <button
                  onClick={handleBookmark}
                  className={`p-2.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                    isBookmarked ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'
                  }`}
                  title="Bookmark story"
                >
                  <Bookmark className={`w-5 h-5 ${isBookmarked ? 'fill-indigo-600 dark:fill-indigo-400' : ''}`} />
                </button>

                {/* Share Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShareOpen(!shareOpen)}
                    className="p-2.5 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Share story"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>

                  {shareOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShareOpen(false)} />
                      <div className="absolute left-12 top-0 w-44 rounded-2xl bg-white dark:bg-[#0c101c] border border-slate-200 dark:border-slate-800 shadow-xl p-1.5 z-50 animate-slide-up text-xs">
                        <button
                          onClick={handleCopyLink}
                          className="flex items-center gap-2 w-full p-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                        >
                          <Copy className="w-4 h-4 text-slate-400" /> Copy Link
                        </button>
                        <a
                          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(window.location.href)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setShareOpen(false)}
                          className="flex items-center gap-2 w-full p-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                        >
                          <Twitter className="w-4 h-4 text-sky-500" /> Share on X
                        </a>
                        <a
                          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setShareOpen(false)}
                          className="flex items-center gap-2 w-full p-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                        >
                          <Linkedin className="w-4 h-4 text-blue-600" /> LinkedIn
                        </a>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Center Column: Sanitized Markdown Body with Dynamic Reader Styling */}
          <div className={`${focusMode ? 'lg:col-span-10 lg:col-start-2 max-w-3xl mx-auto' : 'lg:col-span-8'}`}>
            <div className={`${fontFamily} ${fontSize} leading-relaxed transition-all`}>
              <MarkdownRenderer content={post.content} />
            </div>

            {/* Tags Section */}
            {post.tags && post.tags.length > 0 && (
              <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2 items-center">
                <span className="text-xs font-semibold text-slate-400">Filed under:</span>
                {post.tags.map((t) => (
                  <Link
                    key={t}
                    to={`/?tag=${encodeURIComponent(t)}`}
                    className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            )}

            {/* Author Bio Card */}
            <div className="mt-12 p-6 rounded-3xl bg-white dark:bg-[#0c101c] border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-5">
              <img
                src={author.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${author.name}`}
                alt={author.name}
                className="w-14 h-14 rounded-full object-cover ring-2 ring-indigo-500/30 shrink-0"
              />
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-600 dark:text-indigo-400">
                  Author Profile
                </span>
                <h4 className="font-serif font-bold text-xl text-slate-900 dark:text-white">
                  {author.name}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-serif">
                  {author.bio || 'Staff researcher and essayist at Inkwell Journal.'}
                </p>
              </div>
            </div>

            {/* Nested Comments Discussion */}
            <CommentSection postId={post._id} postAuthorId={author._id} />
          </div>

          {/* Right Column: Table of Contents (Hidden in Zen/Focus Mode) */}
          {!focusMode && (
            <div className="hidden lg:block lg:col-span-3">
              <TableOfContents markdown={post.content} />
            </div>
          )}
        </div>
      </div>

      {/* Related Stories Section */}
      {relatedPosts && relatedPosts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24 pt-12 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-serif font-bold text-2xl text-slate-900 dark:text-white">
              Related Essays & Stories
            </h3>
            <Link to="/" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              View all stories →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {relatedPosts.map((rPost) => (
              <PostCard key={rPost._id} post={rPost} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
