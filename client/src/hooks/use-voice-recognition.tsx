import { useState, useEffect, useCallback, useRef } from 'react';
import { checkSpeechRecognitionSupport, getSpeechRecognition, detectWakeWord, cleanTranscript } from '@/lib/speech-utils';
import { VoiceCommand } from '@/types/jarvis';

interface UseVoiceRecognitionProps {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
  onResult?: (command: VoiceCommand) => void;
  onError?: (error: string) => void;
}

export const useVoiceRecognition = ({
  language = 'en-US',
  continuous = true,
  interimResults = true,
  onResult,
  onError
}: UseVoiceRecognitionProps = {}) => {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [confidence, setConfidence] = useState(0);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const supported = checkSpeechRecognitionSupport();
    setIsSupported(supported);

    if (supported) {
      const recognition = getSpeechRecognition();
      if (recognition) {
        recognitionRef.current = recognition;
        recognition.continuous = continuous;
        recognition.interimResults = interimResults;
        recognition.lang = language;

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognition.onresult = (event) => {
          const lastResult = event.results[event.results.length - 1];
          const transcript = lastResult[0].transcript;
          const confidence = lastResult[0].confidence;

          setTranscript(transcript);
          setConfidence(confidence);

          if (lastResult.isFinal) {
            const command: VoiceCommand = {
              command: cleanTranscript(transcript),
              confidence,
              timestamp: new Date(),
              processed: false
            };

            // Check for wake word
            if (detectWakeWord(transcript)) {
              onResult?.(command);
            }
          }
        };

        recognition.onerror = (event) => {
          const errorMessage = `Speech recognition error: ${event.error}`;
          onError?.(errorMessage);
          setIsListening(false);
        };
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [language, continuous, interimResults, onResult, onError]);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        onError?.(`Failed to start recognition: ${error}`);
      }
    }
  }, [isListening, onError]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  }, [isListening]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  return {
    isListening,
    isSupported,
    transcript,
    confidence,
    startListening,
    stopListening,
    toggleListening
  };
};
