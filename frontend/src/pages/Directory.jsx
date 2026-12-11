import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Plus,
  RotateCcw,
  GraduationCap,
  Users,
  Sparkles,
} from 'lucide-react';
import API from '../api/axiosConfig';
import DataCard from '../components/DataCard';
import CrudModal from '../components/CrudModal';

const DEPARTMENTS = ['ALL', 'CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'AI & DS'];

export default function Directory() {
  const [activeTab, setActiveTab] = useState('students'); // 'students' | 'faculty'
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  // Query States
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('ALL');
  const [sort, setSort] = useState('-createdAt');

  // Range States (Students: CGPA 0-10 | Faculty: Experience 0-45)
  const [minRange, setMinRange] = useState(0);
  const [maxRange, setMaxRange] = useState(10);

  // CRUD Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Reset range bounds when switching between Students and Faculty DB
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearch('');
    setDepartment('ALL');
    setSort('-createdAt');
    if (tab === 'students') {
      setMinRange(0);
      setMaxRange(10);
    } else {
      setMinRange(0);
      setMaxRange(45);
    }
  };

  // Fetch filtered/sorted data directly from Express + MongoDB
  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        search: search || undefined,
        department: department !== 'ALL' ? department : undefined,
        sort,
      };

      if (activeTab === 'students') {
        params.minCgpa = minRange;
        params.maxCgpa = maxRange;
      } else {
        params.minExp = minRange;
        params.maxExp = maxRange;
      }

      const { data } = await API.get(`/${activeTab}`, { params });
      setRecords(data.data);
    } catch (error) {
      console.error('Error fetching directory records:', error);
    } finally {
      setLoading(false);
    }
  }, [activeTab, search, department, sort, minRange, maxRange]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchRecords();
    }, 200);
    return () => clearTimeout(debounce);
  }, [fetchRecords]);

  // CRUD Handlers
  const handleSaveRecord = async (formData) => {
    try {
      if (editingItem) {
        await API.put(`/${activeTab}/${editingItem._id}`, formData);
      } else {
        await API.post(`/${activeTab}`, formData);
      }
      setModalOpen(false);
      setEditingItem(null);
      fetchRecords();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving record');
    }
  };

  const handleDeleteRecord = async (id) => {
    if (!window.confirm('Delete this record permanently from MongoDB?')) return;
    try {
      await API.delete(`/${activeTab}/${id}`);
      fetchRecords();
    } catch (error) {
      alert('Failed to delete record');
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setDepartment('ALL');
    setSort('-createdAt');
    if (activeTab === 'students') {
      setMinRange(0);
      setMaxRange(10);
    } else {
      setMinRange(0);
      setMaxRange(45);
    }
  };

  const isStudent = activeTab === 'students';
  const rangeLimit = isStudent ? 10 : 45;
  const rangeStep = isStudent ? 0.5 : 1;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-20">
      {/* Top Control Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
            Academic Directory
            <span className="rounded-full bg-indigo-500/20 px-3 py-0.5 text-xs font-bold text-indigo-300 border border-indigo-500/30">
              {records.length} Found
            </span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Live MongoDB Search, Sort, Range Filtering & Full CRUD Operations
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* DB Switcher Tabs */}
          <div className="flex rounded-2xl bg-slate-900/90 p-1.5 border border-white/10">
            {[
              { id: 'students', label: 'Students DB', icon: GraduationCap },
              { id: 'faculty', label: 'Faculty DB', icon: Users },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`relative flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="db-switcher-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Add Record CTA */}
          <button
            onClick={() => {
              setEditingItem(null);
              setModalOpen(true);
            }}
            className="flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add {isStudent ? 'Student' : 'Faculty'}
          </button>
        </div>
      </div>

      {/* Interactive Search, Sort & Range Control Bar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-6 glass-panel rounded-3xl p-5 shadow-xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* 1. Search Input */}
          <div className="md:col-span-4">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Search {isStudent ? 'Name / Roll No' : 'Name / EmpID / Skill'}
            </label>
            <div className="relative">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isStudent ? 'Search Aarav, 22CSE...' : 'Search Dr. Menon, AI...'}
                className="w-full rounded-xl bg-slate-900/90 border border-white/10 pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* 2. Department Filter */}
          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === 'ALL' ? 'All Depts' : dept}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Sort Dropdown */}
          <div className="md:col-span-3">
            <label className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              <ArrowUpDown className="h-3 w-3 text-indigo-400" /> Sort By
            </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="-createdAt">Newest Added</option>
              <option value="name">Name (A → Z)</option>
              <option value="-name">Name (Z → A)</option>
              {isStudent ? (
                <>
                  <option value="-cgpa">CGPA (High → Low)</option>
                  <option value="cgpa">CGPA (Low → High)</option>
                  <option value="-attendance">Attendance (High → Low)</option>
                </>
              ) : (
                <>
                  <option value="-experience">Experience (High → Low)</option>
                  <option value="experience">Experience (Low → High)</option>
                  <option value="-publications">Publications (Most → Least)</option>
                </>
              )}
            </select>
          </div>

          {/* 4. Range Slider (Min & Max) */}
          <div className="md:col-span-3 bg-slate-900/80 rounded-2xl p-3 border border-white/5">
            <div className="flex items-center justify-between text-[11px] font-semibold mb-1.5">
              <span className="flex items-center gap-1 text-indigo-300">
                <SlidersHorizontal className="h-3 w-3" />
                {isStudent ? 'CGPA Range' : 'Exp. Range'}
              </span>
              <span className="text-white font-bold">
                {minRange} – {maxRange} {isStudent ? '' : 'Yrs'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 items-center">
              <div>
                <span className="block text-[9px] uppercase text-slate-500">Min</span>
                <input
                  type="range"
                  min={0}
                  max={rangeLimit}
                  step={rangeStep}
                  value={minRange}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val <= maxRange) setMinRange(val);
                  }}
                  className="w-full"
                />
              </div>
              <div>
                <span className="block text-[9px] uppercase text-slate-500">Max</span>
                <input
                  type="range"
                  min={0}
                  max={rangeLimit}
                  step={rangeStep}
                  value={maxRange}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= minRange) setMaxRange(val);
                  }}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Reset Bar */}
        <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            Showing live results from <code className="text-indigo-300">/api/{activeTab}</code>
          </span>
          <button
            onClick={handleResetFilters}
            className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Reset Filters
          </button>
        </div>
      </motion.div>

      {/* Results Grid */}
      {loading ? (
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-56 rounded-2xl bg-slate-900/60 animate-pulse border border-white/5" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-12 glass-panel rounded-3xl p-12 text-center"
        >
          <p className="text-lg font-bold text-white">No matching records found</p>
          <p className="mt-1 text-sm text-slate-400">
            Try widening your {isStudent ? 'CGPA' : 'Experience'} range slider or clearing the search term.
          </p>
          <button
            onClick={handleResetFilters}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Reset All Filters
          </button>
        </motion.div>
      ) : (
        <motion.div layout className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {records.map((item) => (
              <DataCard
                key={item._id}
                item={item}
                activeTab={activeTab}
                onEdit={(record) => {
                  setEditingItem(record);
                  setModalOpen(true);
                }}
                onDelete={handleDeleteRecord}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Create / Update Modal */}
      <CrudModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleSaveRecord}
        activeTab={activeTab}
        initialData={editingItem}
      />
    </div>
  );
}