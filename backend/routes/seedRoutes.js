const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Student = require('../models/Student');
const Room = require('../models/Room');
const Complaint = require('../models/Complaint');
const Maintenance = require('../models/Maintenance');

const seedData = async () => {
  try {
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      console.log('Database already has data. Skipping seed.');
      return;
    }

    console.log('Seeding initial data...');
    const hashedPassword = await bcrypt.hash('password123', 10);

    // 1. Create Users
    const studentUser = await User.create({
      name: 'Alex Student',
      email: 'student@hostel.com',
      password: hashedPassword,
      role: 'Student'
    });

    const wardenUser = await User.create({
      name: 'Dr. Robert Warden',
      email: 'warden@hostel.com',
      password: hashedPassword,
      role: 'Warden'
    });

    const staffUser = await User.create({
      name: 'John Electrician & Maintenance',
      email: 'staff@hostel.com',
      password: hashedPassword,
      role: 'Staff'
    });

    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@hostel.com',
      password: hashedPassword,
      role: 'Admin'
    });

    // 2. Create Student Detail
    await Student.create({
      studentId: 'STU1001',
      user: studentUser._id,
      name: studentUser.name,
      roomNumber: '101',
      contact: '+1 555-0192'
    });

    // 3. Create Rooms
    await Room.insertMany([
      { roomNumber: '101', capacity: 2, status: 'Occupied' },
      { roomNumber: '102', capacity: 2, status: 'Occupied' },
      { roomNumber: '103', capacity: 2, status: 'Available' },
      { roomNumber: '104', capacity: 3, status: 'Available' },
      { roomNumber: '201', capacity: 2, status: 'Maintenance' },
      { roomNumber: '202', capacity: 2, status: 'Available' }
    ]);

    // 4. Create Complaints
    const c1 = await Complaint.create({
      student: studentUser._id,
      studentName: studentUser.name,
      roomNumber: '101',
      category: 'Plumbing',
      description: 'Water faucet leaking heavily in bathroom. Requires urgent pipe tightening.',
      status: 'Open'
    });

    const c2 = await Complaint.create({
      student: studentUser._id,
      studentName: studentUser.name,
      roomNumber: '101',
      category: 'Electricity',
      description: 'Main light switch box sparking when turned on.',
      status: 'In Progress',
      assignedTo: staffUser._id,
      assignedStaffName: staffUser.name
    });

    const c3 = await Complaint.create({
      student: studentUser._id,
      studentName: studentUser.name,
      roomNumber: '101',
      category: 'Internet',
      description: 'Wi-Fi access point in corridor disconnected.',
      status: 'Resolved',
      assignedTo: staffUser._id,
      assignedStaffName: staffUser.name
    });

    // 5. Maintenance records
    await Maintenance.create({
      complaint: c2._id,
      staff: staffUser._id,
      staffName: staffUser.name,
      status: 'In Progress',
      notes: 'Inspected switch box, replacing fuse wire.'
    });

    await Maintenance.create({
      complaint: c3._id,
      staff: staffUser._id,
      staffName: staffUser.name,
      status: 'Resolved',
      notes: 'Rebooted access point and restored 5GHz band connection.'
    });

    console.log('Seed completed successfully!');
  } catch (error) {
    console.error('Seed error:', error.message);
  }
};

router.post('/reseed', async (req, res) => {
  try {
    await User.deleteMany({});
    await Student.deleteMany({});
    await Room.deleteMany({});
    await Complaint.deleteMany({});
    await Maintenance.deleteMany({});
    await seedData();
    res.json({ message: 'Database reset & re-seeded with demo data successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = { seedRoutes: router, seedData };
