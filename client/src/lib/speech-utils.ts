export const checkSpeechRecognitionSupport = (): boolean => {
  return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
};

export const checkSpeechSynthesisSupport = (): boolean => {
  return 'speechSynthesis' in window;
};

export const getSpeechRecognition = () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  return SpeechRecognition ? new SpeechRecognition() : null;
};

export const getAvailableVoices = (): SpeechSynthesisVoice[] => {
  return speechSynthesis.getVoices();
};

export const findVoiceByLanguage = (language: string, gender?: 'male' | 'female'): SpeechSynthesisVoice | null => {
  const voices = getAvailableVoices();
  
  // First try to find exact match with gender preference
  if (gender) {
    const voiceWithGender = voices.find(voice => 
      voice.lang.startsWith(language) && 
      voice.name.toLowerCase().includes(gender)
    );
    if (voiceWithGender) return voiceWithGender;
  }
  
  // Then try to find any voice for the language
  const voice = voices.find(voice => voice.lang.startsWith(language));
  return voice || null;
};

export const detectWakeWord = (transcript: string): boolean => {
  const wakeWords = ['hey jarvis', 'jarvis', 'hey j.a.r.v.i.s', 'ok jarvis'];
  const lowerTranscript = transcript.toLowerCase();
  return wakeWords.some(word => lowerTranscript.includes(word));
};

export const cleanTranscript = (transcript: string): string => {
  // Remove wake words and clean up the command
  const wakeWords = ['hey jarvis', 'jarvis', 'hey j.a.r.v.i.s', 'ok jarvis'];
  let cleaned = transcript.toLowerCase();
  
  wakeWords.forEach(word => {
    cleaned = cleaned.replace(word, '').trim();
  });
  
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
};
