import { useQuery, useMutation } from "@tanstack/react-query";
import { Home, Lightbulb, ThermometerSun, Music } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";

export function SmartHomeControls() {
  const { data: devices = [] } = useQuery({
    queryKey: ['/api/devices'],
    staleTime: 30000,
  });

  const updateDeviceMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      return apiRequest('PATCH', `/api/devices/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/devices'] });
    },
  });

  // If no devices exist, create some demo devices
  if (devices.length === 0) {
    // Demo devices for display
    const demoDevices = [
      { id: '1', name: 'Living Room', type: 'light', status: 'on', icon: 'lightbulb' },
      { id: '2', name: 'AC Unit', type: 'ac', status: 'off', icon: 'thermometer' },
      { id: '3', name: 'Speaker', type: 'speaker', status: 'on', icon: 'music' }
    ];
    
    return (
      <div className="px-4 mb-6" data-testid="smart-home-controls">
        <div className="holographic rounded-xl p-4">
          <h3 className="font-orbitron text-md font-semibold mb-3 flex items-center">
            <Home className="text-accent mr-2 w-4 h-4" />
            Smart Home Control
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {demoDevices.map((device) => (
              <div key={device.id} className="text-center" data-testid={`device-${device.id}`}>
                <div className={`holographic rounded-lg p-3 mb-2 ${device.status === 'on' ? 'glow-strong' : ''}`}>
                  {device.type === 'light' && <Lightbulb className={`text-lg mx-auto ${device.status === 'on' ? 'text-accent' : 'text-muted'}`} />}
                  {device.type === 'ac' && <ThermometerSun className={`text-lg mx-auto ${device.status === 'on' ? 'text-accent' : 'text-muted'}`} />}
                  {device.type === 'speaker' && <Music className={`text-lg mx-auto ${device.status === 'on' ? 'text-accent' : 'text-muted'}`} />}
                </div>
                <p className="text-xs font-medium" data-testid={`device-name-${device.id}`}>
                  {device.name}
                </p>
                <p className="text-xs text-muted-foreground" data-testid={`device-status-${device.id}`}>
                  {device.status.toUpperCase()}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const toggleDevice = (deviceId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'on' ? 'off' : 'on';
    updateDeviceMutation.mutate({
      id: deviceId,
      updates: { status: newStatus }
    });
  };

  return (
    <div className="px-4 mb-6" data-testid="smart-home-controls">
      <div className="holographic rounded-xl p-4">
        <h3 className="font-orbitron text-md font-semibold mb-3 flex items-center">
          <Home className="text-accent mr-2 w-4 h-4" />
          Smart Home Control
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {devices.map((device: any) => (
            <button
              key={device.id}
              onClick={() => toggleDevice(device.id, device.status)}
              className="text-center hover-elevate"
              data-testid={`device-${device.id}`}
            >
              <div className={`holographic rounded-lg p-3 mb-2 ${device.status === 'on' ? 'glow-strong' : ''}`}>
                <Lightbulb className={`text-lg mx-auto ${device.status === 'on' ? 'text-accent' : 'text-muted'}`} />
              </div>
              <p className="text-xs font-medium">{device.name}</p>
              <p className="text-xs text-muted-foreground">
                {device.status.toUpperCase()}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
