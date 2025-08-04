require('dotenv').config();
const axios = require('axios');

console.log('🔧 Fixing Hugging Face API Integration\n');

const apiKey = process.env.HUGGINGFACE_API_KEY;

if (!apiKey) {
  console.log('❌ HUGGINGFACE_API_KEY not found');
  process.exit(1);
}

console.log('✅ API Key found:', apiKey.substring(0, 10) + '...');

// Test different API approaches
async function testApproach1() {
  console.log('\n🧪 Approach 1: Direct model inference...');
  try {
    const response = await axios.post('https://api-inference.huggingface.co/models/gpt2', {
      inputs: 'Hello world',
      options: {
        wait_for_model: true
      }
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });
    
    console.log('✅ Success!');
    console.log('Response:', response.data);
    return true;
  } catch (error) {
    console.log('❌ Failed:', error.response?.status, error.response?.data?.error || error.message);
    return false;
  }
}

async function testApproach2() {
  console.log('\n🧪 Approach 2: Using inference API with different format...');
  try {
    const response = await axios.post('https://api-inference.huggingface.co/models/gpt2', {
      inputs: 'Hello world'
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Success!');
    console.log('Response:', response.data);
    return true;
  } catch (error) {
    console.log('❌ Failed:', error.response?.status, error.response?.data?.error || error.message);
    return false;
  }
}

async function testApproach3() {
  console.log('\n🧪 Approach 3: Using a different model...');
  try {
    const response = await axios.post('https://api-inference.huggingface.co/models/microsoft/DialoGPT-small', {
      inputs: 'Hello, how are you?'
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });
    
    console.log('✅ Success!');
    console.log('Response:', response.data);
    return true;
  } catch (error) {
    console.log('❌ Failed:', error.response?.status, error.response?.data?.error || error.message);
    return false;
  }
}

async function testApproach4() {
  console.log('\n🧪 Approach 4: Using the correct API format...');
  try {
    const response = await axios.post('https://api-inference.huggingface.co/models/gpt2', {
      inputs: 'Hello world',
      parameters: {
        max_new_tokens: 50,
        temperature: 0.7,
        do_sample: true
      }
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });
    
    console.log('✅ Success!');
    console.log('Response:', response.data);
    return true;
  } catch (error) {
    console.log('❌ Failed:', error.response?.status, error.response?.data?.error || error.message);
    return false;
  }
}

async function testApproach5() {
  console.log('\n🧪 Approach 5: Using a simpler model...');
  try {
    const response = await axios.post('https://api-inference.huggingface.co/models/distilgpt2', {
      inputs: 'Hello'
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });
    
    console.log('✅ Success!');
    console.log('Response:', response.data);
    return true;
  } catch (error) {
    console.log('❌ Failed:', error.response?.status, error.response?.data?.error || error.message);
    return false;
  }
}

async function main() {
  console.log('🔍 Testing different Hugging Face API approaches...\n');
  
  const approaches = [
    testApproach1,
    testApproach2,
    testApproach3,
    testApproach4,
    testApproach5
  ];
  
  let workingApproach = null;
  
  for (let i = 0; i < approaches.length; i++) {
    const success = await approaches[i]();
    if (success) {
      workingApproach = i + 1;
      break;
    }
  }
  
  console.log('\n📊 Results:');
  if (workingApproach) {
    console.log(`✅ Approach ${workingApproach} works!`);
    console.log('\n🔧 Next steps:');
    console.log('1. Update huggingfaceService.js with the working approach');
    console.log('2. Test the complete system');
  } else {
    console.log('❌ No approaches worked');
    console.log('\n🔧 Possible issues:');
    console.log('• API key permissions (check token type)');
    console.log('• Network connectivity');
    console.log('• Hugging Face service status');
    console.log('• Token scope (needs "inference" permission)');
  }
}

main().catch(console.error); 