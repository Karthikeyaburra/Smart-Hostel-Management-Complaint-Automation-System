const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema({
  complaint: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', required: true },
  staff: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  staffName: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Assigned', 'In Progress', 'Resolved'], 
    default: 'Assigned' 
  },
  notes: { type: String, default: '' },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Maintenance', maintenanceSchema);
