import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Save,
  Image as ImageIcon,
  Check,
  Eye,
  Bold,
  Italic,
  Heading2,
  Heading3,
  Code,
  Quote,
  List,
  Link2,
  Sparkles,
  X,
  Clock,
  Maximize2,
  Minimize2,
  HelpCircle,
  FileText,
  Table,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { useDocumentTitle, useLocalStorage } from '../hooks';

export default function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  useDocumentTitle(id ? 'Edit Story' : 'New Story');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [categories, setCategories] = useState('');
  const [tags, setTags] = useState('');
  const [status, setStatus] = useState('draft');
  const [publishedAt, setPublishedAt] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [coverPublicId, setCoverPublicId] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState('');
  const [activeTab, setActiveTab] = useState('split'); // 'split' | 'edit' | 'preview'
  const [zenMode, setZenMode] = useState(false);
  const [cheatsheetOpen, setCheatsheetOpen] = useState(false);
  const fileInputRef = useRef(null);

  // Live Metrics Calculation
  const wordsCount = content.trim() ? content.trim().split(/\s+/).filter(Boolean).length : 0;
  const charsCount = content.length;
  const readingTimeEstimate = Math.max(1, Math.ceil(wordsCount / 200));

  // Load existing article if editing, or restore local draft
  useEffect(() => {
    if (id) {
      const fetchPost = async () => {
        try {
          const res = await api.get('/posts/mine');
          const existing = res.data.posts?.find((p) => p._id === id);
          if (existing) {
            setTitle(existing.title || '');
            setContent(existing.content || '');
            setExcerpt(existing.excerpt || '');
            setCategories(existing.categories?.join(', ') || '');
            setTags(existing.tags?.join(', ') || '');
            setStatus(existing.status || 'draft');
            setCoverUrl(existing.coverUrl || '');
            setCoverPublicId(existing.coverPublicId || '');
            setIsFeatured(existing.isFeatured || false);
            if (existing.publishedAt) {
              setPublishedAt(new Date(existing.publishedAt).toISOString().slice(0, 16));
            }
          }
        } catch (err) {
          console.error('Failed to load post for edit:', err);
        }
      };
      fetchPost();
    } else {
      // Restore from localStorage if draft exists
      const savedDraft = localStorage.getItem('inkwell_editor_draft');
      if (savedDraft) {
        try {
          const parsed = JSON.parse(savedDraft);
          setTitle(parsed.title || '');
          setContent(parsed.content || '');
          setExcerpt(parsed.excerpt || '');
          setCategories(parsed.categories || '');
          setTags(parsed.tags || '');
          setCoverUrl(parsed.coverUrl || '');
          setAutoSaveStatus('Draft restored from previous session');
        } catch (e) {}
      }
    }
  }, [id]);

  // Requirement: Auto-save draft state to localStorage every 10 seconds
  useEffect(() => {
    if (id) return; // Only auto-save local draft for new posts

    const interval = setInterval(() => {
      if (title.trim() || content.trim()) {
        const draft = {
          title,
          content,
          excerpt,
          categories,
          tags,
          coverUrl,
          updatedAt: new Date().toISOString(),
        };
        localStorage.setItem('inkwell_editor_draft', JSON.stringify(draft));
        const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setAutoSaveStatus(`Auto-saved at ${timeString}`);
      }
    }, 10000); // 10 seconds

    return () => clearInterval(interval);
  }, [id, title, content, excerpt, categories, tags, coverUrl]);

  // Handle Cover Image Upload
  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      setUploadingImage(true);
      const res = await api.post('/uploads/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setCoverUrl(res.data.url);
      setCoverPublicId(res.data.public_id);
      toast.success('Cover image uploaded successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload cover image.');
    } finally {
      setUploadingImage(false);
    }
  };

  // Quick Markdown Insertion Helper
  const insertMarkdown = (before, after = '') => {
    const textarea = document.getElementById('markdown-textarea');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const replacement = `${before}${selectedText || 'text'}${after}`;

    const newContent = content.substring(0, start) + replacement + content.substring(end);
    setContent(newContent);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + (selectedText.length || 4));
    }, 0);
  };

  // Submit / Save Post
  const handleSavePost = async (targetStatus) => {
    if (!title.trim()) {
      toast.error('Please enter a title for the story.');
      return;
    }
    if (!content.trim()) {
      toast.error('Please write content in Markdown.');
      return;
    }

    const postPayload = {
      title: title.trim(),
      content,
      excerpt: excerpt.trim(),
      coverUrl,
      coverPublicId,
      categories: categories.split(',').map((c) => c.trim()).filter(Boolean),
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      status: targetStatus || status,
      publishedAt: publishedAt ? new Date(publishedAt).toISOString() : null,
      isFeatured,
    };

    try {
      setSaving(true);
      if (id) {
        await api.put(`/posts/${id}`, postPayload);
        toast.success('Story updated successfully!');
      } else {
        await api.post('/posts', postPayload);
        localStorage.removeItem('inkwell_editor_draft');
        toast.success('Story published to Inkwell!');
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save story.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={`min-h-screen bg-[#fcfbf9] dark:bg-[#070a13] pb-16 transition-colors ${zenMode ? 'fixed inset-0 z-50 overflow-y-auto' : ''}`}>
      {/* Top Action Header Bar */}
      <div className="sticky top-16 z-30 bg-white/95 dark:bg-[#0c101c]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-serif font-bold text-lg text-slate-900 dark:text-white">
            {id ? 'Edit Story' : 'Drafting Story'}
          </span>
          {autoSaveStatus && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-400 bg-slate-100 dark:bg-slate-800/60 px-3 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {autoSaveStatus}
            </span>
          )}
        </div>

        {/* Live Metrics & Save Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Live Word Count Ticker */}
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-400 font-mono px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800/60">
            <span>{wordsCount} words</span>
            <span>•</span>
            <span>{readingTimeEstimate}m read</span>
          </div>

          {/* Cheatsheet Button */}
          <button
            onClick={() => setCheatsheetOpen(true)}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Markdown syntax reference"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Zen Fullscreen Toggle */}
          <button
            onClick={() => setZenMode(!zenMode)}
            className={`p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors ${
              zenMode ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title={zenMode ? 'Exit Zen Mode' : 'Enter Zen Fullscreen Writing'}
          >
            {zenMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            onClick={() => handleSavePost('draft')}
            disabled={saving}
            className="px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
          >
            Save Draft
          </button>

          <button
            onClick={() => handleSavePost('published')}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition-all hover:scale-[1.02]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {saving ? 'Publishing...' : 'Publish Story'}
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Story Metadata Inputs Section (Hidden in Zen Mode) */}
        {!zenMode && (
          <div className="p-6 rounded-3xl bg-white dark:bg-[#0c101c] border border-slate-200/80 dark:border-slate-800/80 shadow-sm mb-6 space-y-4">
            {/* Cover Image Upload Area */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Cover Art
              </label>
              {coverUrl ? (
                <div className="relative group w-full h-48 sm:h-64 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                  <img src={coverUrl} alt="Cover preview" className="w-full h-full object-cover" />
                  <button
                    onClick={() => {
                      setCoverUrl('');
                      setCoverPublicId('');
                    }}
                    className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-900 transition-colors"
                    title="Remove cover"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-32 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl hover:border-indigo-500 flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-50/50 dark:bg-slate-900/40"
                >
                  <ImageIcon className="w-8 h-8 text-indigo-400 mb-2" />
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {uploadingImage ? 'Streaming buffer to Cloudinary...' : 'Click to upload cover image (or drag and drop)'}
                  </p>
                  <p className="text-[11px] text-slate-400">PNG, JPG, WEBP up to 5MB</p>
                </div>
              )}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleCoverUpload}
                accept="image/*"
                className="hidden"
              />
            </div>

            {/* Title */}
            <div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Story Title..."
                className="w-full font-serif font-extrabold text-2xl sm:text-4xl text-slate-900 dark:text-white bg-transparent border-0 border-b border-slate-200 dark:border-slate-800 pb-2 focus:ring-0 focus:outline-none focus:border-indigo-500 placeholder-slate-400"
              />
            </div>

            {/* Excerpt */}
            <div>
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="A compelling 1-2 sentence lead or summary for feed cards..."
                rows={2}
                className="w-full text-sm p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none font-serif"
              />
            </div>

            {/* Categories, Tags, Status, Scheduled Date */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-500">Categories / Topics</label>
                  <span className="text-[10px] text-slate-400">Click topic to add:</span>
                </div>
                <input
                  type="text"
                  value={categories}
                  onChange={(e) => setCategories(e.target.value)}
                  placeholder="e.g. Science, Technology"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {/* 1-Click Topic Inserter */}
                <div className="flex items-center gap-1.5 flex-wrap mt-2">
                  {['Science', 'Sports', 'News', 'Politics', 'Technology', 'Engineering', 'Design'].map((top) => (
                    <button
                      key={top}
                      type="button"
                      onClick={() => {
                        const currentList = categories.split(',').map((c) => c.trim()).filter(Boolean);
                        if (!currentList.some((c) => c.toLowerCase() === top.toLowerCase())) {
                          const updated = currentList.length > 0 ? `${categories.trim()}, ${top}` : top;
                          setCategories(updated);
                        }
                      }}
                      className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-600 border border-slate-200/60 dark:border-slate-700 transition-colors"
                    >
                      + {top}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="React, Architecture"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="draft">Draft</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="published">Published</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Publish Date / Schedule</label>
                <input
                  type="datetime-local"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Formatting Toolbar */}
        <div className="flex flex-wrap items-center gap-1 p-2 rounded-2xl bg-white dark:bg-[#0c101c] border border-slate-200/80 dark:border-slate-800/80 mb-3 shadow-xs">
          <button
            onClick={() => insertMarkdown('**', '**')}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title="Bold"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertMarkdown('*', '*')}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title="Italic"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertMarkdown('\n## ', '\n')}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title="Heading 2 (TOC Section)"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertMarkdown('\n### ', '\n')}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title="Heading 3 (TOC Sub-section)"
          >
            <Heading3 className="w-4 h-4" />
          </button>
          <span className="w-px h-4 bg-slate-200 dark:bg-slate-700 mx-1" />
          <button
            onClick={() => insertMarkdown('`', '`')}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title="Inline code"
          >
            <Code className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertMarkdown('\n```javascript\n', '\n```\n')}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-mono font-bold"
            title="Code block"
          >
            {'{ }'}
          </button>
          <button
            onClick={() => insertMarkdown('\n> ', '\n')}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title="Quote block"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertMarkdown('\n- ', '\n')}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title="Unordered list"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertMarkdown('[', '](https://)')}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title="Link"
          >
            <Link2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertMarkdown('\n| Column 1 | Column 2 |\n| :--- | :--- |\n| Value 1 | Value 2 |\n')}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title="Insert Table"
          >
            <Table className="w-4 h-4" />
          </button>
        </div>

        {/* Split Screen Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[550px]">
          {/* Left: Raw Markdown Editor */}
          <div>
            <textarea
              id="markdown-textarea"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Begin writing in Markdown... Use ## for section headers which dynamically populate the Table of Contents."
              className="w-full h-[620px] p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0c101c] text-slate-900 dark:text-white font-mono text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm resize-y"
            />
          </div>

          {/* Right: Live Sanitized Preview */}
          <div>
            <div className="h-[620px] overflow-y-auto p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0c101c] shadow-sm">
              <div className="flex items-center gap-1.5 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800/80 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Eye className="w-3.5 h-3.5 text-indigo-500" />
                Live Sanitized Preview
              </div>
              {content.trim() ? (
                <MarkdownRenderer content={content} />
              ) : (
                <p className="text-sm text-slate-400 italic font-serif">
                  Live formatted story will render here as you type...
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Cheatsheet Modal */}
      {cheatsheetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setCheatsheetOpen(false)} />
          <div className="relative w-full max-w-lg p-6 rounded-3xl bg-white dark:bg-[#0c101c] border border-slate-200 dark:border-slate-800 shadow-2xl z-10 text-xs space-y-4 animate-slide-up">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white">
                Markdown Reference Sheet
              </h3>
              <button onClick={() => setCheatsheetOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 font-mono text-[11px]">
              <div className="p-2 rounded bg-slate-50 dark:bg-slate-900 flex justify-between">
                <span>## Section Title</span>
                <span className="text-slate-400">Heading 2 (TOC Section)</span>
              </div>
              <div className="p-2 rounded bg-slate-50 dark:bg-slate-900 flex justify-between">
                <span>### Subtitle</span>
                <span className="text-slate-400">Heading 3</span>
              </div>
              <div className="p-2 rounded bg-slate-50 dark:bg-slate-900 flex justify-between">
                <span>**Bold Text**</span>
                <span className="text-slate-400">Strong emphasis</span>
              </div>
              <div className="p-2 rounded bg-slate-50 dark:bg-slate-900 flex justify-between">
                <span>*Italic Text*</span>
                <span className="text-slate-400">Emphasis</span>
              </div>
              <div className="p-2 rounded bg-slate-50 dark:bg-slate-900 flex justify-between">
                <span>`inline code`</span>
                <span className="text-slate-400">Code snippet</span>
              </div>
              <div className="p-2 rounded bg-slate-50 dark:bg-slate-900 flex justify-between">
                <span>&gt; Blockquote</span>
                <span className="text-slate-400">Editorial callout</span>
              </div>
              <div className="p-2 rounded bg-slate-50 dark:bg-slate-900 flex justify-between">
                <span>[Title](url)</span>
                <span className="text-slate-400">Hyperlink</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
