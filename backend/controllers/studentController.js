import Student, { buildAvatarUrl } from '../models/Student.js';


export const getStudents = async (req, res) => {
  try {
    const { search, department, year, minCgpa, maxCgpa, sort } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { rollNo: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (department && department !== 'ALL') query.department = department;
    if (year && year !== 'ALL') query.year = Number(year);

    if (minCgpa || maxCgpa) {
      query.cgpa = {};
      if (minCgpa) query.cgpa.$gte = Number(minCgpa);
      if (maxCgpa) query.cgpa.$lte = Number(maxCgpa);
    }

    const sortBy = sort ? sort.split(',').join(' ') : '-createdAt';

    const students = await Student.find(query).sort(sortBy);
    res.json({ count: students.length, data: students });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createStudent = async (req, res) => {
  try {
    const student = await Student.create({
      ...req.body,
      password: req.body.password || 'student123',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(req.body.name)}`,
    });
    const studentObj = student.toObject();
    delete studentObj.password;
    res.status(201).json(studentObj);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const existing = await Student.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Student not found' });

    let updates = { ...req.body };

    // Students can update only personal/contact fields on their own profile
    if (req.role === 'student') {
      const allowedSelfFields = ['name', 'email', 'phone', 'bloodGroup'];
      updates = Object.keys(updates)
        .filter((key) => allowedSelfFields.includes(key))
        .reduce((obj, key) => {
          obj[key] = updates[key];
          return obj;
        }, {});
    }

    // Regenerate DiceBear avatar if name or gender changed (and no custom URL was uploaded)
    const nextName = updates.name ?? existing.name;
    const nextGender = updates.gender ?? existing.gender;
    if (updates.name || updates.gender) {
      updates.avatar = buildAvatarUrl(nextName, nextGender);
    }

    const updated = await Student.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Student not found' });
    res.json({ message: 'Student record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};