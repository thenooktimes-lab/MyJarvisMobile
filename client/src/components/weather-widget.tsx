import { useQuery } from "@tanstack/react-query";
import { CloudSun, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { queryClient } from "@/lib/queryClient";

export function WeatherWidget() {
  const { data: weather, isLoading } = useQuery({
    queryKey: ['/api/weather'],
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
  });

  const refreshWeather = () => {
    queryClient.invalidateQueries({ queryKey: ['/api/weather'] });
  };

  return (
    <div className="px-4 mb-6" data-testid="weather-widget">
      <div className="holographic rounded-xl p-4 scan-line">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-orbitron text-md font-semibold holographic-text">
            Weather Status
          </h3>
          <Button
            size="icon"
            variant="ghost"
            onClick={refreshWeather}
            disabled={isLoading}
            data-testid="button-refresh-weather"
          >
            <RefreshCw className={`text-accent w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        
        <div className="bg-gradient-to-r from-blue-900/50 to-cyan-900/50 rounded-lg p-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-accent/20 rounded-full -mr-10 -mt-10"></div>
          
          {weather ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold" data-testid="weather-temperature">
                  {weather.temperature}°C
                </p>
                <p className="text-sm text-muted-foreground" data-testid="weather-description">
                  {weather.description}
                </p>
                <p className="text-xs text-muted-foreground" data-testid="weather-location">
                  {weather.location}
                </p>
              </div>
              <div className="text-right">
                <CloudSun className="text-3xl text-accent mb-2 mx-auto" />
                <div className="text-xs space-y-1">
                  <p data-testid="weather-humidity">Humidity: {weather.humidity}%</p>
                  <p data-testid="weather-wind">Wind: {weather.windSpeed} km/h</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="animate-pulse">
              <div className="h-8 bg-accent/20 rounded mb-2 w-20"></div>
              <div className="h-4 bg-accent/20 rounded mb-1 w-24"></div>
              <div className="h-3 bg-accent/20 rounded w-32"></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
