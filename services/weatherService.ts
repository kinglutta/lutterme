// Free weather data from Open-Meteo. No API key is required.
// https://open-meteo.com/en/docs

const BASE_URL = 'https://api.open-meteo.com/v1/forecast';

export interface WeatherData {
  city: string;
  country: string;
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  humidity: number;
  pressure: number;
  wind_speed: number;
  description: string;
  main: string;
  dt: number;
  sunrise?: number;
  sunset?: number;
}

export interface ForecastData {
  dt: number;
  temp: number;
  description: string;
  main: string;
}

export interface GhanaCity {
  name: string;
  nameGhana: string;
  lat: number;
  lon: number;
  region: string;
}

export const GHANA_CITIES: GhanaCity[] = [
  { name: 'Accra', nameGhana: 'Accra', lat: 5.556, lon: -0.1969, region: 'Greater Accra' },
  { name: 'Kumasi', nameGhana: 'Kumasi', lat: 6.6885, lon: -1.6244, region: 'Ashanti' },
  { name: 'Tamale', nameGhana: 'Tamale', lat: 9.4003, lon: -0.8393, region: 'Northern' },
  { name: 'Takoradi', nameGhana: 'Takoradi', lat: 4.8845, lon: -1.7554, region: 'Western' },
  { name: 'Cape Coast', nameGhana: 'Cape Coast', lat: 5.1053, lon: -1.2466, region: 'Central' },
  { name: 'Ho', nameGhana: 'Ho', lat: 6.6001, lon: 0.4713, region: 'Volta' },
  { name: 'Sunyani', nameGhana: 'Sunyani', lat: 7.3399, lon: -2.3268, region: 'Bono' },
  { name: 'Koforidua', nameGhana: 'Koforidua', lat: 6.0941, lon: -0.2591, region: 'Eastern' },
];

interface OpenMeteoResponse {
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    surface_pressure: number;
    wind_speed_10m: number;
    weather_code: number;
    is_day: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
  };
  daily: {
    sunrise: string[];
    sunset: string[];
    temperature_2m_min?: number[];
    temperature_2m_max?: number[];
  };
}

// WMO weather codes used by Open-Meteo.
const conditions: Record<number, { main: string; description: string }> = {
  0: { main: 'Clear', description: 'Clear sky' },
  1: { main: 'Clear', description: 'Mainly clear' },
  2: { main: 'Clouds', description: 'Partly cloudy' },
  3: { main: 'Clouds', description: 'Overcast' },
  45: { main: 'Fog', description: 'Fog' },
  48: { main: 'Fog', description: 'Depositing rime fog' },
  51: { main: 'Drizzle', description: 'Light drizzle' },
  53: { main: 'Drizzle', description: 'Moderate drizzle' },
  55: { main: 'Drizzle', description: 'Dense drizzle' },
  56: { main: 'Drizzle', description: 'Light freezing drizzle' },
  57: { main: 'Drizzle', description: 'Dense freezing drizzle' },
  61: { main: 'Rain', description: 'Slight rain' },
  63: { main: 'Rain', description: 'Moderate rain' },
  65: { main: 'Rain', description: 'Heavy rain' },
  66: { main: 'Rain', description: 'Light freezing rain' },
  67: { main: 'Rain', description: 'Heavy freezing rain' },
  71: { main: 'Snow', description: 'Slight snowfall' },
  73: { main: 'Snow', description: 'Moderate snowfall' },
  75: { main: 'Snow', description: 'Heavy snowfall' },
  77: { main: 'Snow', description: 'Snow grains' },
  80: { main: 'Rain', description: 'Slight rain showers' },
  81: { main: 'Rain', description: 'Moderate rain showers' },
  82: { main: 'Rain', description: 'Violent rain showers' },
  85: { main: 'Snow', description: 'Slight snow showers' },
  86: { main: 'Snow', description: 'Heavy snow showers' },
  95: { main: 'Thunderstorm', description: 'Thunderstorm' },
  96: { main: 'Thunderstorm', description: 'Thunderstorm with slight hail' },
  99: { main: 'Thunderstorm', description: 'Thunderstorm with heavy hail' },
};

const describe = (code: number) =>
  conditions[code] || { main: 'Clouds', description: 'Variable conditions' };

const toUnixSeconds = (localIso: string): number => {
  // Open-Meteo returns Accra local time without an offset. Accra is UTC+0.
  const hasOffset = /[zZ]|[+-]\d{2}:?\d{2}$/.test(localIso);
  const normalised = hasOffset
    ? localIso
    : `${localIso.length === 16 ? `${localIso}:00` : localIso}Z`;
  const time = new Date(normalised).getTime();
  return Number.isFinite(time) ? Math.floor(time / 1000) : Math.floor(Date.now() / 1000);
};

const weatherCache = new Map<string, { data: OpenMeteoResponse; at: number }>();
const weatherInFlight = new Map<string, Promise<OpenMeteoResponse>>();
const WEATHER_CACHE_MS = 10 * 60 * 1000;

