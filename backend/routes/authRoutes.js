const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, roomNumber, contact } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = role || 'Student';

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: userRole
    });

    await newUser.save();

    // If student, create Student record as well
    let studentRoomNumber = '';
    if (userRole === 'Student') {
      if (!roomNumber) {
        return res.status(400).json({ message: 'Room number is required for students.' });
      }
      studentRoomNumber = roomNumber;
      const studentRecord = new Student({
        studentId: 'STU' + Math.floor(1000 + Math.random() * 9000),
        user: newUser._id,
        name: newUser.name,
        roomNumber: roomNumber,
        contact: contact || '9876543210'
      });
      await studentRecord.save();
    }

    const token = jwt.sign(
      { id: newUser._id, email: newUser.email, role: newUser.role, name: newUser.name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        roomNumber: studentRoomNumber
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    let roomNumber = '';
    if (user.role === 'Student') {
      const studentRecord = await Student.findOne({ user: user._id });
      if (studentRecord) {
        roomNumber = studentRecord.roomNumber;
      }
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name, roomNumber },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        roomNumber
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
});

// Get current user info
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    let roomNumber = req.user.roomNumber || '';
    if (user.role === 'Student' && !roomNumber) {
      const studentRecord = await Student.findOne({ user: user._id });
      if (studentRecord) roomNumber = studentRecord.roomNumber;
    }
    res.json({ ...user.toObject(), roomNumber });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile', error: error.message });
  }
});

module.exports = router;
