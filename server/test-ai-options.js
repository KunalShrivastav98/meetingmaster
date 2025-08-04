require('dotenv').config();
const { checkServiceAvailability, getBestAvailableService, SERVICE_INFO } = require('./utils/aiServiceConfig');
const LocalAIService = require('./utils/localAIService');

async function testAIOptions() {
  console.log('🤖 AI Service Options for MeetingMaster\n');
  
  // Check available services
  const availableServices = checkServiceAvailability();
  const bestService = getBestAvailableService();
  
  console.log('📋 Available Services:');
  availableServices.forEach(service => {
    const info = SERVICE_INFO[service];
    console.log(`✅ ${info.name} - ${info.cost}`);
  });
  
  console.log(`\n🎯 Recommended Service: ${SERVICE_INFO[bestService].name}`);
  console.log(`💰 Cost: ${SERVICE_INFO[bestService].cost}`);
  console.log(`⭐ Quality: ${SERVICE_INFO[bestService].quality}`);
  console.log(`🔧 Setup: ${SERVICE_INFO[bestService].setup}`);
  
  console.log('\n📝 Features:');
  SERVICE_INFO[bestService].features.forEach(feature => {
    console.log(`   • ${feature}`);
  });
  
  console.log('\n🔑 API Keys Status:');
  console.log(`   Gemini: ${process.env.GEMINI_API_KEY ? '✅ SET' : '❌ NOT SET'}`);
  console.log(`   OpenAI: ${process.env.OPENAI_API_KEY ? '✅ SET' : '❌ NOT SET'}`);
  console.log(`   Hugging Face: ${process.env.HUGGINGFACE_API_KEY ? '✅ SET' : '❌ NOT SET'}`);
  console.log(`   Local: ✅ ALWAYS AVAILABLE`);
  
  console.log('\n💡 Recommendations:');
  
  if (process.env.OPENAI_API_KEY) {
    console.log('   🥇 OpenAI GPT-3.5: Best free option with good limits');
  } else {
    console.log('   🥇 Get OpenAI API key: https://platform.openai.com/api-keys');
  }
  
  if (process.env.HUGGINGFACE_API_KEY) {
    console.log('   🥈 Hugging Face: Good alternative with open source models');
  } else {
    console.log('   🥈 Get Hugging Face API key: https://huggingface.co/settings/tokens');
  }
  
  console.log('   🥉 Local AI: Always works, no API needed');
  
  console.log('\n🚀 Quick Setup Instructions:');
  console.log('   1. Get an OpenAI API key (recommended)');
  console.log('   2. Add to your .env file: OPENAI_API_KEY=your_key_here');
  console.log('   3. Restart the server');
  console.log('   4. Test with: node test-upload-flow.js');
  
  // Test local service
  console.log('\n🧪 Testing Local AI Service...');
  try {
    const localAI = new LocalAIService();
    const testData = {
      text: 'This is a test meeting about project planning and timeline discussion.',
      speakers: [{ speaker: 'John Doe' }, { speaker: 'Jane Smith' }],
      language: 'en',
      confidence: 0.95
    };
    
    const testMetadata = {
      projectName: 'Test Project',
      date: new Date().toISOString().split('T')[0],
      duration: 30
    };
    
    const momContent = await localAI.generateMOM(testData, testMetadata);
    console.log('✅ Local AI test successful!');
    console.log('MOM preview:', momContent.substring(0, 200) + '...');
    
  } catch (error) {
    console.log('❌ Local AI test failed:', error.message);
  }
}

testAIOptions().catch(console.error); 