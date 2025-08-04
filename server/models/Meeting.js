const mongoose = require('mongoose');
const meetingSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  title: { type: String, required: true },
  
  // File Information
  filePath: { type: String },
  fileName: { type: String },
  fileSize: { type: Number },
  mimeType: { type: String },
  duration: { type: Number }, // in seconds
  recordingUrl: { type: String },
  isDirectRecording: { type: Boolean, default: false },
  
  // Attachments (images, PDFs, documents)
  attachments: [{
    fileName: String,
    filePath: String,
    fileSize: Number,
    mimeType: String,
    analysis: String, // AI analysis of the attachment
    uploadedAt: { type: Date, default: Date.now }
  }],
  
  // AI Processing Results
  transcript: { type: String },
  language: { type: String },
  confidence: { type: Number },
  speakers: [{ // Speaker identification
    speaker: String,
    text: String,
    startTime: Number,
    endTime: Number
  }],
  
  // Meeting Analysis
  summary: { type: String },
  actionItems: [{ type: String }],
  keyDecisions: [String],
  highlights: [String],
  participants: [{ type: String }],
  
  // MOM Generation
  momContent: { type: String }, // Full MOM in your format
  momHTML: { type: String }, // Formatted HTML version
  
  // Processing Status
  status: { 
    type: String, 
    enum: ['uploaded', 'processing', 'completed', 'failed'], 
    default: 'uploaded' 
  },
  error: { type: String },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  processedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

meetingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Meeting', meetingSchema);
