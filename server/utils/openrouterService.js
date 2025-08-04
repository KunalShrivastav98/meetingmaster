
const axios = require('axios');

class OpenRouterService {
  constructor() {
    this.apiKey = process.env.OPENROUTER_API_KEY;
    // Best model: Mixtral 8x7B (fast, high quality, cost-effective)
    this.model = 'openai/gpt-3.5-turbo';
    this.apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
  }

  /**
   * Extracts key decisions from a meeting transcript using OpenRouter (GPT-3.5/4 or similar).
   * @param {object|string} transcriptionData - The full meeting transcript or object with .text.
   * @returns {Promise<string[]>} - Array of key decisions as strings.
   */
  async extractKeyDecisions(transcriptionData) {
    const transcript = typeof transcriptionData === 'string' ? transcriptionData : (transcriptionData.text || '');
    const prompt = `You are an expert meeting assistant. Given the following meeting transcript, extract a concise, clear list of the most important key decisions made during the meeting.\n\nTranscript:\n${transcript}\n\nKey Decisions (as a numbered list):`;
    const response = await this._generateText(prompt, {
      max_tokens: 512,
      temperature: 0.3,
      stop: ["\n\n"]
    });
    if (!response) return [];
    return response
      .split(/\n+/)
      .map(line => line.replace(/^\d+\.\s*/, '').trim())
      .filter(line => line.length > 0);
  }

  async generateProfessionalMOM(transcriptionData, attachmentAnalysis, meetingMetadata) {
    const transcript = typeof transcriptionData === 'string' ? transcriptionData : (transcriptionData.text || '');
    
    let attachmentSection = '';
    if (attachmentAnalysis && attachmentAnalysis.length > 0) {
      attachmentSection = `\n\nAttachments shared during the meeting:
${attachmentAnalysis.map((attachment, index) => 
  `${index + 1}. ${attachment.fileName || 'Document'}: ${attachment.description || 'No description available'}`
).join('\n')}`;
    }

    const prompt = `You are an expert meeting assistant. Create a professional Minutes of Meeting (MOM) from the following transcript.

IMPORTANT INSTRUCTIONS:
1. Extract ALL participant names mentioned in the transcript (people speaking, being referred to, or mentioned)
2. Use clean formatting - NO asterisks (*), NO markdown symbols, NO extra formatting
3. Clean up any garbled or unclear text in the transcript
4. Structure the MOM exactly like this example:

Minutes of Meeting (MOM)

Meeting Title: [Title]
Date: [Date]
Duration: [Duration] minutes

Participants:
- [Name 1]
- [Name 2]
- [Name 3]

---

Agenda:
- [Agenda item 1]
- [Agenda item 2]

Discussion Summary:
- [Key point 1]
- [Key point 2]
- [Key point 3]

Key Decisions:
- [Decision 1]
- [Decision 2]

Action Items:
- [Action item 1] - Assigned to: [Person] - Due: [Timeline]
- [Action item 2] - Assigned to: [Person] - Due: [Timeline]

Next Steps:
- [Next step 1]
- [Next step 2]

Attachments:
- [Attachment description if any]

RULES:
- Extract participant names from the transcript (look for names, pronouns, speaker labels)
- Clean up any garbled text and extract meaningful names only
- If no specific agenda is mentioned, write "No specific agenda mentioned"
- If no decisions are made, write "No specific decisions were made"
- Use bullet points (-) for lists
- Keep language professional and clear
- Include all relevant information from the transcript
- If the transcript is in multiple languages, extract information from all languages
- Focus on the main speaker and any other participants mentioned

Meeting Details:
- Title: ${meetingMetadata.projectName || 'Project Meeting'}
- Date: ${meetingMetadata.date || new Date().toLocaleDateString()}
- Duration: ${meetingMetadata.duration || 'Unknown'} minutes

Transcript:
${transcript}

${attachmentSection}

Generate the MOM following the exact format above.`;

    return await this._generateText(prompt, {
      max_tokens: 2500,
      temperature: 0.2
    });
  }

  async extractActionItems(transcriptionData) {
    const transcript = typeof transcriptionData === 'string' ? transcriptionData : (transcriptionData.text || '');
    const prompt = `Extract all action items, tasks, and deliverables from this meeting transcript.

Format each action item as:
- [Action description] - Assigned to: [Person/Team] - Due: [Timeline]

Rules:
- NO "[Action Item]" prefix
- Use clean bullet points (-)
- Extract assignees if mentioned
- Extract deadlines if mentioned
- If no specific assignee, use "All participants"
- If no specific deadline, use "To be determined"

Transcript:
${transcript}

Action Items:`;
    
    return await this._generateText(prompt, {
      max_tokens: 1000,
      temperature: 0.3
    });
  }

  async _generateText(prompt) {
    try {
      const response = await axios.post(this.apiUrl, {
        model: this.model,
        messages: [
          { role: 'system', content: 'You are a helpful assistant for meeting management.' },
          { role: 'user', content: prompt }
        ],
        max_tokens: 1500,
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      const result = response.data.choices[0].message.content;
      return result;
    } catch (error) {
      console.error('OpenRouter API error:', error.response?.data || error.message);
      throw new Error('OpenRouter API failed: ' + (error.response?.data?.error || error.message));
    }
  }
}

module.exports = OpenRouterService;
// Add extractKeyDecisions to prototype for compatibility
OpenRouterService.prototype.extractKeyDecisions = OpenRouterService.prototype.extractKeyDecisions;
