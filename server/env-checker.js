const fs = require('fs');
const path = require('path');

console.log('🔍 .env File Checker\n');

// Check server .env
const serverEnvPath = path.join(__dirname, '.env');
const clientEnvPath = path.join(__dirname, '..', 'client', '.env');

console.log('📁 Server .env file:');
if (fs.existsSync(serverEnvPath)) {
  console.log('✅ EXISTS');
  const stats = fs.statSync(serverEnvPath);
  console.log(`   Size: ${stats.size} bytes`);
  console.log(`   Modified: ${stats.mtime}`);
  
  // Read and check content
  const content = fs.readFileSync(serverEnvPath, 'utf8');
  const lines = content.split('\n').filter(line => line.trim() && !line.startsWith('#'));
  console.log(`   Variables: ${lines.length}`);
  
  // Check for key variables
  const hasOpenAI = content.includes('OPENAI_API_KEY');
  const hasAssemblyAI = content.includes('ASSEMBLYAI_API_KEY');
  const hasMongoDB = content.includes('MONGODB_URI');
  const hasJWT = content.includes('JWT_SECRET');
  
  console.log('   Key variables:');
  console.log(`     OpenAI: ${hasOpenAI ? '✅' : '❌'}`);
  console.log(`     AssemblyAI: ${hasAssemblyAI ? '✅' : '❌'}`);
  console.log(`     MongoDB: ${hasMongoDB ? '✅' : '❌'}`);
  console.log(`     JWT Secret: ${hasJWT ? '✅' : '❌'}`);
  
} else {
  console.log('❌ NOT FOUND');
}

console.log('\n📁 Client .env file:');
if (fs.existsSync(clientEnvPath)) {
  console.log('✅ EXISTS');
  const stats = fs.statSync(clientEnvPath);
  console.log(`   Size: ${stats.size} bytes`);
  console.log(`   Modified: ${stats.mtime}`);
  
  // Read and check content
  const content = fs.readFileSync(clientEnvPath, 'utf8');
  const lines = content.split('\n').filter(line => line.trim() && !line.startsWith('#'));
  console.log(`   Variables: ${lines.length}`);
  
  // Check for key variables
  const hasApiUrl = content.includes('REACT_APP_API_URL');
  const hasServerUrl = content.includes('REACT_APP_SERVER_URL');
  
  console.log('   Key variables:');
  console.log(`     API URL: ${hasApiUrl ? '✅' : '❌'}`);
  console.log(`     Server URL: ${hasServerUrl ? '✅' : '❌'}`);
  
} else {
  console.log('❌ NOT FOUND');
}

console.log('\n🔧 .gitignore Status:');
const gitignorePath = path.join(__dirname, '.gitignore');
if (fs.existsSync(gitignorePath)) {
  const gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');
  const ignoresEnv = gitignoreContent.includes('.env');
  console.log(`   .env files ignored: ${ignoresEnv ? '✅ Yes (Good for security)' : '❌ No'}`);
}

console.log('\n💡 Common Issues:');
console.log('1. If .env files are missing:');
console.log('   - Run: node create-env.js');

console.log('2. If variables are missing:');
console.log('   - Edit .env files manually');
console.log('   - Add required API keys');

console.log('3. If server can\'t read .env:');
console.log('   - Check for extra spaces or quotes');
console.log('   - Ensure no BOM characters');
console.log('   - Restart server after changes');

console.log('\n🚀 To test configuration:');
console.log('1. Start server: npm start');
console.log('2. Test AI: node test-upload-flow.js');
console.log('3. Check logs for any errors');

console.log('\n📝 Quick Fix Commands:');
console.log('node create-env.js          # Create .env file');
console.log('node test-upload-flow.js    # Test AI processing');
console.log('npm start                   # Start server'); 