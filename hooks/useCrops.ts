import { useCallback, useMemo, useState } from 'react';
import { useApi } from './useApi';
import { cropsApi } from '../services/api';
import type { Crop } from '../types/data';
import { MONTHLY_CLIMATE } from '../constants/climate';

function extractRange(str: string): [number, number] | null {
  if (!str) return null;
  const match = str.match(/(\d+)\s*-\s*(\d+)/);
  if (match) return [parseInt(match[1], 10), parseInt(match[2], 10)];
  const single = str.match(/(\d+)/);
  if (single) {
    const val = parseInt(single[1], 10);
    return [val, val];
  }
  return null;
}

export function useCrops() {
  const fetcher = useCallback(() => cropsApi.getAll(), []);
  const { data, loading, error, refetch } = useApi<Crop[]>(fetcher);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('All');
  
  // Environmental filters
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [temperature, setTemperature] = useState<number | null>(null);
  const [sunlight, setSunlight] = useState<number | null>(null);
  const [humidity, setHumidity] = useState<number | null>(null);

  const handleMonthChange = (month: string | null) => {
    setSelectedMonth(month);
    if (month) {
      const climate = MONTHLY_CLIMATE.find((m) => m.name === month);
      if (climate) {
        setTemperature(climate.temperature);
        setSunlight(climate.sunlight);
        setHumidity(climate.humidity);
      }
    } else {
      setTemperature(null);
      setSunlight(null);
      setHumidity(null);
    }
  };

  const crops = data ?? [];

  const filtered = useMemo(() => {
    let results = crops;
    if (filter !== 'All') {
      results = results.filter((c) => c.system === filter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      results = results.filter(
        (c) => c.name.toLowerCase().includes(q) || c.altName.toLowerCase().includes(q)
      );
    }

    if (temperature !== null) {
      results = results.filter((c) => {
        return c.temperature.min <= temperature && temperature <= c.temperature.max;
      });
    }

    if (sunlight !== null) {
      results = results.filter((c) => {
        const range = extractRange(c.sunlight);
        // If we can't parse it (e.g. "High"), assume it passes or skip filter? 
        // We'll let it pass if unparseable to avoid hiding valid crops.
        if (!range) return true;
        // Check if sunlight falls roughly into the requirement +/- 1 hr for flexibility
        return (sunlight >= range[0] - 1) && (sunlight <= range[1] + 2);
      });
    }

    if (humidity !== null) {
      results = results.filter((c) => {
        const range = extractRange(c.humidity);
        if (!range) return true;
        // Same as sunlight, a bit of buffer
        return (humidity >= range[0] - 10) && (humidity <= range[1] + 10);
      });
    }

    return results;
  }, [crops, search, filter, temperature, sunlight, humidity]);

  return {
    crops,
    filtered,
    search,
    setSearch,
    filter,
    setFilter,
    selectedMonth,
    handleMonthChange,
    temperature,
    setTemperature: (val: number | null | ((prev: number | null) => number | null)) => {
      setTemperature(val);
      setSelectedMonth(null); // Clear active month if manual override
    },
    sunlight,
    setSunlight: (val: number | null | ((prev: number | null) => number | null)) => {
      setSunlight(val);
      setSelectedMonth(null);
    },
    humidity,
    setHumidity: (val: number | null | ((prev: number | null) => number | null)) => {
      setHumidity(val);
      setSelectedMonth(null);
    },
    loading,
    error,
    refetch,
  };
}

export function useCrop(id: string) {
  const fetcher = useCallback(() => cropsApi.getById(id), [id]);
  const { data, loading, error, refetch } = useApi<Crop | undefined>(fetcher);

  return {
    crop: data ?? null,
    loading,
    error,
    refetch,
  };
}
