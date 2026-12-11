import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Search,
  SlidersHorizontal,
  ShieldCheck,
  Database,
  Users,
  GraduationCap,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import API from '../api/axiosConfig';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export default function Home() {
  const [stats, setStats] = useState({ students: 0, faculty: 0, connected: false });

  useEffect(() => {
    const fetchLiveCounts = async () => {
      try {
        const [studentRes, facultyRes] = await Promise.all([
          API.get('/students'),
          API.get('/faculty'),
        ]);
        setStats({
          students: studentRes.data.count,
          faculty: facultyRes.data.count,
          connected: true,
        });
      } catch (err) {
        setStats((prev) => ({ ...prev, connected: false }));
      }
    };
    fetchLiveCounts();
  }, []);

  return (
    <div className="relative min-h-[calc(100vh-5rem)] overflow-hidden">
      {/* Animated Ambient Gradient Orbs */}
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.25, 0.4, 0.25] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-indigo-600/30 blur-[120px]"
      />
      <motion.div
        animate={{ scale: [1.1, 0.95, 1.1], opacity: [0.2, 0.35, 0.2] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-40 right-1/4 h-96 w-96 rounded-full bg-pink-600/25 blur-[130px]"
      />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto max-w-6xl px-4 pt-14 pb-20"
      >
        {/* Live Connection Pill */}
        <motion.div variants={itemVariants} className="flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full glass-panel px-4 py-1.5 text-xs font-medium text-slate-300">
            <span
              className={`h-2 w-2 rounded-full ${
                stats.connected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
              }`}
            />
            {stats.connected
              ? 'MongoDB Atlas & Express API Connected'
              : 'Connecting to Backend API...'}
          </div>
        </motion.div>

        {/* Hero Headline */}
        <motion.div variants={itemVariants} className="mt-8 text-center max-w-3xl mx-auto">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1]">
            Next-Gen Academic{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Intelligence & Directory
            </span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-400 leading-relaxed">
            Explore real-time student and faculty records powered by MongoDB query pipelines. Search instantly,
            sort across academic metrics, filter with live range sliders, and manage records seamlessly.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/directory"
              className="group flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all"
            >
              Launch Directory Explorer
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/login"
              className="rounded-2xl glass-panel hover:bg-white/10 px-7 py-3.5 text-sm font-semibold text-slate-200 transition-all"
            >
              Role-Based Sign In
            </Link>
          </div>
        </motion.div>

        {/* Live Database Metrics Banner */}
        <motion.div
          variants={itemVariants}
          className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-5"
        >
          <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/20">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Active Students</p>
              <p className="text-3xl font-extrabold text-white">{stats.students}</p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400 border border-amber-500/20">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Faculty Members</p>
              <p className="text-3xl font-extrabold text-white">{stats.faculty}</p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
              <Database className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">API Query Latency</p>
              <p className="text-3xl font-extrabold text-emerald-400">&lt; 45ms</p>
            </div>
          </div>
        </motion.div>

        {/* Bento Feature Grid */}
        <motion.div
          variants={itemVariants}
          className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          <div className="glass-card rounded-3xl p-6 md:col-span-2">
            <div className="inline-flex p-2.5 rounded-xl bg-indigo-500/15 text-indigo-400 mb-4">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <h3 className="text-xl font-bold text-white">Real-Time Search, Sort & Range Engine</h3>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed">
              Every keystroke, department toggle, sort selector, and CGPA/Experience range slider dynamically
              builds MongoDB regex and <code className="text-indigo-300">$gte / $lte</code> queries on your Express backend.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {['Regex Multi-Field Search', 'CGPA Range (0–10)', 'Experience Range (0–45 Yrs)', 'Multi-Criteria Sort'].map(
                (tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-300 border border-white/5"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400" /> {tag}
                  </span>
                )
              )}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6">
            <div className="inline-flex p-2.5 rounded-xl bg-pink-500/15 text-pink-400 mb-4">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-xl font-bold text-white">Dual-Schema JWT Auth</h3>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed">
              Separate Mongoose collections for Students and Faculty with bcrypt password hashing and role-aware
              session tokens.
            </p>
            <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-pink-300">
              <Sparkles className="h-4 w-4" /> Full CRUD Ready
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}