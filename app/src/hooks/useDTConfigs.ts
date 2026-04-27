import { useState, useEffect, useCallback } from 'react';
import type { DigitalTwin, DataPoint, DataSource } from '@/types';

// Type definitions matching the JSON schema
interface DTConfig {
  $schema: string;
  id: string;
  name: string;
  description: string;
  version: string;
  dataSchema: {
    timestampRequired: boolean;
    metrics: Array<{
      name: string;
      type: string;
      unit: string;
      required: boolean;
      controlledVocabulary?: string;
      example?: string;
    }>;
  };
  neo4jSchema: {
    nodeLabels: string[];
    relationshipType: string;
    properties: Record<string, string>;
  };
  controlledVocabulary: {
    vocabId: string;
    categories: Array<{
      name: string;
      entries: Array<{
        id: string;
        label: string;
        aliases?: string[];
        [key: string]: any;
      }>;
    }>;
  };
  visualization: {
    pattern: 'pulse' | 'wave' | 'timeline' | 'blocks' | 'heatmap' | 'scatter';
    themeColor: string;
    yAxisDomain: [number, number];
    aggregation: 'sum' | 'avg' | 'max' | 'count' | 'latest';
    displayMode?: string;
  };
  pipeline: {
    sources: string[];
    updateFrequency: string;
    insertMode: string;
  };
}

// Map of loaded DT configs
interface LoadedDT {
  config: DTConfig;
  data: DataPoint[];
  dataSources: DataSource[];
}

// Convert DTConfig to DigitalTwin type
function convertToDigitalTwin(config: DTConfig): DigitalTwin {
  // Extract data sources from pipeline
  const dataSources: DataSource[] = config.pipeline.sources.map((source, index) => {
    const iconMap: Record<string, string> = {
      'manual-form': '📝',
      'sensor-api': '📡',
      'photo-analysis': '📸',
      'audio-transcription': '🎙️',
      'spreadsheet-import': '📊',
      'health-api': '❤️',
      'wearable-api': '⌚',
      'screen-monitor': '🖥️',
      'ambient-sensor': '💡',
      'microphone-analysis': '🎤',
      'spotify-api': '🎵',
      'calendar-api': '📅',
      'activitywatch-api': '⏱️',
    };
    const typeMap: Record<string, 'wearable' | 'app' | 'sensor' | 'integration'> = {
      'manual-form': 'app',
      'sensor-api': 'sensor',
      'photo-analysis': 'app',
      'audio-transcription': 'app',
      'spreadsheet-import': 'app',
      'health-api': 'integration',
      'wearable-api': 'wearable',
      'screen-monitor': 'sensor',
      'ambient-sensor': 'sensor',
      'microphone-analysis': 'sensor',
      'spotify-api': 'integration',
      'calendar-api': 'integration',
      'activitywatch-api': 'integration',
    };
    
    return {
      name: source.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      icon: iconMap[source] || '🔹',
      type: typeMap[source] || 'app',
    };
  });

  return {
    id: config.id,
    name: config.name,
    shortName: `${config.id}DT`,
    color: config.visualization.themeColor,
    pipelineColor: config.visualization.themeColor,
    description: config.description,
    dataSources,
    pattern: config.visualization.pattern,
  };
}

// Generate mock data based on pattern type
function generateMockData(config: DTConfig): DataPoint[] {
  const pattern = config.visualization.pattern;
  const points: DataPoint[] = [];
  
  switch (pattern) {
    case 'pulse':
      return generatePulseData();
    case 'wave':
      return generateWaveData();
    case 'bars':
      return generateBarsData();
    case 'blocks':
      return generateBlocksData();
    default:
      return generatePulseData();
  }
}

function generatePulseData(): DataPoint[] {
  const points: DataPoint[] = [];
  for (let m = 0; m < 24 * 60; m += 5) {
    const hour = m / 60;
    let base = 60;
    if (hour < 6) base = 50 + Math.sin(hour * 0.5) * 5;
    else if (hour < 8) base = 55 + (hour - 6) * 15;
    else if (hour < 12) base = 75 + Math.sin((hour - 8) * 2) * 10;
    else if (hour < 14) base = 80;
    else if (hour < 18) base = 72 + Math.sin((hour - 14) * 1.5) * 8;
    else if (hour < 22) base = 65 - (hour - 18) * 3;
    else base = 55;
    const noise = (Math.random() - 0.5) * 8;
    const value = Math.max(40, Math.min(120, base + noise));
    points.push({ time: m, value: (value - 40) / 80, intensity: value });
  }
  return points;
}

function generateWaveData(): DataPoint[] {
  const points: DataPoint[] = [];
  for (let m = 0; m < 24 * 60; m += 10) {
    const hour = m / 60;
    const circadian = Math.sin((hour - 6) * Math.PI / 12) * 0.3 + 0.5;
    const ultradian = Math.sin(hour * 3.7) * 0.15;
    const noise = (Math.random() - 0.5) * 0.1;
    let eventDip = 0;
    if (hour > 14 && hour < 15.5) eventDip = -0.3;
    if (hour > 9 && hour < 10) eventDip = 0.15;
    const value = Math.max(0, Math.min(1, circadian + ultradian + noise + eventDip));
    points.push({ time: m, value, label: value > 0.7 ? 'positive' : value < 0.3 ? 'low' : 'neutral' });
  }
  return points;
}

