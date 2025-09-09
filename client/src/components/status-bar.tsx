import { Wifi, Mic } from "lucide-react";
import { useEffect, useState } from "react";

export function StatusBar() {
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit' 
      }));
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="px-4 mb-6" data-testid="status-bar">
      <div className="holographic rounded-lg p-3 scan-line">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-accent rounded-full animate-pulse"></div>
            <span className="text-sm font-medium" data-testid="status-text">
              System Online
            </span>
          </div>
          <div className="flex items-center space-x-3">
            <Wifi className="text-accent w-4 h-4" data-testid="wifi-icon" />
            <Mic className="text-accent w-4 h-4" data-testid="mic-icon" />
            <span className="text-xs text-muted-foreground" data-testid="current-time">
              {currentTime}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
