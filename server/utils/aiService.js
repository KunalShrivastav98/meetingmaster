const OpenAI = require('openai');
const fs = require('fs');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const transcribeAudio = async (audioFilePath) => {
  try {
    console.log('Starting transcription for:', audioFilePath);
    
    // Check if file exists
    if (!fs.existsSync(audioFilePath)) {
      throw new Error('Audio file not found');
    }

    // Create file stream
    const audioStream = fs.createReadStream(audioFilePath);
    
    // Transcribe using Whisper
    const transcription = await openai.audio.transcriptions.create({
      file: audioStream,
      model: 'whisper-1',
      language: 'en', // Auto-detect if not specified
      response_format: 'verbose_json',
      timestamp_granularities: ['word']
    });

    console.log('Transcription completed successfully');
    return transcription;
  } catch (error) {
    console.error('Transcription error:', error);
    throw error;
  }
};

const generateMeetingSummary = async (transcript) => {
  try {
    console.log('Generating meeting summary...');
    
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are an expert meeting summarizer. Analyze the meeting transcript and provide:
          1. A concise summary of key discussion points
          2. List of action items with responsible parties (if mentioned)
          3. List of participants mentioned
          4. Key decisions made
          5. Next steps or follow-up items
          
          Format your response as JSON with the following structure:
          {
            "summary": "Overall meeting summary",
            "actionItems": ["Action item 1", "Action item 2"],
            "participants": ["Person 1", "Person 2"],
            "decisions": ["Decision 1", "Decision 2"],
            "nextSteps": ["Next step 1", "Next step 2"]
          }`
        },
        {
          role: 'user',
          content: `Please analyze this meeting transcript and provide a comprehensive summary:\n\n${transcript}`
        }
      ],
      temperature: 0.3,
      max_tokens: 1500
    });

    const summary = JSON.parse(completion.choices[0].message.content);
    console.log('Summary generated successfully');
    return summary;
  } catch (error) {
    console.error('Summary generation error:', error);
    throw error;
  }
};

const processRecordingWithAI = async (filePath) => {
  try {
    console.log('Starting AI processing for file:', filePath);
    
    // Step 1: Transcribe audio
    const transcriptionResult = await transcribeAudio(filePath);
    const transcript = transcriptionResult.text;
    
    // Step 2: Generate summary and extract information
    const summary = await generateMeetingSummary(transcript);
    
    // Step 3: Calculate duration from transcription data
    const duration = Math.round(transcriptionResult.duration / 60); // Convert to minutes
    
    // Step 4: Extract participants from transcript
    const participants = summary.participants || [];
    
    return {
      transcript: transcript,
      summary: summary.summary,
      actionItems: summary.actionItems || [],
      participants: participants,
      decisions: summary.decisions || [],
      nextSteps: summary.nextSteps || [],
      duration: duration,
      status: 'completed'
    };
  } catch (error) {
    console.error('AI processing failed:', error);
    
    // Fallback to simulated data if AI fails
    return {
      transcript: 'AI transcription failed. Please check your OpenAI API key and try again.',
      summary: 'AI processing failed. This is a fallback summary.',
      actionItems: ['Review API configuration', 'Try uploading again'],
      participants: ['Unknown'],
      duration: 30,
      status: 'failed'
    };
  }
};

// Simulated AI processing (for when OpenAI API is not available)
const simulateAIProcessing = async (filePath) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        transcript: `This is a simulated transcript of the meeting recording. The AI service would normally process the audio/video file at ${filePath} and return the actual transcript. The discussion covered project timelines, budget allocations, and resource assignments.`,
        summary: `Meeting Summary:\n- Discussed Q4 project timeline and deliverables\n- Reviewed budget allocations for next quarter\n- Assigned action items to team members\n- Scheduled follow-up meeting for next week\n- Discussed client requirements and feedback`,
        actionItems: [
          'Complete project proposal by Friday',
          'Review budget with finance team',
          'Schedule client presentation for next week',
          'Update project timeline document',
          'Send meeting notes to all attendees'
        ],
        participants: ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson'],
        duration: 45,
        status: 'completed'
      });
    }, 3000);
  });
};

module.exports = {
  transcribeAudio,
  generateMeetingSummary,
  processRecordingWithAI,
  simulateAIProcessing
};
