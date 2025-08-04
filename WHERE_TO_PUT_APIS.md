# 🔧 Where to Put Your API Keys

## 📁 **Environment Files Setup**

### **1. Backend Environment (server/.env)**
Create this file: `c:\Users\Kunal R. Shrivastav\Downloads\MeetingMaster\MeetingMaster\server\.env`

```bash
# Database
MONGODB_URI=mongodb+srv://meetingmaster:yourpassword@meetingmaster-cluster.xxxxx.mongodb.net/meetingmaster?retryWrites=true&w=majority

# JWT Secret (generate a random string)
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random_123456789

# AssemblyAI (for multi-language transcription)
ASSEMBLYAI_API_KEY=your_assemblyai_api_key_here

# Gemini (for summarization and image analysis)
GEMINI_API_KEY=your_gemini_api_key_here

# Email (Choose one)
# Option A: Gmail SMTP
GMAIL_USER=your-email@gmail.com
GMAIL_PASS=your_16_character_app_password
EMAIL_FROM=your-email@gmail.com

# Option B: SendGrid (if you prefer)
# SENDGRID_API_KEY=SG.your_sendgrid_api_key_here
# EMAIL_FROM=your_verified_email@domain.com

# Google (for calendar integration)
GOOGLE_API_KEY=AIza_your_google_api_key_here
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com

# Server Configuration
PORT=5000
NODE_ENV=development
```

### **2. Frontend Environment (client/.env)**
Create this file: `c:\Users\Kunal R. Shrivastav\Downloads\MeetingMaster\MeetingMaster\client\.env`

```bash
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_API_KEY=AIza_your_google_api_key_here
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GENERATE_SOURCEMAP=false
```

---

## 🤖 **Recommended AI Setup for You**

Based on your requirements (Hindi+English, image analysis, budget-friendly):

### **Perfect Solution: AssemblyAI + Gemini**

✅ **AssemblyAI**: Excellent for multi-language (Hindi+English+others)  
✅ **3 hours FREE per month** - perfect for testing  
✅ **Auto language detection** - handles mixed languages  
✅ **High accuracy** for Indian accents and mixed languages  
✅ **Speaker identification** - knows who said what  

✅ **Gemini**: FREE image analysis and MOM generation  
✅ **Gemini Vision** - understands images and PDFs  
✅ **Custom MOM format** - I'll match your exact format  
✅ **Context understanding** - connects images to discussion  

### **Get AssemblyAI API Key:**
1. Go to https://www.assemblyai.com/
2. Sign up with email
3. Verify your email
4. Go to dashboard
5. Copy your API key
6. Free tier: 3 hours/month, then $0.37/hour

### **Get Gemini API Key:**
1. Go to https://ai.google.dev/
2. Click "Get API Key"
3. Create new project or use existing
4. Generate API key
5. Free tier with rate limits

---

## 🎯 **What I'll Implement for You:**

### **1. Multi-Language Transcription**
- AssemblyAI with automatic language detection
- Handles Hindi, English, and mixed conversations
- Speaker identification (who said what)
- High accuracy for Indian accents

### **2. Image/PDF Analysis**
- Upload images and PDFs with your audio
- Gemini Vision analyzes visual content
- Extracts text from images
- Understands context and relevance

### **3. Your Exact MOM Format**
- Minutes of Meeting with your table structure
- Professional formatting
- Include image analysis in relevant sections
- Downloadable PDF with attachments

### **4. Enhanced Upload Process**
- Upload audio/video + multiple attachments
- Drag & drop interface
- Progress tracking
- Attachment previews

Would you like me to implement this complete solution right now? Just say **"Yes, implement AssemblyAI + Gemini"** and I'll:

1. ✅ Create the enhanced AI service
2. ✅ Update upload forms to handle attachments
3. ✅ Generate MOM in your exact format
4. ✅ Add image analysis integration
5. ✅ Update the frontend for attachments
6. ✅ Show you exactly how to get the API keys

This will give you a professional, multi-language meeting solution that handles everything you need! 🚀
