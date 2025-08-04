const axios = require('axios');

class OpenAIService {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    this.baseURL = 'https://api.openai.com/v1';
  }

  async generateMOM(transcriptionData, meetingMetadata) {
    try {
      console.log('Generating MOM with OpenAI...');
      
      const prompt = `Generate a professional Meeting Minutes of Meeting (MOM) document based on the following transcription:

Transcription: ${transcriptionData.text}

Meeting Metadata:
- Project: ${meetingMetadata.projectName}
- Date: ${meetingMetadata.date}
- Duration: ${meetingMetadata.duration} minutes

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

      const response = await axios.post(`${this.baseURL}/chat/completions`, {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a professional meeting minutes writer. Generate clear, structured, and actionable meeting minutes.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const momContent = response.data.choices[0].message.content;
      console.log('OpenAI MOM generation successful');
      return momContent;

    } catch (error) {
      console.error('OpenAI MOM generation failed:', error.response?.data || error.message);
      throw new Error(`OpenAI processing failed: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  async extractActionItems(transcriptionText) {
    try {
      const response = await axios.post(`${this.baseURL}/chat/completions`, {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Extract action items from meeting transcription. Return as a simple list.'
          },
          {
            role: 'user',
            content: `Extract all action items from this meeting transcription:\n\n${transcriptionText}`
          }
        ],
        max_tokens: 500,
        temperature: 0.5
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const actionItemsText = response.data.choices[0].message.content;
      const actionItems = actionItemsText
        .split('\n')
        .filter(line => line.trim().startsWith('-') || line.trim().startsWith('•'))
        .map(line => line.replace(/^[-•]\s*/, '').trim())
        .filter(item => item.length > 0);

      return actionItems.length > 0 ? actionItems : ['Review transcript and extract action items'];

    } catch (error) {
      console.error('OpenAI action items extraction failed:', error.message);
      return ['Review transcript and extract action items'];
    }
  }
}

module.exports = OpenAIService; 