const requestWeather = (lat: number, lon: number): Promise<OpenMeteoResponse> => {
  const cacheKey = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.at < WEATHER_CACHE_MS) return Promise.resolve(cached.data);

  // The widget requests current conditions and the forecast together; share
  // one HTTP request instead of two identical ones.
  const pending = weatherInFlight.get(cacheKey);
  if (pending) return pending;

  const request = (async () => {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      current:
        'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,surface_pressure,wind_speed_10m,is_day',
      hourly: 'temperature_2m,weather_code',
      daily: 'sunrise,sunset,temperature_2m_min,temperature_2m_max',
      timezone: 'Africa/Accra',
      forecast_days: '2',
    });

    const response = await fetch(`${BASE_URL}?${params.toString()}`);
    if (!response.ok) throw new Error(`Weather request failed (${response.status})`);
    const data: OpenMeteoResponse = await response.json();
    weatherCache.set(cacheKey, { data, at: Date.now() });
    return data;
  })();

  weatherInFlight.set(cacheKey, request);
  const clear = () => weatherInFlight.delete(cacheKey);
  request.then(clear, clear);
  return request;
};

const findCity = (city: string): GhanaCity | null =>
  GHANA_CITIES.find(item => item.name.toLowerCase() === city.trim().toLowerCase()) ?? null;

const nearestCity = (lat: number, lon: number): GhanaCity | null => {
  // Ghana's approximate bounding box: never label arbitrary coordinates as a
  // Ghanaian city.
  if (lat < 4.5 || lat > 11.2 || lon < -3.3 || lon > 1.3) return null;
  return GHANA_CITIES.reduce<GhanaCity | null>((best, city) => {
    if (!best) return city;
    const distance = (city.lat - lat) ** 2 + (city.lon - lon) ** 2;
    const bestDistance = (best.lat - lat) ** 2 + (best.lon - lon) ** 2;
    return distance < bestDistance ? city : best;
  }, null);
};

const dailyRange = (data: OpenMeteoResponse): { min: number; max: number } => {
  const day = data.current.time.slice(0, 10);
  const index = Math.max(0, data.hourly.time.findIndex(time => time.slice(0, 10) === day));
  const min = data.daily.temperature_2m_min?.[index];
  const max = data.daily.temperature_2m_max?.[index];
  if (typeof min === 'number' && typeof max === 'number') return { min, max };

  const start = Math.max(0, data.hourly.time.findIndex(time => time >= data.current.time));
  const upcoming = data.hourly.temperature_2m.slice(start);
  if (upcoming.length === 0) return { min: data.current.temperature_2m, max: data.current.temperature_2m };
  return { min: Math.min(...upcoming), max: Math.max(...upcoming) };
};

const toOptionalUnix = (value: string | undefined): number | undefined => {
  if (!value) return undefined;
  const seconds = toUnixSeconds(value);
  return Number.isFinite(seconds) ? seconds : undefined;
};

export const fetchWeatherByCity = async (city: string): Promise<WeatherData | null> => {
  const selected = findCity(city);
  if (!selected) return null;

  try {
    const data = await requestWeather(selected.lat, selected.lon);
    const current = data.current;
    const condition = describe(current.weather_code);
    const range = dailyRange(data);

    return {
      city: selected.name,
      country: 'GH',
      temp: Math.round(current.temperature_2m),
      feels_like: Math.round(current.apparent_temperature),
      temp_min: Math.round(range.min),
      temp_max: Math.round(range.max),
      humidity: Math.round(current.relative_humidity_2m),
      pressure: Math.round(current.surface_pressure),
      wind_speed: Math.round(current.wind_speed_10m),
      description: condition.description,
      main: condition.main,
      dt: toUnixSeconds(current.time),
      sunrise: toOptionalUnix(data.daily.sunrise?.[0]),
      sunset: toOptionalUnix(data.daily.sunset?.[0]),
    };
  } catch (error) {
    console.error('Error fetching weather:', error);
    return null;
  }
};

export const fetchWeatherByCoords = async (lat: number, lon: number): Promise<WeatherData | null> => {
  try {
    const data = await requestWeather(lat, lon);
    const current = data.current;
    const condition = describe(current.weather_code);
    const city = nearestCity(lat, lon);
    if (!city) return null;
    const range = dailyRange(data);

    return {
      city: city.name,
      country: 'GH',
      temp: Math.round(current.temperature_2m),
      feels_like: Math.round(current.apparent_temperature),
      temp_min: Math.round(range.min),
      temp_max: Math.round(range.max),
      humidity: Math.round(current.relative_humidity_2m),
      pressure: Math.round(current.surface_pressure),
      wind_speed: Math.round(current.wind_speed_10m),
      description: condition.description,
      main: condition.main,
      dt: toUnixSeconds(current.time),
      sunrise: toOptionalUnix(data.daily.sunrise?.[0]),
      sunset: toOptionalUnix(data.daily.sunset?.[0]),
    };
  } catch (error) {
    console.error('Error fetching weather:', error);
    return null;
  }
};

export const fetchForecast = async (city: string): Promise<ForecastData[]> => {
  const selected = findCity(city);
  if (!selected) return [];

  try {
    const data = await requestWeather(selected.lat, selected.lon);
    const currentHour = data.current.time.slice(0, 13);

    return data.hourly.time
      .map((time, index) => ({ time, index }))
      .filter(item => item.time.slice(0, 13) >= currentHour)
      .slice(0, 8)
      .map(({ time, index }) => {
        const condition = describe(data.hourly.weather_code[index]);
        return {
          dt: toUnixSeconds(time),
          temp: Math.round(data.hourly.temperature_2m[index]),
          description: condition.description,
          main: condition.main,
        };
      });
  } catch (error) {
    console.error('Error fetching forecast:', error);
    return [];
  }
};