function generateBarsData(): DataPoint[] {
  const points: DataPoint[] = [];
  for (let m = 0; m < 24 * 60; m += 15) {
    const hour = m / 60;
    let value = 0;
    if (hour >= 8 && hour < 12) value = 0.6 + Math.random() * 0.3;
    else if (hour >= 12 && hour < 13) value = 0.2;
    else if (hour >= 13 && hour < 18) value = 0.7 + Math.random() * 0.25;
    else if (hour >= 19 && hour < 23) value = 0.4 + Math.random() * 0.4;
    else if (hour >= 23 || hour < 7) value = Math.random() * 0.1;
    points.push({ time: m, value: Math.min(1, value) });
  }
  return points;
}

function generateBlocksData(): DataPoint[] {
  const points: DataPoint[] = [];
  const sessions = [
    { start: 8 * 60, end: 10 * 60, intensity: 0.9, label: 'Deep Work' },
    { start: 10 * 60, end: 10.5 * 60, intensity: 0.3, label: 'Break' },
    { start: 10.5 * 60, end: 12.5 * 60, intensity: 0.8, label: 'Meetings' },
    { start: 14 * 60, end: 16 * 60, intensity: 0.85, label: 'Coding' },
    { start: 16 * 60, end: 17 * 60, intensity: 0.4, label: 'Admin' },
    { start: 19 * 60, end: 20.5 * 60, intensity: 0.5, label: 'Learning' },
  ];
  for (let m = 0; m < 24 * 60; m += 5) {
    const session = sessions.find((s) => m >= s.start && m < s.end);
    const value = session ? session.intensity + (Math.random() - 0.5) * 0.1 : 0.05;
    points.push({ time: m, value: Math.max(0, Math.min(1, value)), label: session?.label });
  }
  return points;
}

export function useDTConfigs() {
  const [loadedDTs, setLoadedDTs] = useState<Record<string, LoadedDT>>({});
  const [digitalTwins, setDigitalTwins] = useState<DigitalTwin[]>([]);
  const [dtData, setDtData] = useState<Record<string, DataPoint[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadConfigs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Load index file
      const indexResponse = await fetch('/twins/_index.json');
      if (!indexResponse.ok) {
        throw new Error(`Failed to load twin index: ${indexResponse.status}`);
      }
      const index = await indexResponse.json();

      // Load each twin config
      const twinPromises = index.twins
        .filter((t: any) => t.active)
        .sort((a: any, b: any) => a.order - b.order)
        .map(async (twinIndex: any) => {
          try {
            const response = await fetch(`/twins/${twinIndex.file}`);
            if (!response.ok) {
              console.warn(`Failed to load ${twinIndex.file}`);
              return null;
            }
            const config: DTConfig = await response.json();
            const digitalTwin = convertToDigitalTwin(config);
            const data = generateMockData(config);
            
            return {
              id: config.id,
              loadedDT: {
                config,
                data,
                dataSources: digitalTwin.dataSources || [],
              },
              digitalTwin,
              data,
            };
          } catch (err) {
            console.error(`Error loading ${twinIndex.file}:`, err);
            return null;
          }
        });

      const results = await Promise.all(twinPromises);
      const validResults = results.filter(r => r !== null);

      const newLoadedDTs: Record<string, LoadedDT> = {};
      const newDigitalTwins: DigitalTwin[] = [];
      const newDtData: Record<string, DataPoint[]> = {};

      validResults.forEach(result => {
        if (result) {
          newLoadedDTs[result.id] = result.loadedDT;
          newDigitalTwins.push(result.digitalTwin);
          newDtData[result.id] = result.data;
        }
      });

      setLoadedDTs(newLoadedDTs);
      setDigitalTwins(newDigitalTwins);
      setDtData(newDtData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error loading DT configs');
      console.error('Error loading DT configs:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConfigs();
  }, [loadConfigs]);

  // Get config by ID
  const getConfig = useCallback((id: string): DTConfig | null => {
    return loadedDTs[id]?.config || null;
  }, [loadedDTs]);

  // Get data by ID
  const getData = useCallback((id: string): DataPoint[] => {
    return loadedDTs[id]?.data || [];
  }, [loadedDTs]);

  // Get vocabulary entries for a category
  const getVocabularyEntries = useCallback((id: string, categoryName: string) => {
    const config = loadedDTs[id]?.config;
    if (!config) return [];
    return config.controlledVocabulary.categories.find(c => c.name === categoryName)?.entries || [];
  }, [loadedDTs]);

  // Refresh data (e.g., after new data comes in)
  const refreshData = useCallback(() => {
    // In real implementation, this would fetch from API/Neo4j
    // For now, regenerate mock data
    const newDtData: Record<string, DataPoint[]> = {};
    Object.entries(loadedDTs).forEach(([id, loadedDT]) => {
      newDtData[id] = generateMockData(loadedDT.config);
    });
    setDtData(newDtData);
  }, [loadedDTs]);

  return {
    digitalTwins,
    dtData,
    loading,
    error,
    getConfig,
    getData,
    getVocabularyEntries,
    refreshData,
    reloadConfigs: loadConfigs,
  };
}

export type { DTConfig, LoadedDT };
