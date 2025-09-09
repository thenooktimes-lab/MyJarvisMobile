import { useQuery, useMutation } from "@tanstack/react-query";
import { Settings } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";

export function SystemSettings() {
  const { data: settings } = useQuery({
    queryKey: ['/api/settings'],
    staleTime: 30000,
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (updates: any) => {
      return apiRequest('POST', '/api/settings', updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
    },
  });

  const toggleSetting = (key: string, currentValue: boolean) => {
    updateSettingsMutation.mutate({
      ...settings,
      [key]: !currentValue
    });
  };

  const currentSettings = settings || {
    wakeWordEnabled: true,
    ttsEnabled: true,
    offlineMode: false
  };

  return (
    <div className="px-4 mb-8" data-testid="system-settings">
      <div className="holographic rounded-xl p-4">
        <h3 className="font-orbitron text-md font-semibold mb-3 flex items-center">
          <Settings className="text-accent mr-2 w-4 h-4" />
          System Configuration
        </h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Wake Word Detection</span>
            <button
              onClick={() => toggleSetting('wakeWordEnabled', currentSettings.wakeWordEnabled)}
              className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${
                currentSettings.wakeWordEnabled ? 'bg-accent' : 'bg-muted'
              }`}
              data-testid="toggle-wake-word"
            >
              <div className={`absolute top-1 w-4 h-4 bg-background rounded-full transition-transform ${
                currentSettings.wakeWordEnabled ? 'right-1 transform' : 'left-1'
              }`} />
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">Voice Synthesis</span>
            <button
              onClick={() => toggleSetting('ttsEnabled', currentSettings.ttsEnabled)}
              className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${
                currentSettings.ttsEnabled ? 'bg-accent' : 'bg-muted'
              }`}
              data-testid="toggle-tts"
            >
              <div className={`absolute top-1 w-4 h-4 bg-background rounded-full transition-transform ${
                currentSettings.ttsEnabled ? 'right-1 transform' : 'left-1'
              }`} />
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">Offline Mode</span>
            <button
              onClick={() => toggleSetting('offlineMode', currentSettings.offlineMode)}
              className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${
                currentSettings.offlineMode ? 'bg-accent' : 'bg-muted'
              }`}
              data-testid="toggle-offline"
            >
              <div className={`absolute top-1 w-4 h-4 bg-background rounded-full transition-transform ${
                currentSettings.offlineMode ? 'right-1 transform' : 'left-1'
              }`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
