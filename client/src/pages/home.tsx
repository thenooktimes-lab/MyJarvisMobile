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
import { useBackgroundOperation } from "@/hooks/use-background-operation";
import { VoiceCommand } from "@/types/jarvis";

export default function Home() {
  const [currentPage, setCurrentPage] = useState('home');
  const [language, setLanguage] = useState<'en' | 'hi' | 'hinglish'>('en');
  const [backgroundEnabled, setBackgroundEnabled] = useState(false);
  
  const { speak } = useTextToSpeech({ 
    language: language === 'hi' ? 'hi-IN' : 'en-US',
    gender: 'female'
  });
  
  const { sendMessage, response, isProcessing } = useJarvisAI({ language });

  const {
    isBackgroundEnabled,
    enableBackgroundOperation,
    disableBackgroundOperation,
    storeBackgroundCommand,
    wakeLock
  } = useBackgroundOperation();

  const handleVoiceCommand = (command: VoiceCommand) => {
    console.log('Voice command received:', command);
    
    if (isBackgroundEnabled && document.hidden) {
      // Store command for background processing
      storeBackgroundCommand(command.command, language);
    } else {
      // Process immediately
      sendMessage(command.command);
    }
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

  // Handle background operation toggle
  const toggleBackgroundOperation = async () => {
    if (isBackgroundEnabled) {
      await disableBackgroundOperation();
      setBackgroundEnabled(false);
    } else {
      const success = await enableBackgroundOperation();
      setBackgroundEnabled(success);
    }
  };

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
          
          {/* Background Operation Control */}
          <div className="px-4 mb-6" data-testid="background-operation">
            <div className="holographic rounded-xl p-4">
              <h3 className="font-orbitron text-md font-semibold mb-3 holographic-text">
                Always-On Operation
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Background Mode</p>
                  <p className="text-xs text-muted-foreground">
                    Keep JARVIS active even when screen is off
                  </p>
                  {wakeLock && (
                    <p className="text-xs text-accent mt-1">Screen Wake Lock Active</p>
                  )}
                </div>
                <button
                  onClick={toggleBackgroundOperation}
                  className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${
                    isBackgroundEnabled ? 'bg-accent' : 'bg-muted'
                  }`}
                  data-testid="toggle-background-operation"
                >
                  <div className={`absolute top-1 w-4 h-4 bg-background rounded-full transition-transform ${
                    isBackgroundEnabled ? 'right-1 transform' : 'left-1'
                  }`} />
                </button>
              </div>
            </div>
          </div>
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
