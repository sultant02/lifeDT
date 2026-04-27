export interface SunPhase {
  name: string;
  start: number; // minutes from midnight
  end: number;
  color: string;
  gradientFrom: string;
  gradientTo: string;
  label?: string;
}

export interface DigitalTwin {
  id: string;
  name: string;
  shortName: string;
  color: string;
  pipelineColor: string;
  description: string;
  dataSources: DataSource[];
  pattern: 'wave' | 'pulse' | 'blocks' | 'bars';
}

export interface DataSource {
  name: string;
  icon: string;
  type: 'wearable' | 'app' | 'sensor' | 'integration';
}

export interface DataPoint {
  time: number; // minutes from midnight
  value: number; // 0-1 normalized
  intensity?: number;
  label?: string;
}
