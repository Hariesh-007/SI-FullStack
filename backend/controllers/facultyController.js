import Faculty from '../models/Faculty.js';

export const getFaculty = async (req, res) => {
  try {
    const { search, department, designation, minExp, maxExp, sort } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { empId: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } },
      ];
    }

    if (department && department !== 'ALL') query.department = department;
    if (designation && designation !== 'ALL') query.designation = designation;

    if (minExp || maxExp) {
      query.experience = {};
      if (minExp) query.experience.$gte = Number(minExp);
      if (maxExp) query.experience.$lte = Number(maxExp);
    }

    const sortBy = sort ? sort.split(',').join(' ') : '-createdAt';

    const faculty = await Faculty.find(query).sort(sortBy);
    res.json({ count: faculty.length, data: faculty });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getFacultyById = async (req, res) => {
  try {
    const member = await Faculty.findById(req.params.id);
    if (!member) return res.status(404).json({ message: 'Faculty not found' });
    res.json(member);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createFaculty = async (req, res) => {
  try {
    const member = await Faculty.create({
      ...req.body,
      password: req.body.password || 'faculty123',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(req.body.name)}`,
    });
    const memberObj = member.toObject();
    delete memberObj.password;
    res.status(201).json(memberObj);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateFaculty = async (req, res) => {
  try {
    const updated = await Faculty.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: 'Faculty not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteFaculty = async (req, res) => {
  try {
    const deleted = await Faculty.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Faculty not found' });
    res.json({ message: 'Faculty record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};