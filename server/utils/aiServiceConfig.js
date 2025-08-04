// AI Service Configuration
// Choose which AI service to use for MOM generation

const AI_SERVICE_CONFIG = {
  // Available services: 'gemini', 'openai', 'huggingface', 'local'
  PRIMARY_SERVICE: process.env.AI_SERVICE || 'local',
  
  // Fallback service if primary fails
  FALLBACK_SERVICE: 'local',
  
  // Service priorities (in order of preference)
  SERVICE_PRIORITY: ['huggingface', 'openai', 'gemini', 'local']
};

// Service availability check
const checkServiceAvailability = () => {
  const availableServices = [];
  
  if (process.env.GEMINI_API_KEY) {
    availableServices.push('gemini');
  }
  
  if (process.env.OPENAI_API_KEY) {
    availableServices.push('openai');
  }
  
  if (process.env.HUGGINGFACE_API_KEY) {
    availableServices.push('huggingface');
  }
  
  // Local service is always available
  availableServices.push('local');
  
  return availableServices;
};

// Get the best available service
const getBestAvailableService = () => {
  const availableServices = checkServiceAvailability();
  
  for (const service of AI_SERVICE_CONFIG.SERVICE_PRIORITY) {
    if (availableServices.includes(service)) {
      return service;
    }
  }
  
  return 'local'; // Always fallback to local
};

// Service information
const SERVICE_INFO = {
  gemini: {
    name: 'Google Gemini',
    cost: 'Free tier (limited)',
    quality: 'Excellent',
    setup: 'Requires API key',
    features: ['High quality MOM generation', 'Action item extraction', 'Multi-language support']
  },
  openai: {
    name: 'OpenAI GPT-3.5',
    cost: 'Free tier (3 req/min, 200 req/day)',
    quality: 'Excellent',
    setup: 'Requires API key',
    features: ['High quality MOM generation', 'Action item extraction', 'Professional formatting']
  },
  huggingface: {
    name: 'Hugging Face',
    cost: 'Free tier',
    quality: 'Good',
    setup: 'Requires API key',
    features: ['Open source models', 'Customizable', 'No rate limits on some models']
  },
  local: {
    name: 'Local AI Processing',
    cost: 'Completely free',
    quality: 'Basic but functional',
    setup: 'No setup required',
    features: ['No API calls', 'No rate limits', 'Always available', 'Privacy focused']
  }
};

module.exports = {
  AI_SERVICE_CONFIG,
  checkServiceAvailability,
  getBestAvailableService,
  SERVICE_INFO
}; 