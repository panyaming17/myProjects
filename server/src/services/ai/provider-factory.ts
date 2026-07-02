import { IAIService } from './ai-service.interface';
import { MockAIService } from './mock-service';
import { DashScopeService } from './dashscope-service';
import { config } from '../../config';

let aiService: IAIService | null = null;

export function getAIService(): IAIService {
  if (aiService) {
    return aiService;
  }

  switch (config.ai.provider) {
    case 'mock':
      console.log('[AI] Using Mock AI Service (Mock)');
      aiService = new MockAIService();
      break;
    case 'dashscope':
      console.log('[AI] Using 阿里云百炼 DashScope (通义千问 + CosyVoice + Paraformer)');
      aiService = new DashScopeService();
      break;
    case 'openai':
      console.log('[AI] Using OpenAI Service');
      const { OpenAIService } = require('./openai-service');
      aiService = new OpenAIService();
      break;
    case 'azure':
      console.log('[AI] Using Azure AI Service');
      const { AzureAIService } = require('./azure-service');
      aiService = new AzureAIService();
      break;
    default:
      console.warn(`[AI] Unknown provider "${config.ai.provider}", falling back to Mock`);
      aiService = new MockAIService();
  }

  return aiService!;
}
