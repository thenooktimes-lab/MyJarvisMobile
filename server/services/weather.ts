interface WeatherApiResponse {
  main: {
    temp: number;
    humidity: number;
  };
  weather: Array<{
    main: string;
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
  };
  name: string;
  sys: {
    country: string;
  };
}

export interface WeatherData {
  temperature: number;
  description: string;
  location: string;
  humidity: number;
  windSpeed: number;
  icon: string;
}

export async function getWeatherData(location: string = 'Mumbai'): Promise<WeatherData> {
  try {
    const apiKey = process.env.OPENWEATHERMAP_API_KEY || process.env.WEATHER_API_KEY || '';
    
    if (!apiKey) {
      // Return mock data if no API key is available
      return {
        temperature: 24,
        description: 'Partly Cloudy',
        location: 'Mumbai, India',
        humidity: 65,
        windSpeed: 12,
        icon: '02d'
      };
    }
    
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&appid=${apiKey}&units=metric`
    );
    
    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`);
    }
    
    const data: WeatherApiResponse = await response.json();
    
    return {
      temperature: Math.round(data.main.temp),
      description: data.weather[0].description.replace(/\b\w/g, l => l.toUpperCase()),
      location: `${data.name}, ${data.sys.country}`,
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
      icon: data.weather[0].icon
    };
    
  } catch (error) {
    console.error('Weather service error:', error);
    // Return fallback data
    return {
      temperature: 24,
      description: 'Partly Cloudy',
      location: 'Mumbai, India',
      humidity: 65,
      windSpeed: 12,
      icon: '02d'
    };
  }
}
