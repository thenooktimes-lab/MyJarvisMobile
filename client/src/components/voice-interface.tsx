import { Mic } from "lucide-react";

interface VoiceInterfaceProps {
  isListening: boolean;
  onToggleVoice: () => void;
}

export function VoiceInterface({ isListening, onToggleVoice }: VoiceInterfaceProps) {
  // Create voice waves for visualization
  const waveCount = 7;
  const waves = Array.from({ length: waveCount }, (_, i) => i);

  return (
    <div className="px-4 mb-6" data-testid="voice-interface">
      <div className="holographic rounded-xl p-6 text-center glow floating">
        <div className="w-24 h-24 mx-auto mb-4 relative">
          <div className="absolute inset-0 arc-reactor rounded-full"></div>
          <div className="absolute inset-2 bg-background rounded-full flex items-center justify-center">
            <button 
              onClick={onToggleVoice}
              className={`text-2xl transition-colors ${isListening ? 'text-accent' : 'text-accent/70'}`}
              data-testid="button-toggle-voice"
            >
              <Mic />
            </button>
          </div>
        </div>
        
        <h2 className="font-orbitron text-lg font-semibold mb-2 holographic-text">
          Voice Command
        </h2>
        <p className="text-muted-foreground text-sm mb-4">
          Say "Hey JARVIS" to activate
        </p>
        
        {/* Voice visualization */}
        <div className="flex justify-center items-end space-x-1 h-16" data-testid="voice-visualization">
          {waves.map((i) => (
            <div
              key={i}
              className={`w-1 bg-accent transition-all duration-150 ${
                isListening ? 'voice-wave' : 'h-5'
              }`}
              style={{ 
                animationDelay: `${i * 0.1}s`,
                height: isListening ? 'var(--wave-height, 20px)' : '20px'
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
