// 🌟 Enhanced AI Service with Multi-Language + Image Analysis
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const LocalAIService = require('./localAIService');
const OpenAIService = require('./openaiService');
const OpenRouterService = require('./openrouterService');
const HuggingFaceService = require('./huggingfaceService');
const { AI_SERVICE_CONFIG } = require('./aiServiceConfig');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

class EnhancedAIService {
  async generateFormattedMOM(transcriptionData, attachmentAnalysis, meetingMetadata) {
    // Placeholder: No formatted MOM implemented yet
    return 'No formatted MOM generated.';
  }
  async extractKeyDecisions(transcriptionData, attachmentAnalysis) {
    // Use selected AI service for key decision extraction
    if (this.selectedService === 'openrouter') {
      console.log('🧠 Using OpenRouter for key decision extraction...');
      return await this.openrouterService.extractKeyDecisions(transcriptionData);
    }
    if (this.selectedService === 'huggingface') {
      console.log('🧠 Using HuggingFace for key decision extraction...');
      return await this.huggingfaceService.extractKeyDecisions(transcriptionData);
    }
    // Default fallback
    return ['No key decisions extracted.'];
  }
  async analyzeAttachments(attachments) {
    if (!attachments || attachments.length === 0) {
      return [];
    }

    console.log(`🔍 Analyzing ${attachments.length} attachments...`);
    const analysisResults = [];

    for (const attachment of attachments) {
      try {
        console.log(`📎 Analyzing attachment: ${attachment.fileName}`);
        
        // Check if it's an image file
        const imageExtensions = /\.(jpg|jpeg|png|gif|bmp|webp)$/i;
        if (imageExtensions.test(attachment.fileName)) {
          // Use OpenRouter for image analysis
          const description = await this.analyzeImageWithOpenRouter(attachment.path);
          analysisResults.push({
            fileName: attachment.fileName,
            type: 'image',
            description: description,
            path: attachment.path
          });
        } else {
          // For non-image files, just note the file
          analysisResults.push({
            fileName: attachment.fileName,
            type: 'document',
            description: `Document shared during meeting: ${attachment.fileName}`,
            path: attachment.path
          });
        }
      } catch (error) {
        console.error(`❌ Error analyzing attachment ${attachment.fileName}:`, error);
        analysisResults.push({
          fileName: attachment.fileName,
          type: 'unknown',
          description: 'Could not analyze this attachment',
          path: attachment.path
        });
      }
    }

    return analysisResults;
  }

