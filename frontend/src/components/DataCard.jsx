import { motion } from 'framer-motion';
import { Edit3, Trash2, Award, BookOpen, Mail, Hash, Sparkles, Lock, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DataCard({ item, activeTab, onEdit, onDelete }) {
  const { user } = useAuth();
  const isStudentTab = activeTab === 'students';

  // Authorization checks
  const isFacultyUser = user?.role === 'faculty';
  const isOwnStudentProfile = user?.role === 'student' && isStudentTab && user?._id === item._id;

  const canEdit = isFacultyUser || isOwnStudentProfile;
  const canDelete = isFacultyUser;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.94, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className={`glass-card rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden group ${
        isOwnStudentProfile ? 'ring-2 ring-emerald-500/50' : ''
      }`}
    >
      {/* Top Gradient Accent */}
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${
          isStudentTab ? 'from-cyan-400 via-indigo-500 to-purple-500' : 'from-amber-400 via-pink-500 to-indigo-500'
        }`}
      />

      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <img
              src={item.avatar}
              alt={item.name}
              className="h-14 w-14 rounded-2xl bg-slate-800/90 p-1 border border-white/10 shadow-inner"
            />
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 rounded-md bg-indigo-500/15 px-2 py-0.5 text-[11px] font-semibold text-indigo-300 border border-indigo-500/20">
                  {item.department}
                </span>
                {isOwnStudentProfile && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                    <UserCheck className="h-3 w-3" /> You
                  </span>
                )}
              </div>
              <h3 className="mt-1 text-base font-bold text-white leading-snug group-hover:text-indigo-300 transition-colors">
                {item.name}
              </h3>
              <p className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                <Hash className="h-3 w-3 text-slate-500" />
                {isStudentTab ? item.rollNo : `${item.empId} • ${item.designation}`}
              </p>
            </div>
          </div>

          {/* Role-Based Action Buttons */}
          <div className="flex items-center gap-1">
            {canEdit && (
              <button
                onClick={() => onEdit(item)}
                title={isOwnStudentProfile ? 'Edit My Profile' : 'Edit Record'}
                className="p-2 rounded-lg bg-slate-800/80 hover:bg-indigo-600/30 text-slate-300 hover:text-indigo-300 border border-white/5 transition-colors cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => onDelete(item._id)}
                title="Delete Record"
                className="p-2 rounded-lg bg-slate-800/80 hover:bg-rose-600/30 text-slate-300 hover:text-rose-300 border border-white/5 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
            {!canEdit && !canDelete && (
              <span
                title="View-Only Access"
                className="p-2 rounded-lg bg-slate-900/60 text-slate-500 border border-white/5"
              >
                <Lock className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        </div>

        {/* Metrics Grid */}
        {isStudentTab ? (
          <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl bg-slate-900/70 p-3 border border-white/5 text-center">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">CGPA</p>
              <p className="mt-0.5 text-sm font-extrabold text-emerald-400">{item.cgpa.toFixed(2)}</p>
            </div>
            <div className="border-x border-white/5">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Year</p>
              <p className="mt-0.5 text-sm font-bold text-white">Year {item.year}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Attend.</p>
              <p className="mt-0.5 text-sm font-bold text-cyan-400">{item.attendance}%</p>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-2.5">
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-900/70 p-3 border border-white/5 text-center">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
                  <Award className="h-3 w-3 text-amber-400" /> Experience
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-amber-300">{item.experience} Yrs</p>
              </div>
              <div className="border-l border-white/5">
                <p className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
                  <BookOpen className="h-3 w-3 text-pink-400" /> Papers
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-pink-300">{item.publications}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-white/[0.03] px-3 py-2 rounded-lg border border-white/5">
              <Sparkles className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
              <span className="truncate">{item.specialization}</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer Email */}
      <div className="mt-4 pt-3 border-t border-white/5 flex items-center gap-2 text-xs text-slate-400 truncate">
        <Mail className="h-3.5 w-3.5 text-slate-500 shrink-0" />
        <span className="truncate">{item.email}</span>
      </div>
    </motion.div>
  );
}