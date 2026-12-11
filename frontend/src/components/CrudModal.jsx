import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, UserPlus, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosConfig';

const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'AI & DS'];
const DESIGNATIONS = ['Professor', 'Associate Professor', 'Assistant Professor', 'HOD'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function CrudModal({ isOpen, onClose, onSubmit, activeTab, initialData }) {
  const { user } = useAuth();
  const isStudentTab = activeTab === 'students';
  const isStudentSelfEdit = user?.role === 'student' && isStudentTab && initialData;

  const [formData, setFormData] = useState({});
  const [facultyList, setFacultyList] = useState([]);
  const [loadingFaculty, setLoadingFaculty] = useState(false);

  const YEAR_SEMESTER_MAP = {
  1: [1, 2],
  2: [3, 4],
  3: [5, 6],
  4: [7, 8],
  };
  const BATCHES = [
      '2026-2030',
      '2025-2029',
      '2024-2028',
      '2023-2027',
      '2022-2026',
  ];

  // Fetch live Faculty list from Faculty DB when opening Student modal
  useEffect(() => {
    if (!isOpen || !isStudentTab) return;

    let isMounted = true;
    const fetchFacultyOptions = async () => {
      setLoadingFaculty(true);
      try {
        const { data } = await api.get('/faculty', { params: { sortBy: 'name', order: 'asc' } });
        const list = Array.isArray(data) ? data : data?.faculty || data?.data || [];
        if (isMounted) {
          setFacultyList(list);
          // Default advisor to the first available faculty if creating a new student
          if (!initialData && list.length > 0) {
            setFormData((prev) => ({
              ...prev,
              advisor: prev.advisor || list[0].name,
            }));
          }
        }
      } catch {
        if (isMounted) setFacultyList([]);
      } finally {
        if (isMounted) setLoadingFaculty(false);
      }
    };

    fetchFacultyOptions();
    return () => {
      isMounted = false;
    };
  }, [isOpen, isStudentTab, initialData]);

  // Initialize form state
  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else if (isStudentTab) {
      setFormData({
        name: '',
        rollNo: '',
        email: '',
        department: 'CSE',
        year: 1,
        semester: 1,
        section: 'A',
        batch: '2026-2030',
        cgpa: 8.5,
        attendance: 90,
        creditsEarned: 24,
        backlogs: 0,
        advisor: facultyList[0]?.name || '',
        phone: '+91 98480 00000',
        bloodGroup: 'O+',
        gender: 'Male',
      });
    } else {
      setFormData({
        name: '',
        empId: '',
        email: '',
        department: 'CSE',
        designation: 'Assistant Professor',
        experience: 5,
        publications: 4,
        specialization: '',
      });
    }
  }, [initialData, isStudentTab, isOpen]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    const parsedValue = type === 'number' || name === 'year' || name === 'semester' ? Number(value) : value;

    setFormData((prev) => {
        const updated = { ...prev, [name]: parsedValue };

        if (name === 'year') {
        const validSemesters = YEAR_SEMESTER_MAP[parsedValue] || [1, 2];
        if (!validSemesters.includes(Number(prev.semester))) {
            updated.semester = validSemesters[0];
        }
        }

        return updated;
        });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            className="glass-panel relative z-10 w-full max-w-2xl rounded-3xl p-6 shadow-2xl border border-white/15 my-8"
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
                  <UserPlus className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-white">
                  {isStudentSelfEdit
                    ? 'Edit My Student Profile'
                    : `${initialData ? 'Edit' : 'Add New'} ${isStudentTab ? 'Student' : 'Faculty'} Record`}
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isStudentSelfEdit && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5 text-xs text-amber-200">
                <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0" />
                <span>
                  You can update your Name, Email, Phone, and Blood Group. Academic records are locked to Faculty.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Row 1: Name & Roll/Emp ID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                  <input
                    required
                    name="name"
                    value={formData.name || ''}
                    onChange={handleChange}
                    className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    {isStudentTab ? 'Roll Number' : 'Employee ID'}
                  </label>
                  <input
                    required
                    disabled={isStudentSelfEdit}
                    name={isStudentTab ? 'rollNo' : 'empId'}
                    value={(isStudentTab ? formData.rollNo : formData.empId) || ''}
                    onChange={handleChange}
                    className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3.5 py-2.5 text-sm text-white uppercase focus:border-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Row 2: Email & Department */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">College Email</label>
                  <input
                    required
                    type="email"
                    name="email"
                    value={formData.email || ''}
                    onChange={handleChange}
                    className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Department</label>
                  <select
                    disabled={isStudentSelfEdit}
                    name="department"
                    value={formData.department || 'CSE'}
                    onChange={handleChange}
                    className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {isStudentTab ? (
                <>
                  {/* Row 3: Year, Semester, Section, Batch */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Year</label>
                    <select
                    required
                    disabled={isStudentSelfEdit}
                    name="year"
                    value={Number(formData.year) || 1}
                    onChange={handleChange}
                    className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                    <option value={1}>1st Year</option>
                    <option value={2}>2nd Year</option>
                    <option value={3}>3rd Year</option>
                    <option value={4}>4th Year</option>
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Semester</label>
                    <select
                    required
                    disabled={isStudentSelfEdit}
                    name="semester"
                    value={Number(formData.semester) || 1}
                    onChange={handleChange}
                    className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                    {(YEAR_SEMESTER_MAP[Number(formData.year) || 1] || [1, 2]).map((sem) => (
                        <option key={sem} value={sem}>
                        Semester {sem}
                        </option>
                    ))}
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Section</label>
                    <input
                    required
                    disabled={isStudentSelfEdit}
                    name="section"
                    maxLength={2}
                    value={formData.section || ''}
                    onChange={handleChange}
                    className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white uppercase focus:border-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                </div>

                <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Batch</label>
                <select
                    required
                    disabled={isStudentSelfEdit}
                    name="batch"
                    value={formData.batch || '2026-2030'}
                    onChange={handleChange}
                    className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {/* Keep existing batch selectable if editing a legacy record */}
                    {formData.batch && !BATCHES.includes(formData.batch) && (
                    <option value={formData.batch}>{formData.batch}</option>
                    )}
                    {BATCHES.map((b) => (
                    <option key={b} value={b}>
                        {b}
                    </option>
                    ))}
                </select>
                </div>
                </div>

                  {/* Row 4: CGPA, Attendance, Credits Earned, Backlogs */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">CGPA (0-10)</label>
                      <input
                        required
                        disabled={isStudentSelfEdit}
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        name="cgpa"
                        value={formData.cgpa ?? 8.5}
                        onChange={handleChange}
                        className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Attendance %</label>
                      <input
                        required
                        disabled={isStudentSelfEdit}
                        type="number"
                        min="0"
                        max="100"
                        name="attendance"
                        value={formData.attendance ?? 90}
                        onChange={handleChange}
                        className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Credits Earned</label>
                      <input
                        required
                        disabled={isStudentSelfEdit}
                        type="number"
                        min="0"
                        max="200"
                        name="creditsEarned"
                        value={formData.creditsEarned ?? 24}
                        onChange={handleChange}
                        className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Active Backlogs</label>
                      <input
                        required
                        disabled={isStudentSelfEdit}
                        type="number"
                        min="0"
                        max="20"
                        name="backlogs"
                        value={formData.backlogs ?? 0}
                        onChange={handleChange}
                        className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Row 5: Faculty Advisor (Dropdown from Faculty DB), Phone, Blood Group */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Faculty Advisor</label>
                      <select
                        required
                        disabled={isStudentSelfEdit || loadingFaculty}
                        name="advisor"
                        value={formData.advisor || ''}
                        onChange={handleChange}
                        className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loadingFaculty ? (
                          <option value="">Loading faculty...</option>
                        ) : facultyList.length === 0 ? (
                          <option value="">No faculty available</option>
                        ) : (
                          <>
                            {/* Keep existing advisor selectable even if not in current list */}
                            {formData.advisor &&
                              !facultyList.some((f) => f.name === formData.advisor) && (
                                <option value={formData.advisor}>{formData.advisor}</option>
                              )}
                            {facultyList.map((fac) => (
                              <option key={fac._id} value={fac.name}>
                                {fac.name} ({fac.department})
                              </option>
                            ))}
                          </>
                        )}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Phone Number</label>
                      <input
                        name="phone"
                        value={formData.phone || ''}
                        onChange={handleChange}
                        className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Blood Group</label>
                      <select
                        name="bloodGroup"
                        value={formData.bloodGroup || 'O+'}
                        onChange={handleChange}
                        className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                      >
                        {BLOOD_GROUPS.map((bg) => (
                          <option key={bg} value={bg}>
                            {bg}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Gender</label>
                    <select
                        disabled={isStudentSelfEdit}
                        name="gender"
                        value={formData.gender || 'Male'}
                        onChange={handleChange}
                        className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                    </select>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-3 sm:col-span-1">
                      <label className="block text-xs font-medium text-slate-400 mb-1">Designation</label>
                      <select
                        name="designation"
                        value={formData.designation || 'Assistant Professor'}
                        onChange={handleChange}
                        className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                      >
                        {DESIGNATIONS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Exp (Years)</label>
                      <input
                        required
                        type="number"
                        min="0"
                        max="45"
                        name="experience"
                        value={formData.experience ?? 5}
                        onChange={handleChange}
                        className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Publications</label>
                      <input
                        required
                        type="number"
                        min="0"
                        name="publications"
                        value={formData.publications ?? 0}
                        onChange={handleChange}
                        className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Research Specialization</label>
                    <input
                      required
                      name="specialization"
                      value={formData.specialization || ''}
                      onChange={handleChange}
                      className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div className="pt-3 flex justify-end gap-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all cursor-pointer"
                >
                  <Save className="h-4 w-4" /> {initialData ? 'Save Changes' : 'Create Record'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}