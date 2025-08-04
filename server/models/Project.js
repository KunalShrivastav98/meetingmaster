const mongoose = require('mongoose');
const projectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  
  // Client Information
  clientName: { type: String, required: true },
  clientEmail: { type: String, required: true },
  
  // Team Members
  teamMembers: [{
    name: { type: String },
    email: { type: String, required: true }
  }],
  
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  calendarEvents: [{
    eventId: String,
    title: String,
    googleCalendarLink: String,
    meetLink: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

projectSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Project', projectSchema);
