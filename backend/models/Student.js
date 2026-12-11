import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rollNo: { type: String, required: true, unique: true, uppercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, default: 'password123' },
    department: {
      type: String,
      required: true,
      enum: ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'AI & DS'],
    },
    year: { type: Number, required: true, min: 1, max: 4 },
    semester: { type: Number, required: true, min: 1, max: 8, default: 1 },
    section: { type: String, default: 'A', uppercase: true, trim: true },
    batch: { type: String, default: '2023-2027', trim: true },
    cgpa: { type: Number, required: true, min: 0, max: 10 },
    attendance: { type: Number, required: true, min: 0, max: 100 },
    creditsEarned: { type: Number, min: 0, max: 200, default: 24 },
    backlogs: { type: Number, min: 0, default: 0 },
    advisor: { type: String, default: 'Dr. Rajeshwari Devi', trim: true },
    phone: { type: String, default: '+91 98765 00000', trim: true },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      default: 'O+',
    },
    gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    default: 'Male',
    },
    avatar: {
    type: String,
    default: function () {
        return buildAvatarUrl(this.name, this.gender);
    },
    },
  },
  { timestamps: true }
);

export const buildAvatarUrl = (name, gender = 'Male') => {
  const seed = encodeURIComponent(name || 'Student');
  if (gender === 'Female') {
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&top=longButNotTooLong,straight01,straight02,bob,curly,curvy&facialHairProbability=0`;
  }
  if (gender === 'Male') {
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&top=shortFlat,shortRound,shortWaved,theCaesar,sides&facialHairProbability=30`;
  }
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&facialHairProbability=0`;
};

studentSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

studentSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('Student', studentSchema);