const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Get all rooms
router.get('/', authenticateToken, async (req, res) => {
  try {
    const rooms = await Room.find().sort({ roomNumber: 1 });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching rooms', error: error.message });
  }
});

// Add room (Warden/Admin)
router.post('/', authenticateToken, authorizeRoles('Warden', 'Admin'), async (req, res) => {
  try {
    const { roomNumber, capacity, status } = req.body;
    const existing = await Room.findOne({ roomNumber });
    if (existing) {
      return res.status(400).json({ message: 'Room number already exists' });
    }

    const room = new Room({
      roomNumber,
      capacity: capacity || 2,
      status: status || 'Available'
    });

    await room.save();
    res.status(201).json({ message: 'Room created successfully', room });
  } catch (error) {
    res.status(500).json({ message: 'Error creating room', error: error.message });
  }
});

// Update room
router.put('/:id', authenticateToken, authorizeRoles('Warden', 'Admin'), async (req, res) => {
  try {
    const { capacity, status } = req.body;
    const room = await Room.findByIdAndUpdate(
      req.params.id,
      { capacity, status },
      { new: true }
    );
    res.json({ message: 'Room updated', room });
  } catch (error) {
    res.status(500).json({ message: 'Error updating room', error: error.message });
  }
});

module.exports = router;
