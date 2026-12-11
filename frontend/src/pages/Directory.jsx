import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  Plus,
  Users,
  GraduationCap,
  ArrowUpDown,
  RotateCcw,
  Shield,
  Loader2,
  Database,
} from 'lucide-react';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';
import DataCard from '../components/DataCard';
import CrudModal from '../components/CrudModal';

const DEPARTMENTS = ['ALL', 'CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'AI & DS'];
const DESIGNATIONS = ['ALL', 'Professor', 'Associate Professor', 'Assistant Professor', 'HOD'];

export default function Directory() {
  const { user } = useAuth();
  const isFaculty = user?.role === 'faculty';

  // Active tab: 'students' | 'faculty'
  const [activeTab, setActiveTab] = useState('students');
  const isStudent = activeTab === 'students';

  // Data & UI states
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search, Filter, Range, and Sort states
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('ALL');
  const [year, setYear] = useState('ALL');
  const [designation, setDesignation] = useState('ALL');
  const [minCgpa, setMinCgpa] = useState(0);
  const [maxCgpa, setMaxCgpa] = useState(10);
  const [minExp, setMinExp] = useState(0);
  const [maxExp, setMaxExp] = useState(45);
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Fetch records from Express API
  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        search: search.trim() || undefined,
        department: department !== 'ALL' ? department : undefined,
        sortBy,
        order,
      };

      if (isStudent) {
        if (year !== 'ALL') params.year = year;
        params.minCgpa = minCgpa;
        params.maxCgpa = maxCgpa;
      } else {
        if (designation !== 'ALL') params.designation = designation;
        params.minExp = minExp;
        params.maxExp = maxExp;
      }

      const endpoint = isStudent ? '/students' : '/faculty';
      const { data } = await api.get(endpoint, { params });
      const list = Array.isArray(data)
      ? data
      : data?.students || data?.faculty || data?.data || [];
      setRecords(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load directory records from server.');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [
    isStudent,
    search,
    department,
    year,
    designation,
    minCgpa,
    maxCgpa,
    minExp,
    maxExp,
    sortBy,
    order,
  ]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchRecords();
    }, 200);
    return () => clearTimeout(debounce);
  }, [fetchRecords]);

  // Switch between Students and Faculty tabs safely
  const handleTabChange = (tab) => {
    if (tab === activeTab) return;
    setRecords([]); // Immediately clear old tab items to prevent stale prop crashes
    setLoading(true);
    setDepartment('ALL');
    setYear('ALL');
    setDesignation('ALL');
    setSortBy('createdAt');
    setOrder('desc');
    setActiveTab(tab);
  };

  // Reset all active filters
  const handleResetFilters = () => {
    setSearch('');
    setDepartment('ALL');
    setYear('ALL');
    setDesignation('ALL');
    setMinCgpa(0);
    setMaxCgpa(10);
    setMinExp(0);
    setMaxExp(45);
    setSortBy('createdAt');
    setOrder('desc');
  };

  // Open modal in Edit mode
  const handleEdit = (item) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  // Create or Update record
  const handleSave = async (formData) => {
    try {
      const endpoint = isStudent ? '/students' : '/faculty';
      if (editingItem?._id) {
        await api.put(`${endpoint}/${editingItem._id}`, formData);
      } else {
        await api.post(endpoint, formData);
      }
      setModalOpen(false);
      setEditingItem(null);
      fetchRecords();
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed. Check your role permissions.');
    }
  };

  // Delete record (Faculty only)
  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete this ${isStudent ? 'student' : 'faculty'} record?`)) {
      return;
    }
    try {
      const endpoint = isStudent ? '/students' : '/faculty';
      await api.delete(`${endpoint}/${id}`);
      setRecords((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed. Only Faculty can delete records.');
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Top Header & Database Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 text-xs font-medium text-indigo-300 mb-2">
            <Database className="h-3.5 w-3.5" /> Live MongoDB Explorer
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Academic <span className="text-gradient">Directory</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Tab Switcher */}
          <div className="glass-panel p-1.5 rounded-2xl flex items-center gap-1 border border-white/10">
            <button
              type="button"
              onClick={() => handleTabChange('students')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isStudent
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <GraduationCap className="h-4 w-4" /> Students DB
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('faculty')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                !isStudent
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users className="h-4 w-4" /> Faculty DB
            </button>
          </div>

          {/* Role-Based Action Button / Permission Indicator */}
          {isFaculty ? (
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setModalOpen(true);
              }}
              className="flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add {isStudent ? 'Student' : 'Faculty'}
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-2xl glass-panel px-4 py-2.5 text-xs font-medium text-slate-300 border border-white/10">
              <Shield className="h-4 w-4 text-indigo-400" />
              {user?.role === 'student'
                ? 'Student Mode: View All • Edit Own Profile'
                : 'Guest Mode: Read-Only Access'}
            </div>
          )}
        </div>
      </div>

      {/* Search, Filter, Range & Sort Control Panel */}
      <div className="glass-panel rounded-3xl p-5 mb-8 border border-white/10 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isStudent
                  ? 'Search name, roll no, email, dept...'
                  : 'Search name, emp ID, specialization...'
              }
              className="w-full rounded-xl bg-slate-900/90 border border-white/10 pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Department Filter */}
          <div className="md:col-span-2">
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === 'ALL' ? 'All Depts' : dept}
                </option>
              ))}
            </select>
          </div>

          {/* Year (Student) OR Designation (Faculty) Filter */}
          <div className="md:col-span-2">
            {isStudent ? (
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="ALL">All Years</option>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </select>
            ) : (
              <select
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                {DESIGNATIONS.map((des) => (
                  <option key={des} value={des}>
                    {des === 'ALL' ? 'All Roles' : des}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Sort Field & Order */}
          <div className="md:col-span-3 flex gap-2">
            <div className="relative flex-1">
              <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-xl bg-slate-900/90 border border-white/10 pl-8 pr-2 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="createdAt">Recent</option>
                <option value="name">Name</option>
                {isStudent ? (
                  <>
                    <option value="cgpa">CGPA</option>
                    <option value="attendance">Attendance</option>
                    <option value="year">Year</option>
                  </>
                ) : (
                  <>
                    <option value="experience">Experience</option>
                    <option value="publications">Publications</option>
                  </>
                )}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              title="Toggle Sort Direction"
              className="rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-xs font-bold text-indigo-300 hover:bg-indigo-500/20 transition-colors cursor-pointer uppercase"
            >
              {order}
            </button>
          </div>
        </div>

        {/* Range Sliders Row */}
        <div className="pt-3 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6 flex-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-400" />
              <span>{isStudent ? 'CGPA Range:' : 'Experience (Yrs):'}</span>
            </div>

            {isStudent ? (
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <label className="flex items-center gap-2">
                  <span>Min:</span>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={minCgpa}
                    onChange={(e) => setMinCgpa(Math.min(Number(e.target.value), maxCgpa))}
                    className="accent-indigo-500 cursor-pointer"
                  />
                  <span className="font-bold text-emerald-400 w-7">{minCgpa}</span>
                </label>
                <label className="flex items-center gap-2">
                  <span>Max:</span>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={maxCgpa}
                    onChange={(e) => setMaxCgpa(Math.max(Number(e.target.value), minCgpa))}
                    className="accent-indigo-500 cursor-pointer"
                  />
                  <span className="font-bold text-emerald-400 w-7">{maxCgpa}</span>
                </label>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <label className="flex items-center gap-2">
                  <span>Min:</span>
                  <input
                    type="range"
                    min="0"
                    max="45"
                    step="1"
                    value={minExp}
                    onChange={(e) => setMinExp(Math.min(Number(e.target.value), maxExp))}
                    className="accent-amber-500 cursor-pointer"
                  />
                  <span className="font-bold text-amber-300 w-7">{minExp}y</span>
                </label>
                <label className="flex items-center gap-2">
                  <span>Max:</span>
                  <input
                    type="range"
                    min="0"
                    max="45"
                    step="1"
                    value={maxExp}
                    onChange={(e) => setMaxExp(Math.max(Number(e.target.value), minExp))}
                    className="accent-amber-500 cursor-pointer"
                  />
                  <span className="font-bold text-amber-300 w-7">{maxExp}y</span>
                </label>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4">
            <span className="text-xs text-slate-400">
              Showing <strong className="text-white">{records.length}</strong> records
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500 mb-3" />
          <p className="text-sm font-medium">Loading {isStudent ? 'student' : 'faculty'} records...</p>
        </div>
      ) : error ? (
        <div className="glass-panel rounded-2xl p-8 text-center border border-rose-500/30 text-rose-300">
          <p className="font-semibold">{error}</p>
        </div>
      ) : records.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center border border-white/10">
          <p className="text-lg font-bold text-white">No matching records found</p>
          <p className="text-sm text-slate-400 mt-1">
            Try adjusting your search query, department filter, or range sliders.
          </p>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {records.map((item) => (
              <DataCard
                key={item._id}
                item={item}
                activeTab={activeTab}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      )}

      {/* Role-Aware Create/Edit Modal */}
      <CrudModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleSave}
        activeTab={activeTab}
        initialData={editingItem}
      />
    </div>
  );
}