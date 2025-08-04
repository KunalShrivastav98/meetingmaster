require('dotenv').config();
const fs = require('fs');
const path = require('path');

console.log('🤖 OpenAI API Setup for MeetingMaster\n');

// Check if OpenAI API key is already set
if (process.env.OPENAI_API_KEY) {
  console.log('✅ OPENAI_API_KEY is already set in your .env file');
  console.log('Key preview:', process.env.OPENAI_API_KEY.substring(0, 10) + '...');
} else {
  console.log('❌ OPENAI_API_KEY is not set');
  console.log('\n📋 Setup Instructions:');
  console.log('1. Go to https://platform.openai.com/api-keys');
  console.log('2. Sign up or log in to your OpenAI account');
  console.log('3. Click "Create new secret key"');
  console.log('4. Copy the API key (starts with "sk-")');
  console.log('5. Add it to your .env file:');
  console.log('   OPENAI_API_KEY=sk-your-key-here');
  console.log('\n💡 Free Tier Limits:');
  console.log('   • 3 requests per minute');
  console.log('   • 200 requests per day');
  console.log('   • Perfect for testing and small projects');
}

console.log('\n🔧 Current .env file location:', path.resolve('.env'));

// Check if .env file exists
if (fs.existsSync('.env')) {
  console.log('✅ .env file found');
  
  // Read .env content (without showing sensitive data)
  const envContent = fs.readFileSync('.env', 'utf8');
  const hasOpenAI = envContent.includes('OPENAI_API_KEY');
  
  if (hasOpenAI) {
    console.log('✅ OPENAI_API_KEY found in .env file');
  } else {
    console.log('❌ OPENAI_API_KEY not found in .env file');
    console.log('\n📝 Add this line to your .env file:');
    console.log('OPENAI_API_KEY=sk-your-actual-key-here');
  }
} else {
  console.log('❌ .env file not found');
  console.log('Create a .env file in the server directory with:');
  console.log('OPENAI_API_KEY=sk-your-key-here');
  console.log('GEMINI_API_KEY=your-gemini-key');
  console.log('ASSEMBLYAI_API_KEY=your-assemblyai-key');
  console.log('MONGODB_URI=your-mongodb-uri');
  console.log('JWT_SECRET=your-jwt-secret');
}

console.log('\n🧪 To test OpenAI after setup:');
console.log('1. Add your API key to .env file');
console.log('2. Restart the server: npm start');
console.log('3. Test with: node test-upload-flow.js');
console.log('4. Or upload a file through the web interface');

console.log('\n🎯 Benefits of OpenAI:');
console.log('   • Higher quality MOM generation');
console.log('   • Better action item extraction');
console.log('   • More professional formatting');
console.log('   • Reliable fallback to local AI');

console.log('\n🚀 Ready to proceed?');
console.log('After adding your OpenAI API key, run:');
console.log('node test-upload-flow.js'); 