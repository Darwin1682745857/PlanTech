"use client";

import { useState, useEffect } from "react";
import { Cloud, Sun, CloudRain, CloudSnow, Wind, Droplets, Thermometer, Loader2 } from "lucide-react";

interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  description: string;
  icon: string;
}

interface WeatherWidgetProps {
  latitude: number;
  longitude: number;
  location: string;
  className?: string;
}

const weatherCodes: Record<number, { description: string; icon: "sun" | "cloud" | "rain" | "snow" }> = {
  0: { description: "Clear sky", icon: "sun" },
  1: { description: "Mainly clear", icon: "sun" },
  2: { description: "Partly cloudy", icon: "cloud" },
  3: { description: "Overcast", icon: "cloud" },
  45: { description: "Foggy", icon: "cloud" },
  48: { description: "Depositing rime fog", icon: "cloud" },
  51: { description: "Light drizzle", icon: "rain" },
  53: { description: "Moderate drizzle", icon: "rain" },
  55: { description: "Dense drizzle", icon: "rain" },
  61: { description: "Slight rain", icon: "rain" },
  63: { description: "Moderate rain", icon: "rain" },
  65: { description: "Heavy rain", icon: "rain" },
  71: { description: "Slight snow", icon: "snow" },
  73: { description: "Moderate snow", icon: "snow" },
  75: { description: "Heavy snow", icon: "snow" },
  80: { description: "Slight showers", icon: "rain" },
  81: { description: "Moderate showers", icon: "rain" },
  82: { description: "Violent showers", icon: "rain" },
  95: { description: "Thunderstorm", icon: "rain" },
};

function getWeatherInfo(code: number) {
  return weatherCodes[code] || { description: "Unknown", icon: "cloud" };
}

function WeatherIcon({ type, className = "w-8 h-8" }: { type: string; className?: string }) {
  switch (type) {
    case "sun":
      return <Sun className={`${className} text-amber-500`} />;
    case "rain":
      return <CloudRain className={`${className} text-blue-500`} />;
    case "snow":
      return <CloudSnow className={`${className} text-blue-300`} />;
    default:
      return <Cloud className={`${className} text-gray-400`} />;
  }
}

export function WeatherWidget({ latitude, longitude, location, className = "" }: WeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWeather = async () => {
      if (!latitude || !longitude) {
        setError("Location not available");
        setLoading(false);
        return;
      }

      try {
        // Using Open-Meteo free API (no API key required)
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia/Phnom_Penh`
        );

        if (!response.ok) throw new Error("Weather data unavailable");

        const data = await response.json();
        const current = data.current;
        const weatherInfo = getWeatherInfo(current.weather_code);

        setWeather({
          temperature: Math.round(current.temperature_2m),
          humidity: current.relative_humidity_2m,
          windSpeed: Math.round(current.wind_speed_10m),
          weatherCode: current.weather_code,
          description: weatherInfo.description,
          icon: weatherInfo.icon,
        });
      } catch (err) {
        setError("Unable to load weather");
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [latitude, longitude]);

  if (!latitude || !longitude) {
    return null;
  }

  if (loading) {
    return (
      <div className={`bg-gradient-to-br from-blue-50 to-sky-50 rounded-xl p-4 ${className}`}>
        <div className="flex items-center justify-center gap-2 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Loading weather...</span>
        </div>
      </div>
    );
  }

  if (error || !weather) {
    return null;
  }

  return (
    <div className={`bg-gradient-to-br from-blue-50 to-sky-50 rounded-xl overflow-hidden ${className}`}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-700">Current Weather</h3>
            <p className="text-xs text-gray-500">{location}</p>
          </div>
          <WeatherIcon type={weather.icon} className="w-10 h-10" />
        </div>

        <div className="flex items-end gap-2 mb-3">
          <span className="text-4xl font-bold text-gray-900">{weather.temperature}°</span>
          <span className="text-lg text-gray-500 mb-1">C</span>
        </div>

        <p className="text-sm text-gray-600 mb-4">{weather.description}</p>

        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-blue-100">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-gray-400 mb-1">
              <Thermometer className="w-3.5 h-3.5" />
            </div>
            <p className="text-xs font-medium text-gray-700">Feels like</p>
            <p className="text-sm font-semibold text-gray-900">{weather.temperature}°C</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-gray-400 mb-1">
              <Droplets className="w-3.5 h-3.5" />
            </div>
            <p className="text-xs font-medium text-gray-700">Humidity</p>
            <p className="text-sm font-semibold text-gray-900">{weather.humidity}%</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-gray-400 mb-1">
              <Wind className="w-3.5 h-3.5" />
            </div>
            <p className="text-xs font-medium text-gray-700">Wind</p>
            <p className="text-sm font-semibold text-gray-900">{weather.windSpeed} km/h</p>
          </div>
        </div>
      </div>
    </div>
  );
}
