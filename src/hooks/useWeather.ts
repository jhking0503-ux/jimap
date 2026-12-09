import { useEffect, useState } from 'react';
import { getWeather, type Weather } from '../weather/weather';

export function useWeather() {
  const [w, setW] = useState<Weather | null>(null);
  useEffect(() => {
    getWeather().then(setW);
  }, []);
  return w;
}
