import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Cloud, Sun, CloudRain, Wind, Droplets, Thermometer, MapPin, RefreshCw, CloudFog, CloudLightning, CloudSnow, CloudDrizzle } from 'lucide-react';
import { fetchWeatherByCity, fetchForecast, WeatherData, ForecastData, GHANA_CITIES } from '../services/weatherService';

const WeatherWidget: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastData[]>([]);
  const [selectedCity, setSelectedCity] = useState('Accra');
  const [isLoading, setIsLoading] = useState(false);
  const requestRef = useRef(0);

  const loadWeather = useCallback(async (city: string) => {
    const requestId = ++requestRef.current;
    setIsLoading(true);
    try {
      const [weatherData, forecastData] = await Promise.all([
        fetchWeatherByCity(city),
        fetchForecast(city)
      ]);
      if (requestId !== requestRef.current) return;
      setWeather(weatherData);
      setForecast(forecastData);
    } catch (error) {
      if (requestId !== requestRef.current) return;
      console.error('Could not load weather:', error);
      setWeather(null);
      setForecast([]);
    } finally {
      if (requestId === requestRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather(selectedCity);
  }, [selectedCity, loadWeather]);

  const getWeatherIcon = (main: string, size: 'sm' | 'lg' = 'lg') => {
    const className = size === 'lg' ? 'w-12 h-12' : 'w-6 h-6';
    switch (main.toLowerCase()) {
      case 'clear':
        return <Sun className={`${className} text-yellow-500`} />;
      case 'clouds':
        return <Cloud className={`${className} text-gray-400`} />;
      case 'rain':
        return <CloudRain className={`${className} text-blue-500`} />;
      case 'drizzle':
        return <CloudDrizzle className={`${className} text-blue-400`} />;
      case 'thunderstorm':
        return <CloudLightning className={`${className} text-purple-500`} />;
      case 'snow':
        return <CloudSnow className={`${className} text-blue-200`} />;
      case 'fog':
        return <CloudFog className={`${className} text-gray-400`} />;
      default:
        return <Cloud className={`${className} text-gray-400`} />;
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Africa/Accra',
    });
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl p-5 border border-blue-200 dark:border-blue-800">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Cloud className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="font-bold text-gray-900 dark:text-white">Weather</h3>
        </div>
        <button 
          onClick={() => loadWeather(selectedCity)}
          disabled={isLoading}
          className="p-1.5 hover:bg-blue-100 dark:hover:bg-blue-800 rounded-lg transition-colors"
        >
          <RefreshCw className={`w-4 h-4 text-blue-600 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="mb-3">
        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-blue-200 dark:border-blue-700 rounded-lg bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {GHANA_CITIES.map(city => (
            <option key={city.name} value={city.name}>{city.name}</option>
          ))}
        </select>
      </div>

      {weather && (
        <>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 mb-1">
                <MapPin className="w-3 h-3" />
                {weather.city}, Ghana
              </div>
              <div className="text-4xl font-bold text-gray-900 dark:text-white">
                {weather.temp}°C
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                {weather.description}
              </div>
            </div>
            <div>{getWeatherIcon(weather.main, 'lg')}</div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-4 text-xs">
            <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-2 text-center">
              <Droplets className="w-4 h-4 mx-auto text-blue-500 mb-1" />
              <div className="font-medium text-gray-900 dark:text-white">{weather.humidity}%</div>
              <div className="text-gray-500">Humidity</div>
            </div>
            <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-2 text-center">
              <Wind className="w-4 h-4 mx-auto text-gray-500 mb-1" />
              <div className="font-medium text-gray-900 dark:text-white">{weather.wind_speed}</div>
              <div className="text-gray-500">km/h</div>
            </div>
            <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-2 text-center">
              <Thermometer className="w-4 h-4 mx-auto text-red-500 mb-1" />
              <div className="font-medium text-gray-900 dark:text-white">{weather.feels_like}°</div>
              <div className="text-gray-500">Feels like</div>
            </div>
          </div>

          <div className="border-t border-blue-200 dark:border-blue-700 pt-3">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Next Hours</div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {forecast.slice(0, 6).map(item => (
                <div key={item.dt} className="flex-shrink-0 bg-white/50 dark:bg-gray-800/50 rounded-lg p-2 text-center min-w-[50px]">
                  <div className="text-xs text-gray-500">{formatTime(item.dt)}</div>
                  <div className="my-1">{getWeatherIcon(item.main, 'sm')}</div>
                  <div className="font-medium text-gray-900 dark:text-white text-sm">{item.temp}°</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {!weather && !isLoading && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Weather is temporarily unavailable. Try refreshing in a moment.
        </p>
      )}

      <div className="mt-3 border-t border-blue-200 dark:border-blue-700 pt-2 text-[10px] text-gray-400">
        Weather data by{' '}
        <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="hover:text-blue-600">
          Open-Meteo
        </a>
      </div>
    </div>
  );
};

export default WeatherWidget;
