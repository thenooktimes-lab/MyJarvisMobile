import { JarvisHeader } from "@/components/jarvis-header";
import { StatusBar } from "@/components/status-bar";
import { VoiceInterface } from "@/components/voice-interface";
import { ConversationDisplay } from "@/components/conversation-display";
import { QuickActions } from "@/components/quick-actions";
import { WeatherWidget } from "@/components/weather-widget";
import { SmartHomeControls } from "@/components/smart-home-controls";
import { TaskManager } from "@/components/task-manager";
import { LanguageSelector } from "@/components/language-selector";
import { SystemSettings } from "@/components/system-settings";
import { BottomNavigation } from "@/components/bottom-navigation";
import { Button } from "@/components/ui/button";
import { Mic } from "lucide-react";
import { useState } from "react";
import { useVoiceRecognition } from "@/hooks/use-voice-recognition";
import { useTextToSpeech } from "@/hooks/use-text-to-speech";
import { useJarvisAI } from "@/hooks/use-jarvis-ai";
import { VoiceCommand } from "@/types/jarvis";

export default function Home() {
  const [currentPage, setCurrentPage] = useState('home');
  const [language, setLanguage] = useState<'en' | 'hi' | 'hinglish'>('en');
  
  const { speak } = useTextToSpeech({ 
    language: language === 'hi' ? 'hi-IN' : 'en-US',
    gender: 'female'
  });
  
  const { sendMessage, response, isProcessing } = useJarvisAI({ language });

  const handleVoiceCommand = (command: VoiceCommand) => {
    console.log('Voice command received:', command);
    sendMessage(command.command);
  };

  const { isListening, toggleListening } = useVoiceRecognition({
    language: language === 'hi' ? 'hi-IN' : 'en-US',
    onResult: handleVoiceCommand,
    onError: (error) => console.error('Voice recognition error:', error)
  });

  // Speak AI responses
  if (response && !isProcessing) {
    speak(response.text);
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden pb-20">
      <JarvisHeader />
      <StatusBar />
      
      {currentPage === 'home' && (
        <>
          <VoiceInterface 
            isListening={isListening}
            onToggleVoice={toggleListening}
          />
          <ConversationDisplay />
          <QuickActions />
          <WeatherWidget />
          <SmartHomeControls />
          <TaskManager />
          <LanguageSelector 
            currentLanguage={language}
            onLanguageChange={setLanguage}
          />
          <SystemSettings />
        </>
      )}

      <BottomNavigation 
        currentPage={currentPage}
        onPageChange={setCurrentPage}
      />

      {/* Floating Emergency Voice Button */}
      <Button
        size="icon"
        className="fixed bottom-20 right-4 w-14 h-14 bg-accent rounded-full glow-strong floating z-50"
        onClick={toggleListening}
        data-testid="button-emergency-voice"
      >
        <Mic className="text-accent-foreground text-xl" />
      </Button>
    </div>
  );
}
