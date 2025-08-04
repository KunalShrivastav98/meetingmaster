const axios = require('axios');

class HuggingFaceService {
  async generateProfessionalMOM(transcriptionData, attachmentAnalysis, meetingMetadata) {
    // Alias for generateMOM, ignoring attachmentAnalysis for now
    return await this.generateMOM(transcriptionData, meetingMetadata);
  }
  async transcribe(audioPath) {
    // HuggingFace does not provide direct speech-to-text in this template.
    // You can integrate a real HuggingFace speech-to-text model here if available.
    console.warn('⚠️ HuggingFace speech-to-text is not implemented. Returning placeholder transcription.');
    return {
      text: '[Placeholder transcription: HuggingFace speech-to-text integration needed]',
      speakers: [],
      language: 'en',
      confidence: 0.0,
      highlights: [],
      sentiment: [],
      entities: [],
      summary: null
    };
  }
  constructor() {
    this.apiKey = process.env.HUGGINGFACE_API_KEY;
    this.baseURL = 'https://api-inference.huggingface.co/models';
  }

  async generateMOM(transcriptionData, meetingMetadata) {
    try {
      console.log('Generating MOM with Hugging Face...');
      
      const prompt = `Generate a professional Meeting Minutes of Meeting (MOM) document based on this transcription:

Transcription: ${transcriptionData.text}

Project: ${meetingMetadata.projectName}
Date: ${meetingMetadata.date}
Duration: ${meetingMetadata.duration} minutes

Please structure the MOM as follows:

=====================================
**Minutes of Meeting**
=====================================

**Meeting Objective:** [Extract main purpose from discussion]

**Project Name:** ${meetingMetadata.projectName}

**Date:** ${meetingMetadata.date}
**Participants:** [List from transcription]
**Duration:** ${meetingMetadata.duration} minutes
**Deliverables:** [Extract deliverables mentioned]
**Receivables:** [Extract what needs to be received/approved]

---

**DISCUSSION:**

| **Area** | **Discussion** |
|----------|----------------|
| [Topic 1] | • [Key points discussed]<br>• [Decisions made]<br>• [Actions identified] |
| [Topic 2] | • [Key points discussed]<br>• [Decisions made]<br>• [Actions identified] |

---

**PENDING DISCUSSION:**
• [List any topics left for future meetings]

**NEXT MEETING SCHEDULED:** [Extract if mentioned, otherwise "To be decided"]

**REMARKS:**
• [Key notes and observations]
• [Important decisions or approvals]

=====================================

Make it professional, clear, and actionable.`;

      const response = await axios.post(`${this.baseURL}/gpt2`, {
        inputs: prompt,
        parameters: {
          max_length: 1500,
          temperature: 0.7,
          do_sample: true,
          top_p: 0.9
        }
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const momContent = response.data[0].generated_text;
      console.log('Hugging Face MOM generation successful');
      return momContent;

    } catch (error) {
      console.error('Hugging Face MOM generation failed:', error.response?.data || error.message);
      throw new Error(`Hugging Face processing failed: ${error.response?.data?.error || error.message}`);
    }
  }

  async extractActionItems(transcriptionText) {
    try {
      console.log('Extracting action items with Hugging Face...');
      
      const prompt = `Extract all action items, tasks, and deliverables from this meeting transcription:

Transcription: ${transcriptionText}

Please provide action items in this format:
1. [Action Item] - Assigned to: [Person] - Due: [Date/Timeline]
2. [Action Item] - Assigned to: [Person] - Due: [Date/Timeline]

Include:
- Specific tasks mentioned
- Responsible persons (if mentioned)
- Deadlines or timelines
- Follow-up actions
- Deliverables to be completed

If no specific person or deadline is mentioned, use "[To be assigned]" or "[Timeline TBD]"`;

      const response = await axios.post(`${this.baseURL}/gpt2`, {
        inputs: prompt,
        parameters: {
          max_length: 500,
          temperature: 0.5,
          do_sample: true
        }
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const actionItemsText = response.data[0].generated_text;
      const actionItems = actionItemsText
        .split('\n')
        .filter(line => line.trim().startsWith('1.') || line.trim().startsWith('2.') || line.trim().startsWith('3.') || line.trim().startsWith('4.') || line.trim().startsWith('5.'))
        .map(line => line.replace(/^\d+\.\s*/, '').trim())
        .filter(item => item.length > 0);

      return actionItems.length > 0 ? actionItems : ['Review transcript and extract action items'];

    } catch (error) {
      console.error('Hugging Face action items extraction failed:', error.message);
      return ['Review transcript and extract action items'];
    }
  }
}

module.exports = HuggingFaceService; 