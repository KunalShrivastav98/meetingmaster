# MeetingMaster - Complete Setup Guide

## 🚀 Features Implemented

### ✅ **Core Features (Completed)**
- ✅ User Authentication (JWT-based with password reset)
- ✅ Project Management (Create, edit, delete, view projects)
- ✅ Meeting File Upload (Audio/Video files with drag & drop)
- ✅ AI Processing (Real OpenAI Whisper + GPT-4 integration)
- ✅ Meeting Minutes Generation (Transcription, summary, action items)
- ✅ Responsive UI (Modern design with Tailwind CSS)
- ✅ Email Service (Real email functionality with templates)

### ✅ **Advanced Features (Just Added)**
- ✅ **Direct Meeting Recording** (Browser-based with MediaRecorder API)
- ✅ **Google Calendar Integration** (Schedule meetings, create events)
- ✅ **Google Meet Integration** (Auto-create Meet links)
- ✅ **Real Email System** (Password reset, notifications)
- ✅ **Enhanced AI Processing** (OpenAI Whisper + GPT-4)

---

## 🔧 **Required API Keys & Setup**

### 1. **OpenAI API** (For AI Processing)
```bash
# Get your API key from: https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-your-openai-api-key-here
```

**What it's used for:**
- Audio transcription (Whisper API)
- Meeting summary generation (GPT-4)
- Action items extraction
- Key points identification

### 2. **Google Cloud Platform** (For Calendar & Meet)
```bash
# Create project at: https://console.cloud.google.com/
GOOGLE_API_KEY=your-google-api-key-here
GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

**Required APIs to enable:**
- Google Calendar API
- Google Meet API (if available in your region)

**What it's used for:**
- Schedule meetings in Google Calendar
- Create Google Meet links automatically
- Sync calendar events with projects

### 3. **Email Service** (Choose One)

#### Option A: SendGrid (Recommended)
```bash
# Get API key from: https://sendgrid.com/
SENDGRID_API_KEY=SG.your-sendgrid-api-key-here
EMAIL_FROM=noreply@yourdomain.com
```

#### Option B: Gmail SMTP
```bash
# Enable 2FA and create App Password: https://myaccount.google.com/apppasswords
GMAIL_USER=your-email@gmail.com
GMAIL_PASS=your-app-password-here
EMAIL_FROM=your-email@gmail.com
```

**What it's used for:**
- Password reset emails
- Meeting completion notifications
- Welcome emails for new users

### 4. **MongoDB** (Database)
```bash
# Option A: MongoDB Atlas (Cloud) - https://cloud.mongodb.com/
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/meetingmaster

# Option B: Local MongoDB
MONGODB_URI=mongodb://localhost:27017/meetingmaster
```

---

## 📋 **Step-by-Step Setup Instructions**

### **Step 1: Clone and Install**
```bash
# Navigate to your project
cd "c:\Users\Kunal R. Shrivastav\Downloads\MeetingMaster\MeetingMaster"

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### **Step 2: Configure Environment Variables**

#### **Backend (.env in server folder):**
```bash
# Database
MONGODB_URI=your_mongodb_connection_string

# JWT
JWT_SECRET=your_super_secret_jwt_key_here

# OpenAI
OPENAI_API_KEY=sk-your-openai-api-key

# Email (Choose one)
# Option A: SendGrid
SENDGRID_API_KEY=SG.your-sendgrid-key
EMAIL_FROM=noreply@yourdomain.com

# Option B: Gmail
GMAIL_USER=your-email@gmail.com
GMAIL_PASS=your-app-password
EMAIL_FROM=your-email@gmail.com

# Google APIs
GOOGLE_API_KEY=your-google-api-key
GOOGLE_CLIENT_ID=your-google-client-id

# Server
PORT=5000
NODE_ENV=development
```

#### **Frontend (.env in client folder):**
```bash
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_API_KEY=your_google_api_key_here
REACT_APP_GOOGLE_CLIENT_ID=your_google_oauth_client_id_here
GENERATE_SOURCEMAP=false
```

### **Step 3: Start the Application**
```bash
# Terminal 1: Start Backend
cd server
npm start

# Terminal 2: Start Frontend
cd client
npm start
```

---

## 🌟 **What Works Out of the Box**

### **Without External APIs:**
- ✅ User registration and login
- ✅ Project management
- ✅ File upload for meetings
- ✅ Basic meeting storage
- ✅ Responsive UI

### **With OpenAI API:**
- ✅ Real audio transcription
- ✅ AI-generated meeting summaries
- ✅ Automatic action item extraction
- ✅ Key points identification

### **With Google APIs:**
- ✅ Google Calendar integration
- ✅ Meeting scheduling
- ✅ Google Meet link creation
- ✅ Calendar event sync

### **With Email API:**
- ✅ Password reset emails
- ✅ Meeting completion notifications
- ✅ Professional email templates

### **With Recording Feature:**
- ✅ Direct browser recording
- ✅ Real-time recording controls
- ✅ Automatic upload and processing

---

## 🎯 **Quick Test Guide**

### **1. Test Basic Features** (No APIs needed)
1. Register a new account
2. Create a project
3. Upload a meeting file
4. View simulated AI results

### **2. Test Recording** (No APIs needed)
1. Go to "Record Meeting"
2. Allow microphone access
3. Record a short test
4. Upload and process

### **3. Test with APIs**
1. Add your API keys to environment files
2. Restart both servers
3. Test real AI processing
4. Test calendar integration
5. Test email functionality

---

## 🔍 **Debugging Common Issues**

### **Recording Not Working:**
- Check microphone permissions in browser
- Ensure HTTPS for production (required for MediaRecorder)
- Test with different audio formats

### **Calendar Integration Issues:**
- Verify Google API keys are correct
- Enable Calendar API in Google Cloud Console
- Check OAuth consent screen configuration

### **AI Processing Slow/Failing:**
- Verify OpenAI API key has sufficient credits
- Check file size limits (100MB max)
- Monitor API rate limits

### **Email Not Sending:**
- Test SMTP credentials separately
- Check spam folders
- Verify sender email domain

---

## 🚀 **Production Deployment Tips**

### **Security:**
- Use strong JWT secrets
- Enable CORS properly
- Implement rate limiting
- Use HTTPS everywhere

### **Performance:**
- Set up file compression
- Implement caching for AI results
- Use CDN for file storage
- Monitor API usage

### **Monitoring:**
- Add logging for AI processing
- Monitor file upload errors
- Track email delivery rates
- Set up health checks

---

## 📞 **Support & Next Steps**

Your MeetingMaster platform now includes:
- **Direct recording capabilities**
- **Full Google Calendar integration** 
- **Real email system**
- **Production-ready AI processing**
- **Modern, responsive UI**

The system is designed to be:
- ✅ **Scalable** - Add more features easily
- ✅ **Configurable** - Choose which APIs to use
- ✅ **Professional** - Production-ready code
- ✅ **User-friendly** - Intuitive interface

**Ready to launch!** 🎉
