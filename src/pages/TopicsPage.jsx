import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Atom,
  Trophy,
  Newspaper,
  Landmark,
  Cpu,
  Layers,
  Palette,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import api from '../api/axios';
import PostCard from '../components/PostCard';

const TOPIC_DEFINITIONS = [
  {
    name: 'Science',
    icon: Atom,
    color: 'from-emerald-500 to-teal-600',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/40',
    borderColor: 'border-emerald-200 dark:border-emerald-800/40',
    textColor: 'text-emerald-700 dark:text-emerald-300',
    description: 'Cosmology, deep-infrared astronomy, quantum physics, and biomedical advances.',
  },
  {
    name: 'Sports',
    icon: Trophy,
    color: 'from-amber-500 to-orange-600',
    bgColor: 'bg-amber-50 dark:bg-amber-950/40',
    borderColor: 'border-amber-200 dark:border-amber-800/40',
    textColor: 'text-amber-700 dark:text-amber-300',
    description: 'Spatial pitch control models, tactical data science, and biomechanical analytics.',
  },
  {
    name: 'News',
    icon: Newspaper,
    color: 'from-blue-500 to-cyan-600',
    bgColor: 'bg-blue-50 dark:bg-blue-950/40',
    borderColor: 'border-blue-200 dark:border-blue-800/40',
    textColor: 'text-blue-700 dark:text-blue-300',
    description: 'Global infrastructure, renewable energy transitions, and planetary milestones.',
  },
  {
    name: 'Politics',
    icon: Landmark,
    color: 'from-purple-500 to-violet-600',
    bgColor: 'bg-purple-50 dark:bg-purple-950/40',
    borderColor: 'border-purple-200 dark:border-purple-800/40',
    textColor: 'text-purple-700 dark:text-purple-300',
    description: 'Digital sovereignty, generative media verification, and constitutional policy.',
  },
  {
    name: 'Technology',
    icon: Cpu,
    color: 'from-indigo-500 to-violet-600',
    bgColor: 'bg-indigo-50 dark:bg-indigo-950/40',
    borderColor: 'border-indigo-200 dark:border-indigo-800/40',
    textColor: 'text-indigo-700 dark:text-indigo-300',
    description: 'Neuromorphic silicon, edge AI models, semiconductor physics, and hardware.',
  },
  {
    name: 'Engineering',
    icon: Layers,
    color: 'from-slate-600 to-slate-800',
    bgColor: 'bg-slate-100 dark:bg-slate-900',
    borderColor: 'border-slate-200 dark:border-slate-800',
    textColor: 'text-slate-800 dark:text-slate-200',
    description: 'Distributed micro-frontends, high-throughput Node.js APIs, and web vitals.',
  },
  {
    name: 'Design',
    icon: Palette,
    color: 'from-rose-500 to-pink-600',
    bgColor: 'bg-rose-50 dark:bg-rose-950/40',
    borderColor: 'border-rose-200 dark:border-rose-800/40',
    textColor: 'text-rose-700 dark:text-rose-300',
    description: 'Fluid mathematical typography, design tokens, and WCAG accessibility standards.',
  },
];

export default function TopicsPage() {
  const [selectedTopic, setSelectedTopic] = useState('Science');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopicPosts = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/posts?category=${encodeURIComponent(selectedTopic)}&limit=6`);
        setPosts(res.data.posts || []);
      } catch (err) {
        console.error('Failed to load topic articles:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTopicPosts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedTopic]);

  const activeDef = TOPIC_DEFINITIONS.find((t) => t.name === selectedTopic) || TOPIC_DEFINITIONS[0];
  const IconComponent = activeDef.icon;

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/50">
          <Compass className="w-3.5 h-3.5" />
          Thematic Directory
        </div>
        <h1 className="font-serif font-extrabold text-4xl sm:text-5xl text-slate-900 dark:text-white tracking-tight">
          Explore Topics in Inkwell
        </h1>
        <p className="text-slate-600 dark:text-slate-300 font-serif text-base sm:text-lg">
          Deep dives, essays, and rigorous analysis categorized across modern disciplines.
        </p>
      </div>

      {/* Interactive Topics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-16">
        {TOPIC_DEFINITIONS.map((topic) => {
          const Icon = topic.icon;
          const isActive = selectedTopic === topic.name;
          return (
            <button
              key={topic.name}
              onClick={() => setSelectedTopic(topic.name)}
              className={`p-5 rounded-3xl text-left border transition-all duration-300 flex flex-col justify-between ${
                isActive
                  ? 'border-indigo-600 dark:border-indigo-500 bg-white dark:bg-[#0c101c] shadow-xl ring-2 ring-indigo-500/20 scale-[1.02]'
                  : 'border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0c101c] hover:border-indigo-300 dark:hover:border-indigo-900 shadow-xs'
              }`}
            >
              <div>
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center mb-3 bg-gradient-to-tr ${topic.color} text-white shadow-md`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-bold text-lg text-slate-900 dark:text-white mb-1">
                  {topic.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {topic.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <span>{isActive ? 'Active Topic' : 'View Articles'}</span>
                <ArrowRight className={`w-3.5 h-3.5 transition-transform ${isActive ? 'translate-x-1' : ''}`} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Topic Header & Articles Feed */}
      <div className="pt-8 border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-tr ${activeDef.color} text-white shadow-lg`}>
              <IconComponent className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
                {activeDef.name} Articles
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-serif">
                {activeDef.description}
              </p>
            </div>
          </div>

          <Link
            to={`/?category=${encodeURIComponent(activeDef.name)}`}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
          >
            Open in Main Feed <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Stories Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 animate-pulse bg-white dark:bg-[#0c101c]"
              >
                <div className="aspect-[16/9] bg-slate-200 dark:bg-slate-800 rounded-2xl" />
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-4/5" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="py-16 text-center rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0c101c]">
            <p className="text-slate-500 font-serif text-sm">
              No published stories found under {activeDef.name} yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
