import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';

dotenv.config();
await connectDB();

const students = [
  { name: 'Aarav Sharma', rollNo: '22CSE001', email: 'aarav@sigemini.edu', password: 'password123', department: 'CSE', year: 3, cgpa: 9.4, attendance: 96 },
  { name: 'Ananya Reddy', rollNo: '22AID014', email: 'ananya@sigemini.edu', password: 'password123', department: 'AI & DS', year: 3, cgpa: 9.8, attendance: 98 },
  { name: 'Rohan Verma', rollNo: '23ECE042', email: 'rohan@sigemini.edu', password: 'password123', department: 'ECE', year: 2, cgpa: 8.1, attendance: 84 },
  { name: 'Priya Nair', rollNo: '21IT019', email: 'priya@sigemini.edu', password: 'password123', department: 'IT', year: 4, cgpa: 8.9, attendance: 91 },
  { name: 'Karthik Rao', rollNo: '24MECH008', email: 'karthik@sigemini.edu', password: 'password123', department: 'MECH', year: 1, cgpa: 7.4, attendance: 79 },
  { name: 'Sneha Patel', rollNo: '22CSE088', email: 'sneha@sigemini.edu', password: 'password123', department: 'CSE', year: 3, cgpa: 9.1, attendance: 93 },
  { name: 'Vikram Aditya', rollNo: '21EEE031', email: 'vikram@sigemini.edu', password: 'password123', department: 'EEE', year: 4, cgpa: 6.8, attendance: 76 },
  { name: 'Meera Krishnan', rollNo: '23CIVIL012', email: 'meera@sigemini.edu', password: 'password123', department: 'CIVIL', year: 2, cgpa: 8.5, attendance: 89 },
];

const faculty = [
  { name: 'Dr. Rajeshwari Menon', empId: 'FAC101', email: 'rajeshwari@sigemini.edu', password: 'password123', department: 'CSE', designation: 'HOD', experience: 22, publications: 48, specialization: 'Distributed Systems & Cloud' },
  { name: 'Dr. Vikramaditya Sen', empId: 'FAC102', email: 'vsen@sigemini.edu', password: 'password123', department: 'AI & DS', designation: 'Professor', experience: 16, publications: 35, specialization: 'Deep Learning & Computer Vision' },
  { name: 'Prof. Kavitha Murthy', empId: 'FAC103', email: 'kavitha@sigemini.edu', password: 'password123', department: 'ECE', designation: 'Associate Professor', experience: 11, publications: 19, specialization: 'VLSI Design & Embedded Systems' },
  { name: 'Dr. Arvind Swamy', empId: 'FAC104', email: 'arvind@sigemini.edu', password: 'password123', department: 'MECH', designation: 'Professor', experience: 19, publications: 29, specialization: 'Robotics & Mechatronics' },
  { name: 'Prof. Neha Kulkarni', empId: 'FAC105', email: 'neha@sigemini.edu', password: 'password123', department: 'IT', designation: 'Assistant Professor', experience: 4, publications: 7, specialization: 'Cybersecurity & Blockchain' },
  { name: 'Prof. Suresh Babu', empId: 'FAC106', email: 'suresh@sigemini.edu', password: 'password123', department: 'EEE', designation: 'Associate Professor', experience: 13, publications: 22, specialization: 'Smart Grids & Renewable Energy' },
];

const seedDatabase = async () => {
  try {
    await Student.deleteMany();
    await Faculty.deleteMany();

    for (const s of students) {
      s.avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(s.name)}`;
      await Student.create(s);
    }

    for (const f of faculty) {
      f.avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(f.name)}`;
      await Faculty.create(f);
    }

    console.log('SI-FullStack-Gemini Seed Data Imported Successfully!');
    console.log('Test Student Login -> Email: aarav@sigemini.edu | Password: password123');
    console.log('Test Faculty Login -> Email: rajeshwari@sigemini.edu | Password: password123');
    process.exit();
  } catch (error) {
    console.error(`Error seeding data: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();