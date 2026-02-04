import { useEffect, useState } from 'react';
import { Cloud, CloudRain, Sun, CloudSun, Snowflake, Wind, MapPin } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getWeather, WeatherData, toBanglaNumber } from '@/lib/api';

const weatherIcons: Record<string, React.ReactNode> = {
  '01d': <Sun className="h-5 w-5" />,
  '01n': <Sun className="h-5 w-5" />,
  '02d': <CloudSun className="h-5 w-5" />,
  '02n': <CloudSun className="h-5 w-5" />,
  '03d': <Cloud className="h-5 w-5" />,
  '03n': <Cloud className="h-5 w-5" />,
  '04d': <Cloud className="h-5 w-5" />,
  '04n': <Cloud className="h-5 w-5" />,
  '09d': <CloudRain className="h-5 w-5" />,
  '09n': <CloudRain className="h-5 w-5" />,
  '10d': <CloudRain className="h-5 w-5" />,
  '10n': <CloudRain className="h-5 w-5" />,
  '11d': <CloudRain className="h-5 w-5" />,
  '11n': <CloudRain className="h-5 w-5" />,
  '13d': <Snowflake className="h-5 w-5" />,
  '13n': <Snowflake className="h-5 w-5" />,
  '50d': <Wind className="h-5 w-5" />,
  '50n': <Wind className="h-5 w-5" />,
};

export function WeatherBar() {
  const { location, setIsLocationModalOpen } = useApp();
  const [weather, setWeather] = useState<WeatherData | null>(null);

  useEffect(() => {
    if (location) {
      getWeather(location.latitude, location.longitude).then(setWeather);
    }
  }, [location]);

  return (
    <div className="sticky top-0 z-50 bg-primary text-primary-foreground shadow-lg">
      <div className="container py-3 px-4 flex items-center justify-between">
        <button
          onClick={() => setIsLocationModalOpen(true)}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <MapPin className="h-4 w-4" />
          <span className="font-medium">{location?.city || 'লোকেশন নির্বাচন করুন'}</span>
        </button>

        {weather ? (
          <div className="flex items-center gap-2">
            {weatherIcons[weather.icon] || <Cloud className="h-5 w-5" />}
            <span className="font-semibold">{toBanglaNumber(weather.temp)}°C</span>
          </div>
        ) : (
          <span className="text-sm opacity-80">আবহাওয়া লোড হচ্ছে...</span>
        )}
      </div>
    </div>
  );
}
