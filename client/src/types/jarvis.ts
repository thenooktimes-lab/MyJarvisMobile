export interface Conversation {
  id: string;
  timestamp: Date;
  type: 'user' | 'jarvis';
  content: string;
  language?: string;
}

export interface WeatherData {
  temperature: number;
  description: string;
  location: string;
  humidity: number;
  windSpeed: number;
  icon: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: Date;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface SmartDevice {
  id: string;
  name: string;
  type: 'light' | 'ac' | 'speaker' | 'tv' | 'thermostat';
  status: 'on' | 'off';
  icon: string;
  value?: number; // For dimmable lights, temperature, etc.
}

export interface SystemSettings {
  wakeWordEnabled: boolean;
  ttsEnabled: boolean;
  offlineMode: boolean;
  language: 'en' | 'hi' | 'hinglish';
  voiceType: 'male' | 'female';
}

export interface VoiceCommand {
  command: string;
  confidence: number;
  timestamp: Date;
  processed: boolean;
}

export type JarvisResponse = {
  text: string;
  action?: 'weather' | 'reminder' | 'device_control' | 'calculation' | 'general';
  data?: any;
};
