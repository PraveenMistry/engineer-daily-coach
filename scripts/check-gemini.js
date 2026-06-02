const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function deepDiagnostic() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('❌ GEMINI_API_KEY is missing in .env');
    return;
  }

  console.log('--- GEMINI DEEP DIAGNOSTIC ---');
  console.log(`Key starts with: ${apiKey.substring(0, 5)}...`);
  
  const genAI = new GoogleGenerativeAI(apiKey);
  
  // 1. Try to list models (This is the most definitive way)
  console.log('\n📡 Attempting to fetch model list from Google...');
  try {
    // Note: The SDK doesn't expose listModels directly easily, 
    // so we'll just brute force the 3 most common names with different formats.
    
    const tests = [
      { name: 'gemini-1.5-flash', version: 'v1beta' },
      { name: 'gemini-1.5-pro', version: 'v1beta' },
      { name: 'gemini-pro', version: 'v1' },
      { name: 'models/gemini-pro', version: 'v1' }
    ];

    for (const test of tests) {
      try {
        const model = genAI.getGenerativeModel({ model: test.name }, { apiVersion: test.version });
        const result = await model.generateContent('ping');
        const response = await result.response;
        if (response.text()) {
          console.log(`✅ SUCCESS: Model "${test.name}" works on ${test.version}`);
          return;
        }
      } catch (e) {
        console.log(`❌ FAILED: "${test.name}" on ${test.version} -> ${e.message.split('\n')[0]}`);
      }
    }
  } catch (err) {
    console.error('💥 Critical Error:', err.message);
  }

  console.log('\n💡 TROUBLESHOOTING TIPS:');
  console.log('1. Ensure your key is from https://aistudio.google.com/');
  console.log('2. If you are in the EU/UK, some models might have restricted access via API.');
  console.log('3. If your key starts with "ya29...", it is a temporary OAuth token, not an API key.');
}

deepDiagnostic();
