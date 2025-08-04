const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('🔧 Setting up MeetingMaster Environment Configuration\n');

// Generate a random JWT secret
const generateJWTSecret = () => {
  return crypto.randomBytes(64).toString('hex');
};

// Create .env content
const createEnvContent = (openaiKey = '') => {
  return `# 🌟 MeetingMaster Environment Configuration
# ======================================

# 🔑 AI Services Configuration
# ======================================

# OpenAI API Key (Primary AI Service - Best Quality)
# Get from: https://platform.openai.com/api-keys
OPENAI_API_KEY=${openaiKey || 'sk-your-openai-api-key-here'}

# Google Gemini API Key (Secondary AI Service)
# Get from: https://makersuite.google.com/app/apikey
GEMINI_API_KEY=AIzaSyAAd_...your-gemini-key-here

# AssemblyAI API Key (Audio Transcription)
# Get from: https://www.assemblyai.com/
ASSEMBLYAI_API_KEY=your-assemblyai-api-key-here

# Hugging Face API Key (Alternative AI Service)
# Get from: https://huggingface.co/settings/tokens
HUGGINGFACE_API_KEY=your-huggingface-api-key-here

# 🤖 AI Service Priority (Optional)
# Order: openai -> gemini -> huggingface -> local
AI_SERVICE=openai

# 🗄️ Database Configuration
# ======================================

# MongoDB Connection String
# Format: mongodb://username:password@host:port/database
# For local MongoDB: mongodb://localhost:27017/meetingmaster
MONGODB_URI=mongodb://localhost:27017/meetingmaster

# 🔐 Authentication Configuration
# ======================================

# JWT Secret Key (Generated automatically)
JWT_SECRET=${generateJWTSecret()}

# JWT Expiration Time (in seconds)
JWT_EXPIRES_IN=86400

# 🌐 Server Configuration
# ======================================

# Server Port
PORT=5000

# Environment (development/production)
NODE_ENV=development

# Client URL (for CORS)
CLIENT_URL=http://localhost:3000

# 📁 File Upload Configuration
# ======================================

# Maximum file size (in bytes) - 100MB
MAX_FILE_SIZE=104857600

# Allowed file types
ALLOWED_FILE_TYPES=audio/mpeg,audio/wav,audio/mp4,video/mp4,video/avi,video/mov

# Upload directory
UPLOAD_DIR=uploads

# 🔒 Security Configuration
# ======================================

# Rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Password salt rounds for bcrypt
BCRYPT_SALT_ROUNDS=12

# 📊 Logging Configuration
# ======================================

# Log level (error, warn, info, debug)
LOG_LEVEL=info

# Enable detailed logging
DEBUG=false

# 🚀 Performance Configuration
# ======================================

# Request timeout (in milliseconds)
REQUEST_TIMEOUT=30000

# File processing timeout (in milliseconds)
FILE_PROCESSING_TIMEOUT=300000

# ======================================
# 🎯 Configuration Complete!
# ======================================
# Next steps:
# 1. Add your OpenAI API key (required for best MOM quality)
# 2. Add your AssemblyAI API key (required for transcription)
# 3. Set up MongoDB (local or cloud)
# 4. Start the server: npm start
# ======================================`;
};

// Check if .env already exists
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  console.log('⚠️  .env file already exists!');
  console.log('Current .env location:', envPath);
  
  const currentContent = fs.readFileSync(envPath, 'utf8');
  const hasOpenAI = currentContent.includes('OPENAI_API_KEY');
  
  if (hasOpenAI) {
    console.log('✅ OPENAI_API_KEY found in existing .env file');
  } else {
    console.log('❌ OPENAI_API_KEY not found in existing .env file');
    console.log('\n📝 To add OpenAI API key, edit the .env file and add:');
    console.log('OPENAI_API_KEY=sk-your-actual-key-here');
  }
  
  console.log('\n🔧 To update your .env file:');
  console.log('1. Edit the existing .env file');
  console.log('2. Add your API keys');
  console.log('3. Save and restart the server');
  
} else {
  // Create new .env file
  console.log('📝 Creating new .env file...');
  
  const envContent = createEnvContent();
  fs.writeFileSync(envPath, envContent);
  
  console.log('✅ .env file created successfully!');
  console.log('Location:', envPath);
  
  console.log('\n🎯 Next Steps:');
  console.log('1. Get OpenAI API key: https://platform.openai.com/api-keys');
  console.log('2. Get AssemblyAI API key: https://www.assemblyai.com/');
  console.log('3. Edit .env file and replace the placeholder keys');
  console.log('4. Start the server: npm start');
  console.log('5. Test with: node test-upload-flow.js');
}

console.log('\n🤖 AI Service Priority (when configured):');
console.log('   1. OpenAI (Best quality MOM generation)');
console.log('   2. Gemini (Good quality, rate limited)');
console.log('   3. Local AI (Always works, basic quality)');

console.log('\n💡 Benefits of OpenAI:');
console.log('   • Higher quality MOM generation');
console.log('   • Better action item extraction');
console.log('   • More professional formatting');
console.log('   • 200 free requests per day');

console.log('\n🚀 Ready to test?');
console.log('After adding your OpenAI API key, run:');
console.log('node test-upload-flow.js'); 