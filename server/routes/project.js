const express = require('express');
const Project = require('../models/Project');
const Meeting = require('../models/Meeting');
const auth = require('../middleware/auth');
const router = express.Router();

// Create project
router.post('/', auth, async (req, res) => {
  const { name, description, clientName, clientEmail, teamMembers } = req.body;
  
  try {
    // Validate required fields
    if (!name || !clientName || !clientEmail) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, clientName, and clientEmail are required' 
      });
    }

    // Validate team members if provided
    if (teamMembers && teamMembers.length > 0) {
      const invalidMembers = teamMembers.filter(member => !member.email);
      if (invalidMembers.length > 0) {
        return res.status(400).json({ 
          error: 'All team members must have email addresses' 
        });
      }
    }

    const project = await Project.create({ 
      name, 
      description,
      clientName,
      clientEmail,
      teamMembers: teamMembers || [],
      createdBy: req.user._id 
    });
    res.status(201).json(project);
  } catch (err) {
    console.error('Create project error:', err);
    
    // Handle MongoDB validation errors
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ error: `Validation failed: ${errors.join(', ')}` });
    }
    
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// Get user's projects
router.get('/:userId', auth, async (req, res) => {
  try {
    // Ensure user can only access their own projects
    if (req.params.userId !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const projects = await Project.find({ createdBy: req.user._id })
      .sort({ updatedAt: -1 });
    res.json(projects);
  } catch (err) {
    console.error('Get projects error:', err);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// Get single project
router.get('/single/:id', auth, async (req, res) => {
  try {
    const project = await Project.findOne({ 
      _id: req.params.id, 
      createdBy: req.user._id 
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    res.json(project);
  } catch (err) {
    console.error('Get project error:', err);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

// Update project
router.put('/:id', auth, async (req, res) => {
  const { name, description } = req.body;
  
  try {
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      { name, description },
      { new: true }
    );
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    res.json(project);
  } catch (err) {
    console.error('Update project error:', err);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

// Delete project
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findOne({ 
      _id: req.params.id, 
      createdBy: req.user._id 
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Delete all meetings associated with this project
    await Meeting.deleteMany({ projectId: req.params.id });
    
    // Delete the project
    await Project.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Project and associated meetings deleted successfully' });
  } catch (err) {
    console.error('Delete project error:', err);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

// Add calendar event to project
router.post('/:id/calendar-event', auth, async (req, res) => {
  try {
    const { eventId, title, googleCalendarLink, meetLink } = req.body;
    
    const project = await Project.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    project.calendarEvents.push({
      eventId,
      title,
      googleCalendarLink,
      meetLink
    });

    await project.save();

    res.json({
      message: 'Calendar event linked to project successfully',
      project
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
