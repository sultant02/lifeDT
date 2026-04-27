import { useState, useEffect, useCallback } from 'react';
import type { SunPhase } from '@/types';

// Basel, CH - April 26, 2026 sun data
const BASEL_SUN_DATA = {
  astronomicalDawn: 4 * 60 + 35,    // 04:35
  nauticalDawn: 5 * 60 + 15,        // 05:15
  civilDawn: 5 * 60 + 50,           // 05:50
  sunrise: 6 * 60 + 25,             // 06:25
  goldenHourMorningEnd: 7 * 60 + 5, // 07:05
  solarNoon: 13 * 60 + 22,          // 13:22
  goldenHourEveningStart: 19 * 60 + 40, // 19:40
  sunset: 20 * 60 + 20,             // 20:20
  civilDusk: 20 * 60 + 55,          // 20:55
  nauticalDusk: 21 * 60 + 35,       // 21:35
  astronomicalDusk: 22 * 60 + 15,    // 22:15
};

export function useTimeData() {
  const [currentTime, setCurrentTime] = useState<number>(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.getHours() * 60 + now.getMinutes());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const getSunPhases = useCallback((): SunPhase[] => {
    const d = BASEL_SUN_DATA;
    return [
      { name: 'Night', start: 0, end: d.astronomicalDawn, color: '#0f172a', gradientFrom: '#020617', gradientTo: '#0f172a', label: 'Deep Night' },
      { name: 'Astronomical Twilight', start: d.astronomicalDawn, end: d.nauticalDawn, color: '#1e1b4b', gradientFrom: '#0f172a', gradientTo: '#1e1b4b', label: 'Astro Twilight' },
      { name: 'Nautical Twilight', start: d.nauticalDawn, end: d.civilDawn, color: '#312e81', gradientFrom: '#1e1b4b', gradientTo: '#312e81', label: 'Nautical Dawn' },
      { name: 'Civil Twilight', start: d.civilDawn, end: d.sunrise, color: '#4c1d95', gradientFrom: '#312e81', gradientTo: '#4c1d95', label: 'Civil Dawn' },
      { name: 'Golden Hour', start: d.sunrise, end: d.goldenHourMorningEnd, color: '#b45309', gradientFrom: '#4c1d95', gradientTo: '#b45309', label: 'Golden Hour' },
      { name: 'Day', start: d.goldenHourMorningEnd, end: d.goldenHourEveningStart, color: '#0369a1', gradientFrom: '#0ea5e9', gradientTo: '#0284c7', label: 'Daylight' },
      { name: 'Golden Hour', start: d.goldenHourEveningStart, end: d.sunset, color: '#b45309', gradientFrom: '#0284c7', gradientTo: '#b45309', label: 'Golden Hour' },
      { name: 'Civil Twilight', start: d.sunset, end: d.civilDusk, color: '#4c1d95', gradientFrom: '#b45309', gradientTo: '#4c1d95', label: 'Civil Dusk' },
      { name: 'Nautical Twilight', start: d.civilDusk, end: d.nauticalDusk, color: '#312e81', gradientFrom: '#4c1d95', gradientTo: '#312e81', label: 'Nautical Dusk' },
      { name: 'Astronomical Twilight', start: d.nauticalDusk, end: d.astronomicalDusk, color: '#1e1b4b', gradientFrom: '#312e81', gradientTo: '#1e1b4b', label: 'Astro Twilight' },
      { name: 'Night', start: d.astronomicalDusk, end: 24 * 60, color: '#0f172a', gradientFrom: '#1e1b4b', gradientTo: '#020617', label: 'Deep Night' },
    ];
  }, []);

  const formatTime = useCallback((minutes: number): string => {
    const h = Math.floor(minutes / 60);
    const m = Math.floor(minutes % 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }, []);

  const timeToX = useCallback((minutes: number, width: number): number => {
    return (minutes / (24 * 60)) * width;
  }, []);

  const xToTime = useCallback((x: number, width: number): number => {
    return (x / width) * 24 * 60;
  }, []);

  return {
    currentTime,
    sunData: BASEL_SUN_DATA,
    getSunPhases,
    formatTime,
    timeToX,
    xToTime,
  };
}
