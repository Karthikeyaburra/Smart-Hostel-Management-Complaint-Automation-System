const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const Maintenance = require('../models/Maintenance');
const User = require('../models/User');
const Student = require('../models/Student');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// 1. Submit Complaint (Student)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { category, description, roomNumber } = req.body;
    let studentRoom = roomNumber;

    if (!studentRoom) {
      const studentRecord = await Student.findOne({ user: req.user.id });
      studentRoom = studentRecord ? studentRecord.roomNumber : '';
    }

    if (!studentRoom) {
      return res.status(400).json({ message: 'Room number is required to submit a complaint.' });
    }

    const complaint = new Complaint({
      student: req.user.id,
      studentName: req.user.name,
      roomNumber: studentRoom,
      category: category || 'Room Maintenance',
      description,
      status: 'Open'
    });

    await complaint.save();
    res.status(201).json({ message: 'Complaint submitted successfully', complaint });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit complaint', error: error.message });
  }
});

// 2. Get My Complaints (Student)
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const complaints = await Complaint.find({ student: req.user.id }).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch complaints', error: error.message });
  }
});

// 3. Get All Complaints (Warden, Admin, Staff)
router.get('/', authenticateToken, async (req, res) => {
  try {
    let filter = {};
    // If maintenance staff, optionally filter by assignedTo
    if (req.user.role === 'Staff') {
      filter = { $or: [{ assignedTo: req.user.id }, { status: 'Open' }] };
    }

    const complaints = await Complaint.find(filter).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch complaints', error: error.message });
  }
});

// 4. Assign Complaint to Maintenance Staff (Warden, Admin)
router.put('/:id/assign', authenticateToken, authorizeRoles('Warden', 'Admin'), async (req, res) => {
  try {
    const { staffId } = req.body;
    const staffUser = await User.findById(staffId);
    if (!staffUser || staffUser.role !== 'Staff') {
      return res.status(400).json({ message: 'Selected user is not maintenance staff.' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    complaint.assignedTo = staffUser._id;
    complaint.assignedStaffName = staffUser.name;
    complaint.status = 'In Progress';
    await complaint.save();

    // Record Maintenance action
    const maintenanceLog = new Maintenance({
      complaint: complaint._id,
      staff: staffUser._id,
      staffName: staffUser.name,
      status: 'In Progress',
      notes: `Assigned to ${staffUser.name} by Warden.`
    });
    await maintenanceLog.save();

    res.json({ message: 'Complaint assigned to staff successfully', complaint, maintenanceLog });
  } catch (error) {
    res.status(500).json({ message: 'Failed to assign complaint', error: error.message });
  }
});

// 5. Update Complaint Status & Progress (Staff, Warden, Admin)
router.put('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    complaint.status = status;
    if (req.user.role === 'Staff' && complaint.assignedStaffName === 'Unassigned') {
      complaint.assignedTo = req.user.id;
      complaint.assignedStaffName = req.user.name;
    }
    await complaint.save();

    const maintenanceLog = new Maintenance({
      complaint: complaint._id,
      staff: req.user.id,
      staffName: req.user.name,
      status: status,
      notes: notes || `Status updated to ${status}`
    });
    await maintenanceLog.save();

    res.json({ message: 'Complaint status updated successfully', complaint, maintenanceLog });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update status', error: error.message });
  }
});

module.exports = router;
