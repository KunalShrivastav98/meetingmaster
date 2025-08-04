class LocalAIService {
  constructor() {
    console.log('Initializing Local AI Service (no API required)');
  }

  async generateMOM(transcriptionData, meetingMetadata) {
    try {
      console.log('Generating MOM with Local AI...');
      
      // Extract key information from transcription
      const text = transcriptionData.text;
      const speakers = transcriptionData.speakers || [];
      const participants = speakers.map(s => s.speaker || `Speaker ${s.speaker_label}`).filter((s, i, arr) => arr.indexOf(s) === i);
      
      // Simple keyword extraction for topics
      const topics = this.extractTopics(text);
      
      // Generate structured MOM
      const momContent = `=====================================
**Minutes of Meeting**
=====================================

**Meeting Objective:** Meeting recording processed and analyzed

**Project Name:** ${meetingMetadata.projectName}

**Date:** ${meetingMetadata.date}
**Participants:** ${participants.length > 0 ? participants.join(', ') : 'Meeting Participants'}
**Duration:** ${meetingMetadata.duration || 'Unknown'} minutes
**Deliverables:** Meeting transcript and summary
**Receivables:** Manual review and action item extraction

---

**DISCUSSION:**

| **Area** | **Discussion** |
|----------|----------------|
| Meeting Recording | • Audio/video file successfully uploaded and processed<br>• Transcription completed using AssemblyAI<br>• Local AI analysis performed<br>• Key topics identified: ${topics.slice(0, 3).join(', ')} |
| Content Analysis | • Transcript length: ${text.length} characters<br>• Language detected: ${transcriptionData.language || 'English'}<br>• Confidence level: ${(transcriptionData.confidence * 100).toFixed(1)}%<br>• Speakers identified: ${speakers.length} |

---

**KEY TOPICS IDENTIFIED:**
${topics.map(topic => `• ${topic}`).join('\n')}

**PENDING DISCUSSION:**
• Complete manual review of transcript
• Extract specific action items from discussion
• Identify unresolved items for follow-up

**NEXT MEETING SCHEDULED:** To be decided

**REMARKS:**
• Meeting recording has been successfully processed using AssemblyAI
• Local AI analysis completed without external API dependencies
• Full transcript is available below for manual review
• Please review transcript and update this MOM with specific details

=====================================

**TRANSCRIPTION CONTENT:**
${text.substring(0, 1000)}${text.length > 1000 ? '...\n\n[Full transcript available in the system]' : ''}

**SPEAKER INFORMATION:**
${speakers.length > 0 ? JSON.stringify(speakers.slice(0, 5), null, 2) : 'No speaker data available'}

**HIGHLIGHTS IDENTIFIED:**
${transcriptionData.highlights ? transcriptionData.highlights.map(h => `- ${h.text}`).join('\n') : 'No highlights identified'}

---
*Note: This MOM was generated using local AI processing. No external API calls were made.*`;

      console.log('Local AI MOM generation successful');
      return momContent;

    } catch (error) {
      console.error('Local AI MOM generation failed:', error.message);
      throw new Error(`Local AI processing failed: ${error.message}`);
    }
  }

  extractTopics(text) {
    // Simple keyword extraction
    const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them'];
    
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3 && !commonWords.includes(word));
    
    const wordCount = {};
    words.forEach(word => {
      wordCount[word] = (wordCount[word] || 0) + 1;
    });
    
    return Object.entries(wordCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word.charAt(0).toUpperCase() + word.slice(1));
  }

  async extractActionItems(transcriptionText) {
    try {
      // Simple action item extraction based on keywords
      const actionKeywords = ['need to', 'should', 'must', 'will', 'going to', 'plan to', 'intend to', 'action', 'task', 'todo', 'follow up', 'next step'];
      const sentences = transcriptionText.split(/[.!?]+/).filter(s => s.trim().length > 10);
      
      const actionItems = sentences
        .filter(sentence => 
          actionKeywords.some(keyword => 
            sentence.toLowerCase().includes(keyword)
          )
        )
        .map(sentence => sentence.trim())
        .slice(0, 5);

      return actionItems.length > 0 ? actionItems : [
        'Review the complete transcript',
        'Extract specific action items from discussion',
        'Update MOM with actual meeting outcomes',
        'Schedule follow-up meeting if required'
      ];

    } catch (error) {
      console.error('Local AI action items extraction failed:', error.message);
      return ['Review transcript and extract action items'];
    }
  }
}

module.exports = LocalAIService; 