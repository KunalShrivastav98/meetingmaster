# 🔑 Complete API Keys Setup Guide

## 📋 **Table of Contents**
1. [MongoDB Database Setup](#1-mongodb-database-setup)
2. [Google Cloud Platform Setup](#2-google-cloud-platform-setup)
3. [Email Service Setup](#3-email-service-setup)
4. [AI Processing Options](#4-ai-processing-options)
5. [Free/Cheaper AI Alternatives](#5-freecheaper-ai-alternatives)
6. [Testing Your Setup](#6-testing-your-setup)

---

## 1. **MongoDB Database Setup** (FREE)

### **Option A: MongoDB Atlas (Cloud - Recommended)**

#### Step 1: Create Account
1. Go to https://cloud.mongodb.com/
2. Click "Try Free" or "Sign up"
3. Create account with email/Google

#### Step 2: Create Cluster
1. Choose "Build a Database"
2. Select **"M0 Sandbox"** (FREE forever)
3. Choose **AWS** as provider
4. Select region closest to you
5. Cluster Name: `meetingmaster-cluster`
6. Click "Create Cluster"

#### Step 3: Setup Database Access
1. Go to "Database Access" in left menu
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Username: `meetingmaster`
5. Password: Click "Autogenerate Secure Password" (SAVE THIS!)
6. Database User Privileges: "Read and write to any database"
7. Click "Add User"

#### Step 4: Setup Network Access
1. Go to "Network Access" in left menu
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (for development)
4. Click "Confirm"

#### Step 5: Get Connection String
1. Go to "Clusters" and click "Connect"
2. Choose "Connect your application"
3. Driver: Node.js, Version: 4.1 or later
4. Copy the connection string - looks like:
```
mongodb+srv://meetingmaster:<password>@meetingmaster-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
```
5. Replace `<password>` with your actual password
6. Add database name at the end: `/meetingmaster`

**Final connection string:**
```
MONGODB_URI=mongodb+srv://meetingmaster:yourpassword@meetingmaster-cluster.xxxxx.mongodb.net/meetingmaster?retryWrites=true&w=majority
```

---

## 2. **Google Cloud Platform Setup** (FREE tier available)

### **Step 1: Create Google Account** (if needed)
- Use any Gmail account or create new one

### **Step 2: Access Google Cloud Console**
1. Go to https://console.cloud.google.com/
2. Accept terms and conditions
3. Select your country
4. Accept terms of service

### **Step 3: Create New Project**
1. Click the project dropdown (top left)
2. Click "New Project"
3. Project name: `MeetingMaster`
4. Click "Create"
5. Select your new project from dropdown

### **Step 4: Enable Required APIs**
1. Go to "APIs & Services" > "Library"
2. Search and enable these APIs:
   - **Google Calendar API** (click Enable)
   - **Google People API** (click Enable)
   - **Google Drive API** (optional, for file storage)

### **Step 5: Create API Key**
1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "API Key"
3. Copy the API key (starts with `AIza...`)
4. Click "Restrict Key" (recommended)
5. Under "API restrictions", select:
   - Google Calendar API
   - Google People API
6. Click "Save"

### **Step 6: Create OAuth 2.0 Client ID**
1. In "Credentials", click "Create Credentials" > "OAuth 2.0 Client ID"
2. You may need to configure OAuth consent screen first:
   - Click "Configure Consent Screen"
   - Choose "External" > "Create"
   - App name: `MeetingMaster`
   - User support email: your email
   - Developer contact: your email
   - Click "Save and Continue" through all steps
3. Back to creating OAuth client:
   - Application type: "Web application"
   - Name: `MeetingMaster Web Client`
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3000`
   - Click "Create"
4. Copy the "Client ID" (ends with `.apps.googleusercontent.com`)

**Your Google credentials:**
```bash
GOOGLE_API_KEY=AIza_your_api_key_here
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
```

---

## 3. **Email Service Setup** (Choose One)

### **Option A: SendGrid (FREE tier - 100 emails/day)**

#### Step 1: Create SendGrid Account
1. Go to https://sendgrid.com/
2. Click "Start for free"
3. Fill out the form
4. Verify your email

#### Step 2: Create API Key
1. Go to Settings > API Keys
2. Click "Create API Key"
3. Name: `MeetingMaster`
4. Permissions: "Full Access" (for simplicity)
5. Click "Create & View"
6. **COPY THE KEY IMMEDIATELY** (you can't see it again!)

#### Step 3: Verify Sender Identity
1. Go to Settings > Sender Authentication
2. Click "Verify a Single Sender"
3. Fill in your details
4. Use a real email you can access
5. Check your email and click verification link

**Your SendGrid setup:**
```bash
SENDGRID_API_KEY=SG.your_sendgrid_api_key_here
EMAIL_FROM=your_verified_email@domain.com
```

### **Option B: Gmail SMTP (FREE)**

#### Step 1: Enable 2-Factor Authentication
1. Go to https://myaccount.google.com/security
2. Turn on "2-Step Verification"
3. Follow the setup process

#### Step 2: Generate App Password
1. Go to https://myaccount.google.com/apppasswords
2. Select app: "Mail"
3. Select device: "Other" > type "MeetingMaster"
4. Click "Generate"
5. Copy the 16-character password

**Your Gmail SMTP setup:**
```bash
GMAIL_USER=your-email@gmail.com
GMAIL_PASS=your_16_character_app_password
EMAIL_FROM=your-email@gmail.com
```

---

## 4. **AI Processing Options**

### **Option A: OpenAI (Paid - Most Accurate)**

#### Pricing:
- **Whisper**: $0.006 per minute of audio
- **GPT-4**: ~$0.03 per 1K tokens (summary)
- **Estimated cost**: ~$0.10-0.50 per hour of meeting

#### Setup:
1. Go to https://platform.openai.com/
2. Create account
3. Go to "API Keys" > "Create new secret key"
4. Copy key (starts with `sk-`)
5. Add billing method for usage

```bash
OPENAI_API_KEY=sk-your_openai_api_key_here
```

---

## 5. **Free/Cheaper AI Alternatives** ⭐

### **Option B: Google Speech-to-Text + Gemini (FREE tier)**

#### Pricing:
- **Speech-to-Text**: 60 minutes FREE per month, then $0.006/minute
- **Gemini API**: FREE tier with rate limits
- **Estimated cost**: FREE for light usage!

#### Setup Speech-to-Text:
1. In your Google Cloud Console
2. Enable "Speech-to-Text API"
3. Use same API key from step 2

#### Setup Gemini:
1. Go to https://ai.google.dev/
2. Get API key for Gemini
3. Use Gemini 1.5 Flash (faster, cheaper)

#### Code Implementation:
```javascript
// Create: server/utils/aiServiceGoogle.js
const speech = require('@google-cloud/speech');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const speechClient = new speech.SpeechClient({
  keyFilename: 'path/to/service-account.json' // or use API key
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function transcribeAudio(audioPath) {
  const audio = {
    content: fs.readFileSync(audioPath).toString('base64'),
  };
  
  const config = {
    encoding: 'WEBM_OPUS',
    sampleRateHertz: 48000,
    languageCode: 'en-US',
  };

  const [response] = await speechClient.recognize({
    audio: audio,
    config: config,
  });

  return response.results
    .map(result => result.alternatives[0].transcript)
    .join('\n');
}

async function generateSummary(transcription) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  
  const prompt = `Summarize this meeting transcription:
  ${transcription}
  
  Provide:
  1. Brief summary
  2. Key decisions
  3. Action items
  4. Next steps`;

  const result = await model.generateContent(prompt);
  return result.response.text();
}
```

### **Option C: AssemblyAI (Good Free Tier)**

#### Pricing:
- **FREE**: 3 hours of transcription per month
- **Paid**: $0.37 per audio hour
- **Built-in summarization**: Included!

#### Setup:
1. Go to https://www.assemblyai.com/
2. Sign up for free account
3. Get API key from dashboard

```javascript
// Implementation
const axios = require('axios');

async function transcribeWithAssemblyAI(audioUrl) {
  const response = await axios.post('https://api.assemblyai.com/v2/transcript', {
    audio_url: audioUrl,
    summarization: true,
    summary_type: 'bullets',
    auto_highlights: true
  }, {
    headers: { authorization: process.env.ASSEMBLYAI_API_KEY }
  });
  
  // Poll for completion
  const transcriptId = response.data.id;
  // ... polling logic
  
  return transcriptData;
}
```

### **Option D: Whisper.cpp (Completely FREE)**

#### Setup Local Whisper:
1. Install whisper.cpp locally
2. Download model files
3. Run transcription locally
4. Use free LLM for summarization

```bash
# Install whisper.cpp
git clone https://github.com/ggerganov/whisper.cpp
cd whisper.cpp
make

# Download model
./models/download-ggml-model.sh base.en

# Use in your app
./main -m models/ggml-base.en.bin -f audio.wav
```

---

## 6. **Recommended Setup for Different Budgets**

### **🆓 Completely FREE Setup:**
- **Database**: MongoDB Atlas (free tier)
- **Email**: Gmail SMTP
- **Calendar**: Google Calendar API (free)
- **AI**: Google Speech-to-Text (60 min free) + Gemini API (free tier)
- **Cost**: $0/month for light usage

### **💰 Budget Setup ($10-20/month):**
- **Database**: MongoDB Atlas (free tier)
- **Email**: SendGrid (free tier)
- **Calendar**: Google Calendar API (free)
- **AI**: AssemblyAI ($15/month for 40 hours)
- **Cost**: ~$15/month

### **🚀 Professional Setup ($30-50/month):**
- **Database**: MongoDB Atlas (free tier)
- **Email**: SendGrid (paid plan)
- **Calendar**: Google Calendar API (free)
- **AI**: OpenAI (Whisper + GPT-4)
- **Cost**: ~$30-50/month depending on usage

---

## 7. **Quick Start: FREE Setup Instructions**

### Environment Variables (FREE setup):
```bash
# Backend .env
MONGODB_URI=your_mongodb_atlas_connection
JWT_SECRET=your_random_secret_key
GOOGLE_API_KEY=your_google_api_key
GOOGLE_CLIENT_ID=your_google_client_id
GMAIL_USER=your_email@gmail.com
GMAIL_PASS=your_gmail_app_password
EMAIL_FROM=your_email@gmail.com
GEMINI_API_KEY=your_gemini_api_key

# Frontend .env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_API_KEY=your_google_api_key
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id
```

Would you like me to:
1. **Implement the Google Speech-to-Text + Gemini integration** (FREE option)?
2. **Create the AssemblyAI integration** (budget option)?
3. **Set up the local Whisper.cpp solution** (completely offline)?

Let me know which AI option interests you most, and I'll implement it right now! 🚀
