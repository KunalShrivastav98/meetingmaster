const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');
const Meeting = require('../models/Meeting');
const Project = require('../models/Project');
const auth = require('../middleware/auth');
const EnhancedAIService = require('../utils/enhancedAIService');
const nodemailer = require('nodemailer');
const router = express.Router();

// Send MOM via Email endpoint
router.post('/meeting/:id/send-mom', auth, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id).populate({
      path: 'projectId',
      select: 'teamMembers name',
    });
    if (!meeting) return res.status(404).json({ error: 'Meeting not found' });

    // Get project members' emails
    const teamMembers = meeting.projectId.teamMembers || [];
    const emails = teamMembers.map(m => m.email).filter(Boolean);
    if (!emails.length) return res.status(400).json({ error: 'No team members to email' });

    // Prepare email content
    const momText = meeting.summary || meeting.momContent || 'No MOM available.';
    const subject = `Minutes of Meeting: ${meeting.title || 'Untitled Meeting'}`;

    // Set up Nodemailer
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
      },
    });

    // Send email to all team members
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.GMAIL_USER,
      to: emails.join(','),
      subject,
      text: momText,
      // Attachments can be added here if you generate a PDF or file
    });

    res.json({ success: true, message: 'MOM sent to all team members.' });
  } catch (err) {
    console.error('Error sending MOM email:', err);
    res.status(500).json({ error: 'Failed to send MOM email.' });
  }
});

// Initialize Enhanced AI Service
const aiService = new EnhancedAIService();

// Configure multer for file uploads (audio + attachments)
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    await fs.ensureDir(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const prefix = file.fieldname === 'recording' ? 'meeting-' : 'attachment-';
    cb(null, prefix + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'recording') {
      // Audio/Video files for main recording
      const allowedTypes = /mp3|wav|mp4|avi|mov|webm|m4a|aac|flac|ogg/;
      const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
      const mimetype = /audio|video/.test(file.mimetype);
      
      if (mimetype || extname) {
        return cb(null, true);
      } else {
        cb(new Error('Invalid recording file type. Only audio and video files are allowed.'));
      }
    } else if (file.fieldname === 'attachments') {
      // Images, PDFs, and documents for attachments
      const allowedTypes = /jpg|jpeg|png|gif|pdf|doc|docx|txt|ppt|pptx|xls|xlsx/;
      const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
      const mimetype = /image|application|text/.test(file.mimetype);
      
      if (extname || mimetype) {
        return cb(null, true);
      } else {
        cb(new Error('Invalid attachment file type. Only images, PDFs, and documents are allowed.'));
      }
    } else {
      cb(new Error('Unknown file field: ' + file.fieldname));
    }
  }
});

// AI Processing simulation (replace with actual AI service)
const simulateAIProcessing = async (filePath) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        transcript: `This is a simulated transcript of the meeting recording. The AI service would normally process the audio/video file at ${filePath} and return the actual transcript.`,
        summary: `Meeting Summary:\n- Discussed project timeline\n- Reviewed budget allocations\n- Assigned action items to team members\n- Scheduled follow-up meeting`,
        actionItems: [
          'Complete project proposal by Friday',
          'Review budget with finance team',
          'Schedule client presentation'
        ],
        participants: ['John Doe', 'Jane Smith', 'Mike Johnson'],
        duration: 45
      });
    }, 3000); // Simulate 3 seconds processing time
  });
};

// Fallback processing when AI fails
const fallbackProcessing = async (filePath, fileName) => {
  console.log('Using fallback processing for:', fileName);
  
  return {
    transcript: `[AI Processing Failed] This is a placeholder transcript for the meeting recording: ${fileName}. The AI service encountered an error during processing. You can manually edit this transcript.`,
    summary: `Meeting Summary:\n\nThis meeting was recorded but AI processing failed. Please review the recording manually and update this summary.\n\nFile: ${fileName}\nUpload Date: ${new Date().toLocaleDateString()}\nStatus: Requires Manual Review`,
    actionItems: [
          'Review the meeting recording manually',
          'Update the transcript with actual content',
          'Add action items from the meeting',
          'Complete the meeting summary'
        ],
    participants: ['Meeting Participants (to be identified)'],
    duration: 30,
    status: 'completed_with_fallback'
  };
};

