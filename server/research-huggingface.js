require('dotenv').config();
const axios = require('axios');

console.log('🔍 Researching Hugging Face API Models\n');

const apiKey = process.env.HUGGINGFACE_API_KEY;
const baseURL = 'https://api-inference.huggingface.co/models';

if (!apiKey) {
  console.log('❌ HUGGINGFACE_API_KEY not found');
  process.exit(1);
}

// List of popular text generation models to test
const modelsToTest = [
  'gpt2',
  'distilgpt2',
  'microsoft/DialoGPT-medium',
  'microsoft/DialoGPT-small',
  'EleutherAI/gpt-neo-125M',
  'microsoft/DialoGPT-large',
  'gpt2-medium',
  'gpt2-large'
];

async function testModel(modelName) {
  try {
    console.log(`🧪 Testing model: ${modelName}`);
    
    const response = await axios.post(`${baseURL}/${modelName}`, {
      inputs: 'Hello, this is a test.',
      parameters: {
        max_length: 50,
        temperature: 0.7,
        do_sample: true
      }
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
    
    console.log(`✅ ${modelName} - SUCCESS`);
    console.log(`   Response: ${response.data[0]?.generated_text?.substring(0, 100)}...`);
    return { model: modelName, status: 'success', response: response.data };
    
  } catch (error) {
    const status = error.response?.status;
    const message = error.response?.data?.error || error.message;
    console.log(`❌ ${modelName} - FAILED (${status}): ${message}`);
    return { model: modelName, status: 'failed', error: message };
  }
}

async function researchModels() {
  console.log('📋 Testing multiple Hugging Face models...\n');
  
  const results = [];
  
  for (const model of modelsToTest) {
    const result = await testModel(model);
    results.push(result);
    console.log(''); // Empty line for readability
  }
  
  // Summary
  console.log('📊 Research Results:\n');
  
  const workingModels = results.filter(r => r.status === 'success');
  const failedModels = results.filter(r => r.status === 'failed');
  
  console.log(`✅ Working Models (${workingModels.length}):`);
  workingModels.forEach(r => console.log(`   • ${r.model}`));
  
  console.log(`\n❌ Failed Models (${failedModels.length}):`);
  failedModels.forEach(r => console.log(`   • ${r.model}: ${r.error}`));
  
  if (workingModels.length > 0) {
    console.log('\n🎯 Recommended Model:');
    console.log(`   ${workingModels[0].model}`);
    
    console.log('\n🔧 To fix your system:');
    console.log(`   Update huggingfaceService.js to use: ${workingModels[0].model}`);
  } else {
    console.log('\n⚠️  No working models found.');
    console.log('   This might indicate:');
    console.log('   • API key permissions issue');
    console.log('   • Network connectivity problem');
    console.log('   • Hugging Face service outage');
  }
  
  return results;
}

// Also test the API key with a simple endpoint
async function testAPIKey() {
  console.log('🔑 Testing API Key Permissions...\n');
  
  try {
    // Test with a simple model that should work
    const response = await axios.get('https://api-inference.huggingface.co/models/gpt2', {
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });
    
    console.log('✅ API Key is valid and has proper permissions');
    console.log(`   Model info: ${response.data?.modelId || 'Unknown'}`);
    
  } catch (error) {
    console.log('❌ API Key test failed:');
    console.log(`   Status: ${error.response?.status}`);
    console.log(`   Error: ${error.response?.data?.error || error.message}`);
    
    if (error.response?.status === 401) {
      console.log('   🔧 Issue: Invalid API key');
    } else if (error.response?.status === 403) {
      console.log('   🔧 Issue: Insufficient permissions');
    } else if (error.response?.status === 404) {
      console.log('   🔧 Issue: Model not found');
    }
  }
}

async function main() {
  await testAPIKey();
  console.log('\n' + '='.repeat(50) + '\n');
  await researchModels();
}

main().catch(console.error); 