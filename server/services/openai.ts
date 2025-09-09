import OpenAI from "openai";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface JarvisRequest {
  message: string;
  language: string;
  history: Array<{role: 'user' | 'assistant', content: string}>;
}

export interface JarvisResponse {
  text: string;
  action?: 'weather' | 'reminder' | 'device_control' | 'calculation' | 'general';
  data?: any;
}

export async function processJarvisRequest(request: JarvisRequest): Promise<JarvisResponse> {
  try {
    const { message, language, history } = request;
    
    // Create system prompt based on language
    const systemPrompts = {
      en: `You are JARVIS, Tony Stark's AI assistant. Respond in a sophisticated, helpful manner like the character from Iron Man movies. 
           Analyze the user's request and determine if it requires specific actions:
           - weather: if asking about weather conditions
           - reminder: if setting tasks or reminders  
           - device_control: if controlling smart home devices
           - calculation: if doing math or calculations
           - general: for general conversation
           
           Respond with JSON in this format: { "text": "your response", "action": "action_type", "data": optional_data }`,
      hi: `आप JARVIS हैं, टोनी स्टार्क के AI सहायक। Iron Man फिल्मों के किरदार की तरह परिष्कृत, सहायक तरीके से जवाब दें।`,
      hinglish: `You are JARVIS, Tony Stark ka AI assistant. Iron Man movies ke character ki tarah sophisticated aur helpful manner mein respond kariye.`
    };

    const systemPrompt = systemPrompts[language as keyof typeof systemPrompts] || systemPrompts.en;
    
    // Build conversation context
    const messages: any[] = [
      { role: "system", content: systemPrompt }
    ];
    
    // Add recent history
    history.slice(-5).forEach(msg => {
      messages.push({ role: msg.role, content: msg.content });
    });
    
    // Add current message
    messages.push({ role: "user", content: message });

    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages,
      response_format: { type: "json_object" },
      max_tokens: 500,
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content || '{"text": "I apologize, but I encountered an error processing your request.", "action": "general"}');
    
    return {
      text: result.text,
      action: result.action || 'general',
      data: result.data
    };
    
  } catch (error) {
    console.error('OpenAI API error:', error);
    return {
      text: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment.",
      action: 'general'
    };
  }
}