// Create meeting (manual)
router.post('/', auth, async (req, res) => {
  const { projectId, title, transcript, summary } = req.body;
  
  try {
    // Verify project ownership
    const project = await Project.findOne({ 
      _id: projectId, 
      createdBy: req.user._id 
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const meeting = await Meeting.create({ 
      projectId, 
      title, 
      transcript, 
      summary,
      status: 'completed'
    });
    
    res.status(201).json(meeting);
  } catch (err) {
    console.error('Create meeting error:', err);
    res.status(500).json({ error: 'Failed to create meeting' });
  }
});

// Upload meeting recording with attachments
router.post('/upload', auth, upload.fields([
  { name: 'recording', maxCount: 1 },
  { name: 'attachments', maxCount: 10 }
]), async (req, res) => {
  try {
    const { projectId, title } = req.body;
    
    if (!req.files || (!req.files.recording && !req.files.attachments)) {
      return res.status(400).json({ error: 'No files uploaded. Please upload either a recording or attachments.' });
    }
    
    // Verify project ownership
    const project = await Project.findOne({ 
      _id: projectId, 
      createdBy: req.user._id 
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const recordingFile = req.files.recording ? req.files.recording[0] : null;
    const attachmentFiles = req.files.attachments || [];
    
    // Prepare attachment data
    const attachments = attachmentFiles.map(file => ({
      fileName: file.originalname,
      path: file.path,
      size: file.size,
      mimeType: file.mimetype
    }));
    
    // Create meeting record with uploaded files
    const meeting = await Meeting.create({
      projectId,
      title,
      recordingUrl: recordingFile ? recordingFile.path : null,
      attachments: attachments,
      status: recordingFile ? 'processing' : 'completed'
    });
    
    // Process with Enhanced AI (background task)
    if (recordingFile) {
      console.log(`Starting AI processing for meeting ${meeting._id} with file: ${recordingFile.path}`);
      processRecordingWithEnhancedAI(meeting._id, recordingFile.path, attachments, project.title)
        .then(result => {
          console.log(`✅ AI processing completed successfully for meeting ${meeting._id}`);
        })
        .catch(error => {
          console.error(`❌ Background AI processing failed for meeting ${meeting._id}:`, error);
          // Update meeting status to failed with error details
          Meeting.findByIdAndUpdate(meeting._id, {
            status: 'failed',
            error: error.message,
            processedAt: new Date()
          }).catch(updateError => {
            console.error('Failed to update meeting status:', updateError);
          });
        });
    }
    
    res.status(201).json({ 
      message: 'Files uploaded successfully',
      meetingId: meeting._id,
      recordingFile: recordingFile ? recordingFile.originalname : null,
      attachmentCount: attachments.length
    });
    
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Failed to upload recording' });
  }
});

// Upload direct recording
router.post('/record', auth, upload.fields([
  { name: 'recording', maxCount: 1 },
  { name: 'attachments', maxCount: 10 }
]), async (req, res) => {
  try {
    const { projectId, title } = req.body;
    
    if (!req.files || !req.files.recording) {
      return res.status(400).json({ error: 'No recording uploaded' });
    }

    if (!projectId || !title) {
      return res.status(400).json({ error: 'Project ID and title are required' });
    }

    const file = req.files.recording[0];
    const attachmentFiles = req.files.attachments || [];
    
    // Prepare attachment data
    const attachments = attachmentFiles.map(file => ({
      fileName: file.originalname,
      path: file.path,
      size: file.size,
      mimeType: file.mimetype
    }));

    // Create meeting record
    const meeting = new Meeting({
      title,
      projectId,
      recordingUrl: file.path,
      filePath: file.path,
      fileName: file.originalname,
      fileSize: file.size,
      mimeType: file.mimetype,
      attachments: attachments,
      status: 'uploaded',
      uploadedBy: req.user._id,
      isDirectRecording: true
    });

    await meeting.save();

    // Start Enhanced AI processing (same as upload endpoint)
    setTimeout(async () => {
      try {
        const updatedMeeting = await Meeting.findById(meeting._id);
        if (updatedMeeting) {
          updatedMeeting.status = 'processing';
          await updatedMeeting.save();

          // Get project info for processing
          const project = await Project.findById(projectId);
          
          // Process with Enhanced AI (same logic as upload endpoint)
          await processRecordingWithEnhancedAI(
            meeting._id, 
            file.path, 
            attachments, 
            project?.name || 'Unknown Project'
          );
        }
      } catch (error) {
        console.error('AI processing error:', error);
        const updatedMeeting = await Meeting.findById(meeting._id);
        if (updatedMeeting) {
          updatedMeeting.status = 'failed';
          updatedMeeting.error = error.message;
          await updatedMeeting.save();
        }
      }
    }, 2000);

    res.status(201).json({
      message: 'Recording uploaded successfully',
      meetingId: meeting._id,
      recordingFile: file.originalname,
      attachmentCount: attachments.length,
      meeting: {
        id: meeting._id,
        title: meeting.title,
        status: meeting.status
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Background AI processing
const processRecordingWithAI = async (meetingId, filePath) => {
  try {
    console.log(`Processing recording for meeting ${meetingId}...`);
    
    // Simulate AI processing
    const aiResult = await simulateAIProcessing(filePath);
    
    // Update meeting with AI results
    await Meeting.findByIdAndUpdate(meetingId, {
      transcript: aiResult.transcript,
      summary: aiResult.summary,
      actionItems: aiResult.actionItems,
      participants: aiResult.participants,
      duration: aiResult.duration,
      status: 'completed'
    });
    
    console.log(`Meeting ${meetingId} processing completed.`);
    
  } catch (error) {
    console.error(`AI processing failed for meeting ${meetingId}:`, error);
    await Meeting.findByIdAndUpdate(meetingId, { status: 'failed' });
  }
};

// Get meetings for a project
router.get('/:projectId', auth, async (req, res) => {
  try {
    // Verify project ownership
    const project = await Project.findOne({ 
      _id: req.params.projectId, 
      createdBy: req.user._id 
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const meetings = await Meeting.find({ projectId: req.params.projectId })
      .sort({ createdAt: -1 });
    res.json(meetings);
  } catch (err) {
    console.error('Get meetings error:', err);
    res.status(500).json({ error: 'Failed to fetch meetings' });
  }
});

// Get single meeting
router.get('/single/:id', auth, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id).populate('projectId');
    
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }
    
    // Verify project ownership
    if (meeting.projectId.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json(meeting);
  } catch (err) {
    console.error('Get meeting error:', err);
    res.status(500).json({ error: 'Failed to fetch meeting' });
  }
});

// Update meeting
router.put('/:id', auth, async (req, res) => {
  try {
    const { title, transcript, summary, actionItems } = req.body;
    
    const meeting = await Meeting.findById(req.params.id).populate('projectId');
    
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }
    
    // Verify project ownership
    if (meeting.projectId.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const updatedMeeting = await Meeting.findByIdAndUpdate(
      req.params.id,
      { title, transcript, summary, actionItems },
      { new: true }
    );
    
    res.json(updatedMeeting);
  } catch (err) {
    console.error('Update meeting error:', err);
    res.status(500).json({ error: 'Failed to update meeting' });
  }
});

// Delete meeting
router.delete('/:id', auth, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id).populate('projectId');
    
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }
    
    // Verify project ownership
    if (meeting.projectId.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Delete recording file if exists
    if (meeting.recordingUrl) {
      try {
        await fs.remove(meeting.recordingUrl);
      } catch (fileError) {
        console.log('Error deleting file:', fileError);
      }
    }
    
    await Meeting.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Meeting deleted successfully' });
  } catch (err) {
    console.error('Delete meeting error:', err);
    res.status(500).json({ error: 'Failed to delete meeting' });
  }
});

// Enhanced AI processing function with multi-language + image analysis
async function processRecordingWithEnhancedAI(meetingId, audioPath, attachments, projectName) {
  try {
    console.log(`Starting enhanced AI processing for meeting ${meetingId}`);
    
    // Update status to processing
    await Meeting.findByIdAndUpdate(meetingId, { 
      status: 'processing',
      processedAt: new Date()
    });

    // Step 1: Multi-language transcription with AssemblyAI
    console.log('Step 1: Transcribing audio with AssemblyAI...');
    const transcriptionData = await aiService.transcribeAudio(audioPath);
    
    // Step 2: Analyze attachments (images/PDFs) with Gemini Vision
    console.log('Step 2: Analyzing attachments...');
    const attachmentAnalysis = attachments.length > 0 
      ? await aiService.analyzeAttachments(attachments)
      : [];

    // Step 3: Generate professional MOM with context from both audio and attachments
    console.log('Step 3: Generating professional MOM...');
    const meetingMetadata = {
      projectName: projectName,
      date: new Date().toISOString().split('T')[0],
      duration: Math.round(transcriptionData.duration || 30)
    };
    
    const momContent = await aiService.generateProfessionalMOM(
      transcriptionData, 
      attachmentAnalysis, 
      meetingMetadata
    );

    // Step 4: Extract structured data
    const participants = transcriptionData.speakers?.map(speaker => 
      speaker.speaker || `Speaker ${speaker.speaker_label}`
    ).filter((speaker, index, arr) => arr.indexOf(speaker) === index) || ['Unknown'];

    const actionItems = await aiService.extractActionItems(transcriptionData, attachmentAnalysis);
    const keyDecisions = await aiService.extractKeyDecisions(transcriptionData, attachmentAnalysis);

    // Step 5: Update meeting with all processed data
    const updatedMeeting = await Meeting.findByIdAndUpdate(meetingId, {
      transcript: transcriptionData.text,
      summary: momContent,
      participants: participants,
      actionItems: actionItems,
      keyDecisions: keyDecisions,
      language: transcriptionData.language || 'mixed',
      confidence: transcriptionData.confidence || 0.85,
      highlights: transcriptionData.highlights ? transcriptionData.highlights.map(h => h.text) : [],
      attachmentAnalysis: attachmentAnalysis,
      status: 'completed',
      processedAt: new Date()
    }, { new: true });

    console.log(`Enhanced AI processing completed for meeting ${meetingId}`);
    return updatedMeeting;

  } catch (error) {
    console.error(`Enhanced AI processing failed for meeting ${meetingId}:`, error);
    
    // Try to use fallback processing
    try {
      console.log(`Attempting fallback processing for meeting ${meetingId}...`);
      
      // Use fallback processing
      const fallbackResult = await fallbackProcessing(audioPath, path.basename(audioPath));
      
      // Update meeting with fallback results
      const updatedMeeting = await Meeting.findByIdAndUpdate(meetingId, {
        transcript: fallbackResult.transcript,
        summary: fallbackResult.summary,
        actionItems: fallbackResult.actionItems,
        participants: fallbackResult.participants,
        status: 'completed_with_fallback',
        error: `AI processing failed: ${error.message}. Using fallback processing.`,
        processedAt: new Date()
      }, { new: true });

      console.log(`✅ Fallback processing completed for meeting ${meetingId}`);
      return updatedMeeting;
      
    } catch (fallbackError) {
      console.error(`Fallback processing also failed for meeting ${meetingId}:`, fallbackError);
      
      // Update status to failed with error message
      await Meeting.findByIdAndUpdate(meetingId, {
        status: 'failed',
        error: `AI processing failed: ${error.message}. Fallback also failed: ${fallbackError.message}`,
        processedAt: new Date()
      });
      
      throw error;
    }
  }
}

// Get meeting processing status
router.get('/status/:id', auth, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id).populate('projectId');
    
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }
    
    // Verify project ownership
    if (meeting.projectId.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json({
      id: meeting._id,
      status: meeting.status,
      processedAt: meeting.processedAt,
      error: meeting.error,
      hasTranscript: !!meeting.transcript,
      hasSummary: !!meeting.summary,
      hasActionItems: !!(meeting.actionItems && meeting.actionItems.length > 0)
    });
  } catch (err) {
    console.error('Get meeting status error:', err);
    res.status(500).json({ error: 'Failed to fetch meeting status' });
  }
});

// Download MOM as PDF/HTML
router.get('/download-mom/:id', auth, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id).populate('projectId');
    
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }
    
    // Verify project ownership
    if (meeting.projectId.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (meeting.status !== 'completed' || !meeting.summary) {
      return res.status(400).json({ error: 'Meeting is not yet processed or summary not available' });
    }
    
    // Generate formatted HTML MOM
    const formattedMOM = await aiService.generateFormattedMOM(
      meeting.summary,
      meeting.attachmentAnalysis || [],
      meeting.projectId.title,
      meeting.title
    );
    
    // Set response headers for HTML download
    const filename = `MOM_${meeting.title.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.html`;
    
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(formattedMOM);
    
  } catch (err) {
    console.error('Download MOM error:', err);
    res.status(500).json({ error: 'Failed to generate MOM download' });
  }
});


module.exports = router;
