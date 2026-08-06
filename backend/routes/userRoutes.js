const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Student = require('../models/Student');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Get all users (Admin)
router.get('/', authenticateToken, authorizeRoles('Admin', 'Warden'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
});

// Get staff list (Warden/Admin to assign complaints)
router.get('/staff', authenticateToken, authorizeRoles('Warden', 'Admin'), async (req, res) => {
  try {
    const staff = await User.find({ role: 'Staff' }).select('-password');
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching staff', error: error.message });
  }
});

// Delete user (Admin)
router.delete('/:id', authenticateToken, authorizeRoles('Admin'), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Student.deleteMany({ user: req.params.id });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
});

module.exports = router;
