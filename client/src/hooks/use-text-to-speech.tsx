import { useState, useCallback, useRef } from 'react';
import { checkSpeechSynthesisSupport, findVoiceByLanguage } from '@/lib/speech-utils';

interface UseTextToSpeechProps {
  language?: string;
  gender?: 'male' | 'female';
  rate?: number;
  pitch?: number;
  volume?: number;
}

export const useTextToSpeech = ({
  language = 'en-US',
  gender = 'female',
  rate = 1,
  pitch = 1,
  volume = 1
}: UseTextToSpeechProps = {}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(checkSpeechSynthesisSupport());
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback((text: string) => {
    if (!isSupported || !text) return;

    // Cancel any ongoing speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;

    // Find appropriate voice
    const voice = findVoiceByLanguage(language, gender);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
    };

    speechSynthesis.speak(utterance);
  }, [isSupported, language, gender, rate, pitch, volume]);

  const stop = useCallback(() => {
    speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const pause = useCallback(() => {
    speechSynthesis.pause();
  }, []);

  const resume = useCallback(() => {
    speechSynthesis.resume();
  }, []);

  return {
    speak,
    stop,
    pause,
    resume,
    isSpeaking,
    isSupported
  };
};
