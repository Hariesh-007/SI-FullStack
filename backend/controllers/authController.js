import jwt from 'jsonwebtoken';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

export const loginUser = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ message: 'Please provide email, password, and role' });
    }

    const Model = role === 'faculty' ? Faculty : Student;
    const user = await Model.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      const userObj = user.toObject();
      delete userObj.password;

      res.json({
        ...userObj,
        role,
        token: generateToken(user._id, role),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password for selected role' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};