  async analyzeImageWithOpenRouter(imagePath) {
    try {
      // Read the image file
      const imageBuffer = fs.readFileSync(imagePath);
      const base64Image = imageBuffer.toString('base64');
      
      // Use OpenRouter's vision model for image analysis
      const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
        model: 'openai/gpt-4o-mini', // Vision-capable model
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Analyze this image and provide a brief 2-line description of what you see. Focus on any text, diagrams, charts, or important visual elements that might be relevant to a business meeting.'
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`
                }
              }
            ]
          }
        ],
        max_tokens: 150,
        temperature: 0.3
      }, {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      const description = response.data.choices[0].message.content;
      console.log(`✅ Image analysis completed for ${path.basename(imagePath)}`);
      return description;
    } catch (error) {
      console.error('❌ Image analysis failed:', error.response?.data || error.message);
      return 'Image could not be analyzed';
    }
  }
  constructor() {
    this.assemblyAIKey = process.env.ASSEMBLYAI_API_KEY;
    console.log('DEBUG: Using AssemblyAI Key:', this.assemblyAIKey);
    this.openaiApiKey = process.env.OPENAI_API_KEY;
    if (!this.assemblyAIKey) console.error('❌ ASSEMBLYAI_API_KEY is not set in environment variables');
    if (!process.env.GEMINI_API_KEY) console.error('❌ GEMINI_API_KEY is not set in environment variables');
    if (!this.openaiApiKey) console.error('❌ OPENAI_API_KEY is not set in environment variables');
    this.geminiModel = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    this.geminiVisionModel = genAI.getGenerativeModel({ model: "gemini-1.5-pro-vision" });
    this.openaiService = new OpenAIService();
    this.localAI = new LocalAIService();
    this.openrouterService = new OpenRouterService();
    this.huggingfaceService = new HuggingFaceService();
    this.selectedService = (AI_SERVICE_CONFIG.PRIMARY_SERVICE || 'local').toLowerCase();
    console.log(`🔍 AI Service selected: ${this.selectedService}`);
  }

  async transcribeAudio(audioPath) {
    // Select service based on config
    if (this.selectedService === 'huggingface') {
      console.log('🧠 Using HuggingFace for transcription...');
      return await this.huggingfaceService.transcribe(audioPath);
    }
    // Default: AssemblyAI
    try {
      console.log('DEBUG: Starting multi-language transcription with AssemblyAI...');
      const audioData = fs.readFileSync(audioPath);
      console.log('DEBUG: Read audio file', audioPath, 'size:', audioData.length);
      const uploadResponse = await axios.post('https://api.assemblyai.com/v2/upload', audioData, {
        headers: {
          'authorization': this.assemblyAIKey,
          'content-type': 'application/octet-stream'
        }
      });
      console.log('DEBUG: AssemblyAI upload response:', uploadResponse.data);
      const audioUrl = uploadResponse.data.upload_url;
      const transcriptResponse = await axios.post('https://api.assemblyai.com/v2/transcript', {
        audio_url: audioUrl,
        language_detection: true,
        speaker_labels: true,
        auto_highlights: true,
        sentiment_analysis: true,
        entity_detection: true,
        punctuate: true,
        format_text: true,
        dual_channel: false,
        webhook_url: null,
        boost_param: 'high'
      }, {
        headers: {
          'authorization': this.assemblyAIKey,
          'content-type': 'application/json'
        }
      });
      console.log('DEBUG: AssemblyAI transcript response:', transcriptResponse.data);
      const transcriptId = transcriptResponse.data.id;
      console.log(`Transcription started with ID: ${transcriptId}`);
      const transcript = await this.pollForTranscript(transcriptId);
      const transcriptionData = {
        text: transcript.text,
        speakers: transcript.utterances || [],
        language: transcript.language_code,
        confidence: transcript.confidence,
        highlights: transcript.auto_highlights_result?.results ? transcript.auto_highlights_result.results.map(h => h.text) : [],
        sentiment: transcript.sentiment_analysis_results || [],
        entities: transcript.entities || [],
        summary: transcript.summary || null
      };
      // Debug log: print first 500 chars of transcript
      console.log('🔎 Transcript preview:', (transcriptionData.text || '').substring(0, 500));
      if (!transcriptionData.text || transcriptionData.text.trim().length < 10) {
        console.warn('⚠️ Warning: Transcript is empty or too short. The audio may be invalid or AssemblyAI failed.');
      } else if (/simulated transcript|placeholder transcript|AI Processing Failed/i.test(transcriptionData.text)) {
        console.warn('⚠️ Warning: Transcript appears to be a placeholder or fallback. Check audio input and AssemblyAI response.');
      }
      return transcriptionData;
    } catch (err) {
      console.error('DEBUG: AssemblyAI error:', err.response ? err.response.data : err.message);
      throw err;
    }
  }

  async pollForTranscript(transcriptId, maxAttempts = 60) {
    console.log('Polling for transcription completion...');
    for (let i = 0; i < maxAttempts; i++) {
      try {
        const response = await axios.get(`https://api.assemblyai.com/v2/transcript/${transcriptId}`, {
          headers: { 'authorization': this.assemblyAIKey }
        });
        const transcript = response.data;
        if (transcript.status === 'completed') {
          console.log('Transcription completed successfully!');
          return transcript;
        } else if (transcript.status === 'error') {
          throw new Error(`Transcription failed: ${transcript.error}`);
        }
        await new Promise(resolve => setTimeout(resolve, 5000));
      } catch (error) {
        console.error(`Polling attempt ${i + 1} failed:`, error.message);
        if (i === maxAttempts - 1) throw error;
      }
    }
    throw new Error('Transcription timed out after 5 minutes');
  }

  async generateProfessionalMOM(transcriptionData, attachmentAnalysis, meetingMetadata) {
    // Use selected AI service for MOM generation
    if (this.selectedService === 'openrouter') {
      console.log('🧠 Using OpenRouter for MOM generation...');
      return await this.openrouterService.generateProfessionalMOM(transcriptionData, attachmentAnalysis, meetingMetadata);
    }
    if (this.selectedService === 'huggingface') {
      console.log('🧠 Using HuggingFace for MOM generation...');
      return await this.huggingfaceService.generateProfessionalMOM(transcriptionData, attachmentAnalysis, meetingMetadata);
    }
    // Default fallback
    return this.generateFallbackMOM(transcriptionData, meetingMetadata);
  }

  generateFallbackMOM(transcriptionData, meetingMetadata) {
    let participants = ['Meeting Participants'];
    if (transcriptionData.speakers && Array.isArray(transcriptionData.speakers)) {
      participants = transcriptionData.speakers
        .map(speaker => speaker.speaker || `Speaker ${speaker.speaker_label}`)
        .filter((speaker, index, arr) => arr.indexOf(speaker) === index);
      if (participants.length === 0) participants = ['Meeting Participants'];
    }
    const momContent = `=====================================
**Minutes of Meeting**
=====================================

**Meeting Objective:** Meeting recording processed and transcribed

**Project Name:** ${meetingMetadata.projectName || 'Project Meeting'}

**Date:** ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
**Participants:** ${participants.join(', ')}
**Duration:** ${meetingMetadata.duration || 'Unknown'} minutes
**Deliverables:** Meeting transcript and summary
**Receivables:** Manual review and action item extraction

---

**DISCUSSION:**

| **Area** | **Discussion** |
|----------|----------------|
| Meeting Recording | • Audio/video file successfully uploaded<br>• Transcription completed automatically<br>• AI processing attempted but Gemini API unavailable<br>• Manual review required for complete MOM |
| Next Steps | • Review the complete transcript below<br>• Extract specific action items from discussion<br>• Update this MOM with actual meeting outcomes<br>• Identify key decisions and deliverables |

---

**PENDING DISCUSSION:**
• Complete manual review of transcript
• Extract specific action items and assignees
• Identify unresolved items for follow-up

**NEXT MEETING SCHEDULED:** To be decided

**REMARKS:**
• Meeting recording has been successfully processed
• Full transcript is available below for manual review
• AI-generated MOM was attempted but Gemini API is currently unavailable
• Please review transcript and update this MOM with specific details

=====================================

**TRANSCRIPTION CONTENT:**
${transcriptionData.text ? transcriptionData.text.substring(0, 1000) : ''}${transcriptionData.text && transcriptionData.text.length > 1000 ? '...\n\n[Full transcript available in the system]' : ''}

**SPEAKER INFORMATION:**
${transcriptionData.speakers ? JSON.stringify(transcriptionData.speakers.slice(0, 5), null, 2) : 'No speaker data available'}

**HIGHLIGHTS IDENTIFIED:**
${transcriptionData.highlights ? transcriptionData.highlights.map(h => `- ${h.text}`).join('\n') : 'No highlights identified'}

---
*Note: This MOM was generated automatically but requires manual review due to AI service limitations. Please update with specific meeting details.*`;
    return momContent;
  }

  async extractActionItems(transcriptionData) {
    // Use selected AI service for action item extraction
    if (this.selectedService === 'openrouter') {
      console.log('🧠 Using OpenRouter for action item extraction...');
      return await this.openrouterService.extractActionItems(transcriptionData);
    }
    if (this.selectedService === 'huggingface') {
      console.log('🧠 Using HuggingFace for action item extraction...');
      return await this.huggingfaceService.extractActionItems(transcriptionData);
    }
    // Default fallback
    if (!transcriptionData || !transcriptionData.text) return [];
    const keywords = /action|follow up|assign|deadline|task|to do|next step/i;
    const sentences = transcriptionData.text.split(/[.?!\n]/);
    return sentences
      .map(s => s.trim())
      .filter(s => keywords.test(s))
      .map(s => ({ item: s }));
  }

  // ...other methods (analyzeAttachments, analyzeImage, etc.)...
}

module.exports = EnhancedAIService;
